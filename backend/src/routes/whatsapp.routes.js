const express = require('express');
const router = express.Router();
const { getSettings, updateSettings, testConnection } = require('../controllers/whatsapp.controller');
const { protect, authorize } = require('../middleware/auth.middleware');

router.get('/settings', protect, getSettings);
router.put('/settings', protect, authorize('ADMIN'), updateSettings);
router.post('/test', protect, authorize('ADMIN'), testConnection);

module.exports = router;
