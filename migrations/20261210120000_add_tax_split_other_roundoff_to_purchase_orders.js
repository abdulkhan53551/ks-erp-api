/**
 * Add tax split (cgst, sgst, igst), interstate flag, other charges, and round off to purchase_orders
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = async function up(knex) {
    const hasCgst = await knex.schema.hasColumn('purchase_orders', 'cgst');
    const hasSgst = await knex.schema.hasColumn('purchase_orders', 'sgst');
    const hasIgst = await knex.schema.hasColumn('purchase_orders', 'igst');
    const hasOther = await knex.schema.hasColumn('purchase_orders', 'other');
    const hasRoundOff = await knex.schema.hasColumn('purchase_orders', 'round_off');
    const hasIsInterState = await knex.schema.hasColumn('purchase_orders', 'is_inter_state');

    await knex.schema.alterTable('purchase_orders', (table) => {
        if (!hasCgst) table.decimal('cgst', 15, 2).notNullable().defaultTo(0);
        if (!hasSgst) table.decimal('sgst', 15, 2).notNullable().defaultTo(0);
        if (!hasIgst) table.decimal('igst', 15, 2).notNullable().defaultTo(0);
        if (!hasOther) table.decimal('other', 15, 2).notNullable().defaultTo(0);
        if (!hasRoundOff) table.decimal('round_off', 15, 2).notNullable().defaultTo(0);
        if (!hasIsInterState) table.boolean('is_inter_state').notNullable().defaultTo(false);
    });

    // Backfill header tax split & interstate flag from existing purchase_order_items
    await knex.raw(`
        UPDATE purchase_orders po
        SET
            cgst = COALESCE(agg.cgst_total, 0),
            sgst = COALESCE(agg.sgst_total, 0),
            igst = COALESCE(agg.igst_total, 0),
            is_inter_state = (
                COALESCE(agg.igst_total, 0) > 0
                AND COALESCE(agg.cgst_total, 0) = 0
                AND COALESCE(agg.sgst_total, 0) = 0
            )
        FROM (
            SELECT
                purchase_order_id,
                SUM(COALESCE(cgst, 0)) AS cgst_total,
                SUM(COALESCE(sgst, 0)) AS sgst_total,
                SUM(COALESCE(igst, 0)) AS igst_total
            FROM purchase_order_items
            GROUP BY purchase_order_id
        ) agg
        WHERE po.id = agg.purchase_order_id
    `);
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = async function down(knex) {
    const columns = ['cgst', 'sgst', 'igst', 'other', 'round_off', 'is_inter_state'];
    const existing = [];
    for (const col of columns) {
        if (await knex.schema.hasColumn('purchase_orders', col)) {
            existing.push(col);
        }
    }
    if (existing.length > 0) {
        await knex.schema.alterTable('purchase_orders', (table) => {
            table.dropColumns(...existing);
        });
    }
};
