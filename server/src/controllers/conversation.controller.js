const ConversationService = require('../services/conversation/conversation.service');
const { successResponse, errorResponse } = require('../utils/apiResponse');

class ConversationController {
  static async getConversations(req, res, next) {
    try {
      const conversations = await ConversationService.getConversations(req.businessId, req.query);
      return successResponse(res, conversations, 'Conversations retrieved successfully');
    } catch (err) {
      next(err);
    }
  }

  static async getConversationById(req, res, next) {
    try {
      const conversation = await ConversationService.getConversationById(req.params.id, req.businessId);
      if (!conversation) {
        return errorResponse(res, 'Conversation thread not found', 404);
      }
      return successResponse(res, conversation, 'Conversation retrieved successfully');
    } catch (err) {
      next(err);
    }
  }

  static async getMessages(req, res, next) {
    try {
      const messages = await ConversationService.getMessages(req.params.id, req.businessId);
      return successResponse(res, messages, 'Messages retrieved successfully');
    } catch (err) {
      next(err);
    }
  }

  static async sendMessage(req, res, next) {
    try {
      const message = await ConversationService.sendMessage(req.businessId, req.params.id, {
        ...req.body,
        senderId: req.user?._id
      });
      return successResponse(res, message, 'Message sent successfully', 201);
    } catch (err) {
      return errorResponse(res, err.message || 'Failed to send message', 400);
    }
  }

  static async transferToHuman(req, res, next) {
    try {
      const conversation = await ConversationService.transferToHuman(
        req.params.id,
        req.businessId,
        req.body.agentId || req.user?._id
      );
      return successResponse(res, conversation, 'Transferred to human agent successfully');
    } catch (err) {
      next(err);
    }
  }

  static async toggleAutomation(req, res, next) {
    try {
      const { enabled } = req.body;
      const conversation = await ConversationService.toggleAutomation(
        req.params.id,
        req.businessId,
        enabled
      );
      return successResponse(res, conversation, 'Automation toggle updated');
    } catch (err) {
      next(err);
    }
  }
}

module.exports = ConversationController;
