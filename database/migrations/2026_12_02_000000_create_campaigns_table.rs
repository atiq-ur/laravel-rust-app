use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("campaigns", |table| {
            table.id();
            table.foreign_id("user_id").constrained().cascade_on_delete();
            table.string("name");
            table.text("description").nullable();
            table.string("status").default("draft");
            table.string("channel");
            table.decimal("budget", 12, 2);
            table.date("starts_on");
            table.date("ends_on").nullable();
            table.timestamps();

            table.index(["user_id", "status"]);
        })
        .await
}
