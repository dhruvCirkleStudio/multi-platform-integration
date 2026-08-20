const express = require('express');
const AutomationController = require('../controllers/automation.controller');
const { protect } = require('../middleware/auth.middleware');

const router = express.Router();

router.use(protect);

router.get('/', AutomationController.getAutomations);
router.get('/:id', AutomationController.getAutomationById);
router.post('/', AutomationController.createAutomation);
router.put('/:id', AutomationController.updateAutomation);
router.delete('/:id', AutomationController.deleteAutomation);

module.exports = router;
