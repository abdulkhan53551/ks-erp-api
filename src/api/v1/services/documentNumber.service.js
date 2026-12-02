const { db } = require('../database');
const { getFirmSettings } = require('../models/settings.model');

// Module metadata mappings
const MODULE_CONFIG = {
    quotation: {
        table: 'quotations',
        column: 'quotation_no',
        revisionCol: 'revision_no',
        defaultPrefix: 'QT',
        defaultYearFormat: 'YYYY'
    },
    proforma: {
        table: 'proforma_invoices',
        column: 'proforma_no',
        defaultPrefix: 'PI',
        defaultYearFormat: 'YYYY'
    },
    challan: {
        table: 'invoice_challans',
        column: 'challan_no',
        defaultPrefix: 'DC',
        defaultYearFormat: 'NONE'
    },
    invoice: {
        table: 'invoices',
        column: 'invoice_no',
        defaultPrefix: 'INV',
        defaultYearFormat: 'NONE'
    },
    paymentReceipt: {
        table: 'payments',
        column: 'payment_no',
        extraWhere: { payment_type: 'INWARD' },
        defaultPrefix: 'REC',
        defaultYearFormat: 'NONE'
    },
    vendorPayment: {
        table: 'payments',
        column: 'payment_no',
        extraWhere: { payment_type: 'OUTWARD' },
        defaultPrefix: 'PAY',
        defaultYearFormat: 'NONE'
    }
};

/**
 * Compute year token based on format
 * @param {'NONE'|'YYYY'|'YY-YY'} yearFormat
 * @param {Date} [referenceDate]
 */
function getYearToken(yearFormat, referenceDate = new Date()) {
    if (!yearFormat || yearFormat === 'NONE') return '';

    const year = referenceDate.getFullYear();
    const month = referenceDate.getMonth() + 1; // 1-12

    if (yearFormat === 'YYYY') {
        return String(year);
    }

    if (yearFormat === 'YY-YY') {
        // Indian Financial Year: April 1 to March 31
        const fyStart = month >= 4 ? year : year - 1;
        const fyEnd = (fyStart + 1) % 100;
        return `${String(fyStart).slice(-2)}-${String(fyEnd).padStart(2, '0')}`;
    }

    return '';
}

/**
 * Build prefix pattern string e.g. 'QT-2026-' or 'KS/QT/25-26/'
 */
function buildPatternPrefix(config, referenceDate = new Date()) {
    const cleanPrefix = (config.prefix || '').trim();
    const sep = config.separator !== undefined && config.separator !== null ? config.separator : '-';
    const yearPart = getYearToken(config.yearFormat, referenceDate);

    let prefixWithYear = cleanPrefix;
    if (yearPart) {
        prefixWithYear = prefixWithYear ? `${prefixWithYear}${sep}${yearPart}` : yearPart;
    }

    return prefixWithYear ? `${prefixWithYear}${sep}` : '';
}

/**
 * Resolve active firm numbering settings for a module
 */
async function resolveModuleNumberingConfig(firmId, moduleKey, referenceDate = new Date()) {
    const moduleMeta = MODULE_CONFIG[moduleKey];
    if (!moduleMeta) {
        throw new Error(`Unsupported module for document numbering: ${moduleKey}`);
    }

    const settings = await getFirmSettings(firmId);
    const numConfig = settings?.numbering?.[moduleKey] || {};

    const prefix = numConfig.prefix !== undefined && numConfig.prefix !== null
        ? numConfig.prefix
        : moduleMeta.defaultPrefix;
    const separator = numConfig.separator !== undefined && numConfig.separator !== null
        ? numConfig.separator
        : '-';
    const yearFormat = numConfig.yearFormat || moduleMeta.defaultYearFormat;
    const paddingDigits = numConfig.paddingDigits !== undefined && numConfig.paddingDigits !== null
        ? parseInt(numConfig.paddingDigits, 10)
        : 4;
    const startNumber = Math.max(1, parseInt(numConfig.startNumber || 1, 10));

    const patternPrefix = buildPatternPrefix({ prefix, separator, yearFormat }, referenceDate);

    return {
        moduleMeta,
        patternPrefix,
        paddingDigits,
        startNumber
    };
}

/**
 * Read-only O(1) preview of the next expected document number.
 * Does NOT increment or mutate document_sequences.
 *
 * @param {number} firmId
 * @param {'quotation'|'challan'|'invoice'|'proforma'|'paymentReceipt'|'vendorPayment'} moduleKey
 * @param {Date} [referenceDate]
 */
async function previewNextDocumentNumber(firmId, moduleKey, referenceDate = new Date()) {
    const { patternPrefix, paddingDigits, startNumber } = await resolveModuleNumberingConfig(
        firmId,
        moduleKey,
        referenceDate
    );

    const row = await db('document_sequences')
        .select('last_number')
        .where({
            firm_id: firmId,
            module_key: moduleKey,
            pattern_prefix: patternPrefix
        })
        .first();

    const nextSeq = row ? Math.max(Number(row.last_number) + 1, startNumber) : startNumber;
    const paddedNum = String(nextSeq).padStart(paddingDigits, '0');
    return `${patternPrefix}${paddedNum}`;
}

/**
 * Atomically allocate and increment the next document number inside a DB transaction (O(1)).
 * Locks only the single sequence row via INSERT ... ON CONFLICT DO UPDATE.
 * Automatically rolls back if the enclosing transaction fails.
 *
 * @param {number} firmId
 * @param {'quotation'|'challan'|'invoice'|'proforma'|'paymentReceipt'|'vendorPayment'} moduleKey
 * @param {import('knex').Knex.Transaction} trx
 * @param {Date} [referenceDate]
 */
async function issueNextDocumentNumber(firmId, moduleKey, trx = db, referenceDate = new Date()) {
    const conn = trx || db;
    const { patternPrefix, paddingDigits, startNumber } = await resolveModuleNumberingConfig(
        firmId,
        moduleKey,
        referenceDate
    );

    const result = await conn.raw(`
        INSERT INTO document_sequences (firm_id, module_key, pattern_prefix, last_number, created_at, updated_at)
        VALUES (?, ?, ?, ?, NOW(), NOW())
        ON CONFLICT (firm_id, module_key, pattern_prefix)
        DO UPDATE SET
            last_number = GREATEST(document_sequences.last_number + 1, EXCLUDED.last_number),
            updated_at = NOW()
        RETURNING last_number;
    `, [firmId, moduleKey, patternPrefix, startNumber]);

    const issuedSeq = result?.rows?.[0]?.last_number ?? startNumber;
    const paddedNum = String(issuedSeq).padStart(paddingDigits, '0');
    return `${patternPrefix}${paddedNum}`;
}

module.exports = {
    previewNextDocumentNumber,
    issueNextDocumentNumber,
    buildPatternPrefix,
    getYearToken,
    MODULE_CONFIG
};
