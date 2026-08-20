const express = require('express');
const router = express.Router();
const { login, getMe, register, getUsers } = require('../controllers/auth.controller');
const { protect, authorize } = require('../middleware/auth.middleware');

router.post('/login', login);
router.get('/me', protect, getMe);
router.post('/users', protect, authorize('ADMIN'), register);
router.get('/users', protect, authorize('ADMIN'), getUsers);

module.exports = router;
