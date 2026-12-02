use app::models::{Campaign, CampaignStatus, User};
use laravel::model::create;
use laravel::testing::prelude::*;

fn campaign_form(name: &str) -> [(&str, &str); 7] {
    [
        ("name", name),
        ("description", "Launch the spring collection."),
        ("status", "active"),
        ("channel", "social"),
        ("budget", "2500.50"),
        ("starts_on", "2026-03-01"),
        ("ends_on", "2026-04-30"),
    ]
}

#[laravel::test]
async fn guests_are_redirected_to_the_login_page(app: Application) {
    app.get("/campaigns").await.assert_redirect_to("/login");
}

#[laravel::test]
async fn the_index_lists_only_the_users_campaigns(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    Campaign::factory()
        .for_(Campaign::user, &user)
        .count(3)
        .create()
        .await?;
    Campaign::factory().count(2).create().await?;

    app.get("/campaigns")
        .acting_as(&user)
        .await
        .assert_inertia()
        .component("campaigns/Index")
        .has_count("campaigns.data", 3)
        .equals("campaigns.total", 3);

    Ok(())
}

#[laravel::test]
async fn the_index_filters_by_search_and_status(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let factory = || Campaign::factory().for_(Campaign::user, &user);
    create!(factory() { name: "Summer sale", status: CampaignStatus::Active }).await?;
    create!(factory() { name: "Summer teaser", status: CampaignStatus::Draft }).await?;
    create!(factory() { name: "Winter sale", status: CampaignStatus::Active }).await?;

    app.get("/campaigns?search=Summer&status=active")
        .acting_as(&user)
        .await
        .assert_inertia()
        .has_count("campaigns.data", 1)
        .equals("campaigns.data.0.name", "Summer sale")
        .equals("filters.status", "active");

    Ok(())
}

#[laravel::test]
async fn users_can_create_a_campaign(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;

    app.post("/campaigns")
        .acting_as(&user)
        .form(campaign_form("Spring launch"))
        .await
        .assert_redirect();

    let campaign = Campaign::query()
        .filter(Campaign::owned_by(&user))
        .first_or_fail()
        .await?;
    assert_eq!(campaign.name, "Spring launch");
    assert_eq!(campaign.status, CampaignStatus::Active);
    assert_eq!(campaign.budget.to_string(), "2500.50");

    Ok(())
}

#[laravel::test]
async fn creating_a_campaign_validates_its_input(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;

    app.post("/campaigns")
        .acting_as(&user)
        .form([
            ("name", ""),
            ("status", "archived"),
            ("channel", "email"),
            ("budget", "-5"),
            ("starts_on", "2026-03-01"),
            ("ends_on", "2026-02-01"),
        ])
        .await
        .assert_invalid(&["name", "status", "budget", "ends_on"]);

    app.assert_database_count("campaigns", 0).await;

    Ok(())
}

#[laravel::test]
async fn users_can_view_and_edit_their_campaign(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let campaign = Campaign::factory().for_(Campaign::user, &user).create().await?;

    app.get(format!("/campaigns/{}", campaign.id))
        .acting_as(&user)
        .await
        .assert_inertia()
        .component("campaigns/Show")
        .equals("campaign.id", campaign.id);

    app.get(format!("/campaigns/{}/edit", campaign.id))
        .acting_as(&user)
        .await
        .assert_inertia()
        .component("campaigns/Edit");

    Ok(())
}

#[laravel::test]
async fn users_can_update_their_campaign(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let campaign = Campaign::factory().for_(Campaign::user, &user).create().await?;

    app.put(format!("/campaigns/{}", campaign.id))
        .acting_as(&user)
        .form(campaign_form("Renamed campaign"))
        .await
        .assert_redirect_to(format!("/campaigns/{}", campaign.id));

    let campaign = Campaign::find_or_fail(campaign.id).await?;
    assert_eq!(campaign.name, "Renamed campaign");

    Ok(())
}

#[laravel::test]
async fn users_can_delete_their_campaign(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let campaign = Campaign::factory().for_(Campaign::user, &user).create().await?;

    app.delete(format!("/campaigns/{}", campaign.id))
        .acting_as(&user)
        .await
        .assert_redirect_to("/campaigns");

    app.assert_model_missing(&campaign).await;

    Ok(())
}

#[laravel::test]
async fn users_cannot_access_another_users_campaign(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let campaign = Campaign::factory().create().await?;
    let url = format!("/campaigns/{}", campaign.id);

    app.get(&url).acting_as(&user).await.assert_not_found();
    app.get(format!("{url}/edit")).acting_as(&user).await.assert_not_found();
    app.put(&url)
        .acting_as(&user)
        .form(campaign_form("Hijacked"))
        .await
        .assert_not_found();
    app.delete(&url).acting_as(&user).await.assert_not_found();

    app.assert_model_exists(&campaign).await;

    Ok(())
}
