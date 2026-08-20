const express = require('express');
const ConversationController = require('../controllers/conversation.controller');
const { protect } = require('../middleware/auth.middleware');

const router = express.Router();

router.use(protect);

router.get('/', ConversationController.getConversations);
router.get('/:id', ConversationController.getConversationById);
router.get('/:id/messages', ConversationController.getMessages);
router.post('/:id/messages', ConversationController.sendMessage);
router.post('/:id/transfer', ConversationController.transferToHuman);
router.patch('/:id/automation', ConversationController.toggleAutomation);

module.exports = router;
