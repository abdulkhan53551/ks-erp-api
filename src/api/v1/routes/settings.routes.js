const express = require('express');
const router = express.Router();
const validate = require('../middlewares/validate');
const { requireFirmContext } = require('../middlewares/authorize.middleware');
const { getSettings, updateSettings, getNumberPreview } = require('../controllers/settings.controller');
const {
    getSettingsValidationSchema,
    updateSettingsValidationSchema,
    previewNumberValidationSchema
} = require('../validation/settings.validation');

router.use(requireFirmContext);

router.get('/', validate(getSettingsValidationSchema), getSettings);
router.put('/', validate(updateSettingsValidationSchema), updateSettings);
router.post('/preview', validate(previewNumberValidationSchema), getNumberPreview);

module.exports = router;
