use laravel::db::seeder;
use laravel::model::create;

use crate::models::{Campaign, User};

#[seeder(default, without_events)]
pub async fn database() -> laravel::Result<()> {
    let user = create!(User::factory() {
        name: "Test User",
        email: "test@example.com",
    })
    .await?;

    Campaign::factory()
        .for_(Campaign::user, &user)
        .count(24)
        .create()
        .await?;

    Ok(())
}
