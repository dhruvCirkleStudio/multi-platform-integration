const express = require('express');
const router = express.Router();
const { getAuditLogs } = require('../controllers/audit.controller');
const { protect, authorize } = require('../middleware/auth.middleware');

router.get('/audit-logs', protect, authorize('ADMIN'), getAuditLogs);

module.exports = router;
