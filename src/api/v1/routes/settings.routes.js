const express = require('express');
const router = express.Router();
const { getSettings, updateSettings, getNumberPreview } = require('../controllers/settings.controller');

router.get('/', getSettings);
router.put('/', updateSettings);
router.post('/preview', getNumberPreview);

module.exports = router;
