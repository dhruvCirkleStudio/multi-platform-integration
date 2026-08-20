const express = require('express');
const router = express.Router();
const { getStats } = require('../controllers/dashboard.controller');
const { protect } = require('../middleware/auth.middleware');

router.get('/dashboard/stats', protect, getStats);

module.exports = router;
