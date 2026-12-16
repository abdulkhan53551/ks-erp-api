/**
 * Add customer_gstin column to purchase_orders and backfill from linked party/branch GSTIN
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = async function up(knex) {
    const hasCustomerGstin = await knex.schema.hasColumn('purchase_orders', 'customer_gstin');

    if (!hasCustomerGstin) {
        await knex.schema.alterTable('purchase_orders', (table) => {
            table.string('customer_gstin', 20).nullable();
        });

        // Backfill customer_gstin from linked party branch or party master when available
        await knex.raw(`
            UPDATE purchase_orders po
            SET customer_gstin = COALESCE(NULLIF(TRIM(pb.gstin), ''), NULLIF(TRIM(p.gstin), ''))
            FROM parties p
            LEFT JOIN party_branches pb ON pb.party_id = p.id
            WHERE po.party_id = p.id
              AND (po.party_branch_id IS NULL OR pb.id = po.party_branch_id)
              AND (pb.gstin IS NOT NULL OR p.gstin IS NOT NULL)
        `);
    }
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = async function down(knex) {
    const hasCustomerGstin = await knex.schema.hasColumn('purchase_orders', 'customer_gstin');
    if (hasCustomerGstin) {
        await knex.schema.alterTable('purchase_orders', (table) => {
            table.dropColumn('customer_gstin');
        });
    }
};
