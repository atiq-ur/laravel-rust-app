use laravel::auth::{Access, policy};
use laravel::db::Condition;
use laravel::model::{BelongsTo, Faker, IntoCreate, create, factory, model};
use laravel::numeric::Decimal;
use laravel::prelude::*;
use laravel::time::Timestamp;
use laravel::time::ToSpan;
use laravel::time::civil::Date;
use serde::{Deserialize, Serialize};

use crate::models::User;

#[derive(Clone, Copy, Debug, PartialEq, Serialize, Deserialize, Enum)]
#[serde(rename_all = "snake_case")]
pub enum CampaignStatus {
    Draft,
    Active,
    Paused,
    Completed,
}

#[derive(Clone, Copy, Debug, PartialEq, Serialize, Deserialize, Enum)]
#[serde(rename_all = "snake_case")]
pub enum CampaignChannel {
    Email,
    Social,
    Search,
    Display,
}

#[model]
pub struct Campaign {
    pub id: i64,
    pub user_id: i64,
    pub name: String,
    pub description: Option<String>,
    #[default]
    pub status: CampaignStatus,
    pub channel: CampaignChannel,
    pub budget: Decimal,
    pub starts_on: Date,
    pub ends_on: Option<Date>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub user: BelongsTo<User>,
}

impl Campaign {
    pub fn owned_by(user: &User) -> Condition {
        Campaign::user_id.eq(user.id)
    }
}

pub struct CampaignPolicy;

#[policy]
impl CampaignPolicy {
    pub fn view(user: &User, campaign: &Campaign) -> Access {
        Self::owns(user, campaign)
    }

    pub fn update(user: &User, campaign: &Campaign) -> Access {
        Self::owns(user, campaign)
    }

    pub fn delete(user: &User, campaign: &Campaign) -> Access {
        Self::owns(user, campaign)
    }
}

impl CampaignPolicy {
    fn owns(user: &User, campaign: &Campaign) -> Access {
        if user.id == campaign.user_id {
            Access::allow()
        } else {
            Access::deny_as_not_found()
        }
    }
}

#[factory(Campaign)]
pub struct CampaignFactory;

impl CampaignFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Campaign> {
        let starts_on = fake.past_date(60.days());

        create!(Campaign {
            user: User::factory(),
            name: fake.words(3),
            description: fake.sentence(),
            status: *fake.pick(&[
                CampaignStatus::Draft,
                CampaignStatus::Active,
                CampaignStatus::Paused,
                CampaignStatus::Completed,
            ]),
            channel: *fake.pick(&[
                CampaignChannel::Email,
                CampaignChannel::Social,
                CampaignChannel::Search,
                CampaignChannel::Display,
            ]),
            budget: fake.decimal(500..=50_000, 2),
            starts_on,
            ends_on: starts_on.checked_add(90.days()).ok(),
        })
    }

    pub fn status(self, status: CampaignStatus) -> Self {
        self.state(move |campaign, _| campaign.status(status))
    }
}
