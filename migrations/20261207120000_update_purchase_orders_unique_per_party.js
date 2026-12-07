/**
 * Scope Purchase Order uniqueness to (firm_id, customer party, case-insensitive po_no).
 * Allows two different customers inside the same firm to share the same PO number while
 * preventing case/whitespace duplicates (and unlinked party_id NULL duplicates) for a customer.
 *
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = async function (knex) {
    await knex.raw(`
        ALTER TABLE purchase_orders DROP CONSTRAINT IF EXISTS purchase_orders_firm_id_po_no_unique;
        DROP INDEX IF EXISTS purchase_orders_firm_id_po_no_unique;
        CREATE UNIQUE INDEX IF NOT EXISTS purchase_orders_firm_party_po_no_unique
        ON purchase_orders (firm_id, COALESCE(party_id, 0), LOWER(TRIM(po_no)));
    `);
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = async function (knex) {
    await knex.raw(`
        DROP INDEX IF EXISTS purchase_orders_firm_party_po_no_unique;
        ALTER TABLE purchase_orders ADD CONSTRAINT purchase_orders_firm_id_po_no_unique UNIQUE (firm_id, po_no);
    `);
};
