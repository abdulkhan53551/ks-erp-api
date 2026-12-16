const { ApiError } = require('../services/ApiError');
const { ApiResponse } = require('../services/ApiResponse');
const { asyncHandler } = require('../services/asyncHandler');
const { getContext } = require('../helpers/requestContext');
const { getFirmSettings, updateFirmSettings, deepMerge } = require('../models/settings.model');
const { buildPatternPrefix } = require('../services/documentNumber.service');

// Helper to compute formatted preview
const buildPreviewString = ({ prefix = '', separator = '-', yearFormat = 'NONE', paddingDigits = 4, startNumber = 1 }) => {
    const cleanPrefix = (prefix || '').trim();
    const sep = separator || '';
    
    let yearPart = '';
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth() + 1; // 1-12

    if (yearFormat === 'YYYY') {
        yearPart = String(currentYear);
    } else if (yearFormat === 'YY-YY') {
        const fyStart = currentMonth >= 4 ? currentYear : currentYear - 1;
        const fyEnd = (fyStart + 1) % 100;
        yearPart = `${String(fyStart).slice(-2)}-${String(fyEnd).padStart(2, '0')}`;
    }

    let result = cleanPrefix;
    if (yearPart) {
        result = result ? `${result}${sep}${yearPart}` : yearPart;
    }
    const fullPrefix = result ? `${result}${sep}` : '';
    const padLen = paddingDigits !== undefined && paddingDigits !== null ? parseInt(paddingDigits, 10) : 4;
    const numPart = String(startNumber || 1).padStart(padLen, '0');
    return `${fullPrefix}${numPart}`;
};

/**
 * Get firm settings
 * GET /api/v1/settings
 */
const getSettings = asyncHandler(async (req, res) => {
    const context = getContext();
    const firmId = parseInt(req.query.firmId || context.firmId || req.user?.firmId, 10);

    if (!firmId) {
        throw new ApiError({ statusCode: 400, message: 'Valid firm ID is required.' });
    }

    const settings = await getFirmSettings(firmId);

    return res.status(200).json(
        new ApiResponse({
            statusCode: 200,
            data: settings,
            message: 'Firm settings fetched successfully.'
        })
    );
});

/**
 * Update firm settings
 * PUT /api/v1/settings
 */
const updateSettings = asyncHandler(async (req, res) => {
    const context = getContext();
    const firmId = parseInt(req.body.firmId || req.query.firmId || context.firmId || req.user?.firmId, 10);

    if (!firmId) {
        throw new ApiError({ statusCode: 400, message: 'Valid firm ID is required.' });
    }

    const newSettings = req.body.settings || req.body;
    if (!newSettings || typeof newSettings !== 'object') {
        throw new ApiError({ statusCode: 400, message: 'Settings payload is required.' });
    }

    // Prevent Payment Receipt and Vendor Payment from colliding under identical pattern prefix
    if (newSettings.numbering && (newSettings.numbering.paymentReceipt || newSettings.numbering.vendorPayment)) {
        const currentSettings = await getFirmSettings(firmId);
        const mergedNumbering = deepMerge(currentSettings.numbering || {}, newSettings.numbering);
        const recPattern = buildPatternPrefix(mergedNumbering.paymentReceipt || {});
        const payPattern = buildPatternPrefix(mergedNumbering.vendorPayment || {});

        if (recPattern.toLowerCase() === payPattern.toLowerCase()) {
            throw new ApiError({
                statusCode: 400,
                message: 'Payment Receipt and Vendor Payment cannot use the exact same prefix & format pattern. Please use distinct prefixes (e.g. REC vs PAY).'
            });
        }
    }

    const updated = await updateFirmSettings(firmId, newSettings);

    return res.status(200).json(
        new ApiResponse({
            statusCode: 200,
            data: updated,
            message: 'Firm settings updated successfully.'
        })
    );
});

/**
 * Generate preview of document number format
 * POST /api/v1/settings/preview
 */
const getNumberPreview = asyncHandler(async (req, res) => {
    const { prefix, separator, yearFormat, paddingDigits, startNumber } = req.body;
    const preview = buildPreviewString({ prefix, separator, yearFormat, paddingDigits, startNumber });

    return res.status(200).json(
        new ApiResponse({
            statusCode: 200,
            data: { preview },
            message: 'Preview generated successfully.'
        })
    );
});

module.exports = {
    getSettings,
    updateSettings,
    getNumberPreview,
    buildPreviewString
};
