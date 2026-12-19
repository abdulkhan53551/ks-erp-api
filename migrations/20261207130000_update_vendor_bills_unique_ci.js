/**
 * Upgrade vendor_bills uniqueness to case-insensitive and whitespace-trimmed per (firm_id, party_id).
 * Allows pure DB constraint enforcement (zero pre-SELECT queries on valid saves/updates).
 *
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = async function (knex) {
    await knex.raw(`
        ALTER TABLE vendor_bills DROP CONSTRAINT IF EXISTS unq_vendor_bills_firm_party_bill_no;
        DROP INDEX IF EXISTS unq_vendor_bills_firm_party_bill_no;
        CREATE UNIQUE INDEX IF NOT EXISTS unq_vendor_bills_firm_party_bill_no
        ON vendor_bills (firm_id, party_id, LOWER(TRIM(bill_no)));
    `);
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = async function (knex) {
    await knex.raw(`
        DROP INDEX IF EXISTS unq_vendor_bills_firm_party_bill_no;
        ALTER TABLE vendor_bills ADD CONSTRAINT unq_vendor_bills_firm_party_bill_no UNIQUE (firm_id, party_id, bill_no);
    `);
};
