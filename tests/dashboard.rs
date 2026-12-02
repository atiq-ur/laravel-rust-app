use app::models::{Campaign, CampaignStatus, User};
use laravel::model::create;
use laravel::numeric::Decimal;
use laravel::testing::prelude::*;

#[laravel::test]
async fn guests_are_redirected_to_the_login_page(app: Application) {
    app.get("/dashboard").await.assert_redirect_to("/login");
}

#[laravel::test]
async fn the_dashboard_summarizes_the_users_campaigns(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let factory = || Campaign::factory().for_(Campaign::user, &user);
    create!(factory() { status: CampaignStatus::Active, budget: "1000.00".parse::<Decimal>()? }).await?;
    create!(factory() { status: CampaignStatus::Draft, budget: "500.25".parse::<Decimal>()? }).await?;
    Campaign::factory().create().await?;

    app.get("/dashboard")
        .acting_as(&user)
        .await
        .assert_inertia()
        .component("Dashboard")
        .equals("stats.total", 2)
        .equals("stats.active", 1)
        .equals("stats.budget", "1500.25")
        .has_count("recent", 2);

    Ok(())
}
