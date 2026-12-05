const Joi = require('joi');

const moduleNumberingSchema = (label) =>
    Joi.object({
        prefix: Joi.string()
            .trim()
            .min(1)
            .max(20)
            .pattern(/^[A-Za-z0-9/._-]+$/)
            .required()
            .messages({
                'string.empty': `${label} prefix is required.`,
                'any.required': `${label} prefix is required.`,
                'string.min': `${label} prefix must be at least 1 character.`,
                'string.max': `${label} prefix cannot exceed 20 characters.`,
                'string.pattern.base': `${label} prefix can only contain letters, numbers, '/', '-', '.', and '_'.`
            }),
        separator: Joi.string()
            .valid('/', '-', '.', '')
            .default('-')
            .messages({
                'any.only': `${label} separator must be one of '/', '-', '.', or None.`
            }),
        yearFormat: Joi.string()
            .valid('NONE', 'YYYY', 'YY-YY')
            .default('NONE')
            .messages({
                'any.only': `${label} year format must be NONE, YYYY, or YY-YY.`
            }),
        paddingDigits: Joi.number()
            .integer()
            .min(2)
            .max(6)
            .default(4)
            .messages({
                'number.base': `${label} digit padding must be a number.`,
                'number.integer': `${label} digit padding must be a whole number.`,
                'number.min': `${label} digit padding must be at least 2 digits.`,
                'number.max': `${label} digit padding cannot exceed 6 digits.`
            }),
        startNumber: Joi.number()
            .integer()
            .min(1)
            .max(999999)
            .default(1)
            .messages({
                'number.base': `${label} starting sequence number must be a valid number.`,
                'number.integer': `${label} starting sequence number must be a whole number.`,
                'number.min': `${label} starting sequence number must be at least 1.`,
                'number.max': `${label} starting sequence number cannot exceed 999999.`
            })
    });

const numberingSectionSchema = Joi.object({
    invoice: moduleNumberingSchema('Tax Invoice').optional(),
    quotation: moduleNumberingSchema('Quotation').optional(),
    challan: moduleNumberingSchema('Delivery Challan').optional(),
    proforma: moduleNumberingSchema('Proforma Invoice').optional(),
    paymentReceipt: moduleNumberingSchema('Payment Receipt').optional(),
    vendorPayment: moduleNumberingSchema('Vendor Payment').optional()
}).optional();

const defaultsSectionSchema = Joi.object({
    quotation: Joi.object({
        termsAndConditions: Joi.string().max(10000).allow('', null).optional(),
        specialNotes: Joi.string().max(10000).allow('', null).optional(),
        paymentTerms: Joi.string().max(255).allow('', null).optional(),
        deliveryPeriod: Joi.string().max(255).allow('', null).optional(),
        freightBasis: Joi.string().max(255).allow('', null).optional(),
        warrantyTerms: Joi.string().max(255).allow('', null).optional()
    }).optional(),
    invoice: Joi.object({
        dueDays: Joi.number().integer().min(0).max(3650).optional().messages({
            'number.base': 'Payment Due Days must be a valid number.',
            'number.integer': 'Payment Due Days must be a whole number.',
            'number.min': 'Payment Due Days cannot be negative.',
            'number.max': 'Payment Due Days cannot exceed 3650 days.'
        }),
        autoRoundOff: Joi.boolean().optional(),
        termsAndConditions: Joi.string().max(10000).allow('', null).optional()
    }).optional(),
    challan: Joi.object({
        termsAndConditions: Joi.string().max(5000).allow('', null).optional()
    }).optional(),
    print: Joi.object({
        showBankOnQuotation: Joi.boolean().optional(),
        showSignatureOnPdf: Joi.boolean().optional()
    }).optional()
}).optional();

const settingsDocumentSchema = Joi.object({
    numbering: numberingSectionSchema,
    defaults: defaultsSectionSchema
});

const getSettingsValidationSchema = {
    query: Joi.object({
        firmId: Joi.number().integer().positive().optional()
    })
};

const updateSettingsValidationSchema = {
    query: Joi.object({
        firmId: Joi.number().integer().positive().optional()
    }),
    body: Joi.object({
        firmId: Joi.number().integer().positive().optional(),
        settings: settingsDocumentSchema.optional(),
        numbering: numberingSectionSchema,
        defaults: defaultsSectionSchema
    })
        .or('settings', 'numbering', 'defaults')
        .messages({
            'object.missing': 'At least one settings section must be provided.'
        })
};

const previewNumberValidationSchema = {
    body: Joi.object({
        prefix: Joi.string().trim().max(20).allow('').default(''),
        separator: Joi.string().valid('/', '-', '.', '').default('-'),
        yearFormat: Joi.string().valid('NONE', 'YYYY', 'YY-YY').default('NONE'),
        paddingDigits: Joi.number().integer().min(2).max(6).default(4),
        startNumber: Joi.number().integer().min(1).max(999999).default(1)
    })
};

module.exports = {
    getSettingsValidationSchema,
    updateSettingsValidationSchema,
    previewNumberValidationSchema,
    settingsDocumentSchema
};
