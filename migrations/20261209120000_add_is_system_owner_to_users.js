/**
 * Add `is_system_owner` flag to `users` and designate the primary owner account (`id = 1` / `sabirkhan`).
 * A partial unique index guarantees at most one primary system owner exists in PostgreSQL.
 *
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = async function (knex) {
    const hasColumn = await knex.schema.hasColumn('users', 'is_system_owner');
    if (!hasColumn) {
        await knex.schema.alterTable('users', (table) => {
            table.boolean('is_system_owner').notNullable().defaultTo(false);
        });
    }

    await knex.raw(`
        UPDATE users
        SET is_system_owner = true
        WHERE id = 1
           OR (LOWER(user_name) = 'sabirkhan' AND NOT EXISTS (SELECT 1 FROM users WHERE id = 1));
    `);

    await knex.raw(`
        CREATE UNIQUE INDEX IF NOT EXISTS uq_users_single_system_owner
        ON users (is_system_owner)
        WHERE is_system_owner = true;
    `);
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = async function (knex) {
    await knex.raw(`DROP INDEX IF EXISTS uq_users_single_system_owner;`);

    const hasColumn = await knex.schema.hasColumn('users', 'is_system_owner');
    if (hasColumn) {
        await knex.schema.alterTable('users', (table) => {
            table.dropColumn('is_system_owner');
        });
    }
};
