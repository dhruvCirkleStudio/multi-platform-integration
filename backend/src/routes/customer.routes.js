const express = require('express');
const CustomerController = require('../controllers/customer.controller');
const { protect } = require('../middleware/auth.middleware');

const router = express.Router();

router.use(protect);

router.get('/', CustomerController.getCustomers);
router.get('/:id', CustomerController.getCustomerById);
router.get('/:id/timeline', CustomerController.getCustomerTimeline);

module.exports = router;
