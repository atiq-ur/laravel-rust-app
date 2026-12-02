use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::numeric::Decimal;
use laravel::prelude::*;
use laravel::time::civil::Date;
use serde::Serialize;

use crate::models::{Campaign, CampaignChannel, CampaignPolicy, CampaignStatus, User};

#[laravel::query]
#[derive(Serialize)]
pub struct CampaignFilters {
    #[validate(max_length(100))]
    search: Option<String>,
    status: Option<CampaignStatus>,
}

#[laravel::input(fills = Campaign)]
#[validate(authenticated)]
pub struct StoreCampaign {
    #[validate(required, max_length(255))]
    name: String,
    #[validate(max_length(2000))]
    description: Option<String>,
    status: CampaignStatus,
    channel: CampaignChannel,
    #[validate(required, decimal(0, 2), min_value(0), max_value(9999999999))]
    budget: Decimal,
    #[validate(required, label = "start date")]
    starts_on: Date,
    #[validate(after_or_equal(starts_on), label = "end date")]
    ends_on: Option<Date>,
}

#[laravel::input(fills = Campaign)]
#[validate(authorize(CampaignPolicy::update, route("campaign")))]
pub struct UpdateCampaign {
    #[validate(required, max_length(255))]
    name: String,
    #[validate(max_length(2000))]
    description: Option<String>,
    status: CampaignStatus,
    channel: CampaignChannel,
    #[validate(required, decimal(0, 2), min_value(0), max_value(9999999999))]
    budget: Decimal,
    #[validate(required, label = "start date")]
    starts_on: Date,
    #[validate(after_or_equal(starts_on), label = "end date")]
    ends_on: Option<Date>,
}

pub async fn index(
    Authenticated(user): Authenticated<User>,
    Query(filters): Query<CampaignFilters>,
) -> laravel::Result<Page> {
    let campaigns = Campaign::query()
        .filter(Campaign::owned_by(&user))
        .filter(filters.search.as_ref().map(|term| Campaign::name.contains(term)))
        .filter(filters.status.map(|status| Campaign::status.eq(status)))
        .order_by(Campaign::created_at.desc())
        .order_by(Campaign::id.desc())
        .paginate(10)
        .await?
        .appends(&filters);

    Ok(inertia::render("campaigns/Index", props! { campaigns, filters }))
}

pub async fn create() -> Page {
    inertia::render("campaigns/Create", props! {})
}

pub async fn store(
    Authenticated(user): Authenticated<User>,
    Valid(input): Valid<StoreCampaign>,
) -> laravel::Result<Redirect> {
    let campaign = create!(Campaign { user: &user, ..input }).await?;

    inertia::flash("toast", "Campaign created.")?;

    Ok(redirect!(show, &campaign))
}

pub async fn show(Authenticated(user): Authenticated<User>, campaign: Campaign) -> laravel::Result<Page> {
    user.authorize(CampaignPolicy::view, &campaign).await?;

    Ok(inertia::render("campaigns/Show", props! { campaign }))
}

pub async fn edit(Authenticated(user): Authenticated<User>, campaign: Campaign) -> laravel::Result<Page> {
    user.authorize(CampaignPolicy::update, &campaign).await?;

    Ok(inertia::render("campaigns/Edit", props! { campaign }))
}

pub async fn update(mut campaign: Campaign, Valid(input): Valid<UpdateCampaign>) -> laravel::Result<Redirect> {
    update!(campaign { ..input }).await?;

    inertia::flash("toast", "Campaign updated.")?;

    Ok(redirect!(show, &campaign))
}

pub async fn destroy(Authenticated(user): Authenticated<User>, campaign: Campaign) -> laravel::Result<Redirect> {
    user.authorize(CampaignPolicy::delete, &campaign).await?;

    campaign.delete().await?;

    inertia::flash("toast", "Campaign deleted.")?;

    Ok(redirect!(index))
}
