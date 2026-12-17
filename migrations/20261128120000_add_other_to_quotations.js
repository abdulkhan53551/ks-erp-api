/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = async function (knex) {
    const hasCol = await knex.schema.hasColumn('quotations', 'other');
    if (!hasCol) {
        await knex.schema.alterTable('quotations', function (table) {
            table.decimal('other', 14, 2).defaultTo(0);
        });
    }
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = async function (knex) {
    const hasCol = await knex.schema.hasColumn('quotations', 'other');
    if (hasCol) {
        await knex.schema.alterTable('quotations', function (table) {
            table.dropColumn('other');
        });
    }
};
