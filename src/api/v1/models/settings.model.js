const { db } = require('../database');
const { getContext } = require('../helpers/requestContext');

const DEFAULT_SETTINGS = {
    numbering: {
        quotation: {
            prefix: 'QT',
            separator: '-',
            yearFormat: 'YYYY', // 'NONE', 'YYYY', 'YY-YY'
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
            dueDays: 0,
            autoRoundOff: true,
            termsAndConditions: `1. All payments strictly as per agreed terms. Delayed payments attract interest @ 18% p.a.\n2. Goods once sold will not be taken back or exchanged.\n3. All disputes are subject to local jurisdiction only.`
        },
        challan: {
            termsAndConditions: 'Materials dispatched in good condition. Receiver to inspect and sign proof of delivery.'
        },
        print: {
            showBankOnQuotation: false,
            showSignatureOnPdf: true
        }
    }
};

/**
 * Deep merge utility for settings objects
 */
function deepMerge(target, source) {
    if (!source || typeof source !== 'object') return target;
    const output = { ...target };
    for (const key of Object.keys(source)) {
        if (
            source[key] &&
            typeof source[key] === 'object' &&
            !Array.isArray(source[key]) &&
            target[key] &&
            typeof target[key] === 'object' &&
            !Array.isArray(target[key])
        ) {
            output[key] = deepMerge(target[key], source[key]);
        } else {
            output[key] = source[key];
        }
    }
    return output;
}

/**
 * Fetch settings for a given firm (or context firm)
 * Merges with DEFAULT_SETTINGS to ensure all keys are present
 */
const getFirmSettings = async (firmId) => {
    const id = firmId || getContext().firmId;
    if (!id) return DEFAULT_SETTINGS;

    const firm = await db('firms')
        .select('id', 'firm_name', 'settings')
        .where({ id, is_active: true })
        .first();

    if (!firm) return DEFAULT_SETTINGS;

    let storedSettings = firm.settings;
    if (typeof storedSettings === 'string') {
        try {
            storedSettings = JSON.parse(storedSettings);
        } catch {
            storedSettings = {};
        }
    }

    return deepMerge(DEFAULT_SETTINGS, storedSettings || {});
};

/**
 * Update firm settings (deep merge with existing settings)
 */
const updateFirmSettings = async (firmId, newSettings, trx = null) => {
    const id = firmId || getContext().firmId;
    if (!id) throw new Error('Firm ID is required to update settings');

    const conn = trx || db;
    const current = await conn('firms').select('settings').where({ id }).first();
    let currentSettings = current?.settings;
    if (typeof currentSettings === 'string') {
        try {
            currentSettings = JSON.parse(currentSettings);
        } catch {
            currentSettings = {};
        }
    }

    const merged = deepMerge(currentSettings || DEFAULT_SETTINGS, newSettings);

    await conn('firms')
        .where({ id })
        .update({
            settings: JSON.stringify(merged),
            updated_at: new Date()
        });

    return merged;
};

module.exports = {
    DEFAULT_SETTINGS,
    getFirmSettings,
    updateFirmSettings,
    deepMerge
};
