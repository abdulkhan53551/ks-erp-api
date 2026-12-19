/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = async function (knex) {
    const hasColumn = await knex.schema.hasColumn('firms', 'settings');
    if (!hasColumn) {
        await knex.schema.alterTable('firms', function (table) {
            table.jsonb('settings').defaultTo('{}');
        });
    }

    // Default template for firm settings
    const defaultSettingsTemplate = {
        numbering: {
            quotation: {
                prefix: 'QT',
                separator: '-',
                yearFormat: 'YYYY',
                paddingDigits: 4,
                startNumber: 1
            },
            challan: {
                prefix: 'DC',
                separator: '-',
                yearFormat: 'NONE',
                paddingDigits: 4,
                startNumber: 1
            },
            invoice: {
                prefix: 'INV',
                separator: '-',
                yearFormat: 'NONE',
                paddingDigits: 4,
                startNumber: 1
            },
            proforma: {
                prefix: 'PI',
                separator: '-',
                yearFormat: 'YYYY',
                paddingDigits: 4,
                startNumber: 1
            },
            paymentReceipt: {
                prefix: 'REC',
                separator: '-',
                yearFormat: 'NONE',
                paddingDigits: 4,
                startNumber: 1
            },
            vendorPayment: {
                prefix: 'PAY',
                separator: '-',
                yearFormat: 'NONE',
                paddingDigits: 4,
                startNumber: 1
            }
        },
        defaults: {
            quotation: {
                termsAndConditions: `1. Prices quoted are Ex-Works Nashik. GST, freight, forwarding, and transit insurance extra as applicable.\n2. Rates are valid for 30 days from quotation date.\n3. Payment terms strictly as agreed. Delayed payments attract interest @ 18% p.a.\n4. Delivery schedule commences from receipt of confirmed PO and drawing clearance.\n5. Standard 12 months warranty against manufacturing defects from the date of supply.\n6. All transactions and disputes are subject to Nashik (Maharashtra) jurisdiction only.`,
                specialNotes: `1. Components will be manufactured strictly adhering to customer-approved drawings and technical specifications.\n2. Any modifications in design or parameters after PO placement will affect the delivery timeline and cost.`,
                paymentTerms: '30 Days from delivery',
                deliveryPeriod: '4-6 Weeks from PO',
                freightBasis: 'Ex-Works / Extra at actuals',
                warrantyTerms: '12 Months against manufacturing defects'
            },
            invoice: {
                dueDays: 30,
                autoRoundOff: true,
                termsAndConditions: `1. All payments strictly as per agreed terms. Delayed payments attract interest @ 18% p.a.\n2. Goods once sold will not be taken back or exchanged.\n3. All disputes are subject to local jurisdiction only.`
            },
            challan: {
                termsAndConditions: 'Goods received in good condition. Subject to local jurisdiction.'
            },
            print: {
                showBankOnQuotation: false,
                showSignatureOnPdf: true
            }
        }
    };

    // Seed existing firms with defaults, preserving their existing invoice prefix & start number
    const firms = await knex('firms').select('id', 'invoice_prefix', 'invoice_start_number', 'settings');
    for (const firm of firms) {
        if (!firm.settings || Object.keys(firm.settings).length === 0) {
            const firmSettings = JSON.parse(JSON.stringify(defaultSettingsTemplate));
            if (firm.invoice_prefix) {
                firmSettings.numbering.invoice.prefix = firm.invoice_prefix.replace(/[-/]+$/, '');
            }
            if (firm.invoice_start_number) {
                const parsed = parseInt(firm.invoice_start_number, 10);
                if (!isNaN(parsed) && parsed > 0) {
                    firmSettings.numbering.invoice.startNumber = parsed;
                }
            }
            await knex('firms')
                .where({ id: firm.id })
                .update({ settings: JSON.stringify(firmSettings) });
        }
    }
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = async function (knex) {
    const hasColumn = await knex.schema.hasColumn('firms', 'settings');
    if (hasColumn) {
        await knex.schema.alterTable('firms', function (table) {
            table.dropColumn('settings');
        });
    }
};
