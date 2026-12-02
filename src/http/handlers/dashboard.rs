use laravel::inertia::{self, Page, props};
use laravel::numeric::Decimal;
use laravel::prelude::*;
use serde_json::json;

use crate::models::{Campaign, CampaignStatus, User};

#[laravel::auth::page(home)]
pub async fn show(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    let campaigns = || Campaign::query().filter(Campaign::owned_by(&user));

    let total = campaigns().count().await?;
    let active = campaigns()
        .filter(Campaign::status.eq(CampaignStatus::Active))
        .count()
        .await?;
    let budget: Option<Decimal> = campaigns().sum(Campaign::budget).await?;
    let recent = campaigns()
        .order_by(Campaign::created_at.desc())
        .order_by(Campaign::id.desc())
        .limit(5)
        .get()
        .await?;

    Ok(inertia::render(
        "Dashboard",
        props! {
            stats => json!({
                "total": total,
                "active": active,
                "budget": budget.unwrap_or_default(),
            }),
            recent,
        },
    ))
}
