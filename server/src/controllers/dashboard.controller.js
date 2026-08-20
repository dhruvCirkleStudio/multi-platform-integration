const Conversation = require('../models/conversation.model');
const WhatsAppMessage = require('../models/whatsappMessage.model');
const Order = require('../models/order.model');
const WhatsAppSettings = require('../models/whatsappSettings.model');
const AuditLog = require('../models/auditLog.model');
const { successResponse } = require('../utils/apiResponse');

exports.getStats = async (req, res, next) => {
  try {
    const businessId = req.businessId;

    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const [
      totalConversations,
      activeConversations,
      unreadConversations,
      botConversations,
      humanConversations,
      messagesToday,
      ordersToday,
      ordersAwaiting,
      failedMessages,
      settings,
      recentActivity
    ] = await Promise.all([
      Conversation.countDocuments({ businessId }),
      Conversation.countDocuments({ businessId, status: { $in: ['BOT', 'HUMAN', 'OPEN'] } }),
      Conversation.countDocuments({ businessId, unreadCount: { $gt: 0 } }),
      Conversation.countDocuments({ businessId, status: 'BOT' }),
      Conversation.countDocuments({ businessId, status: 'HUMAN' }),
      WhatsAppMessage.countDocuments({ businessId, createdAt: { $gte: startOfToday } }),
      Order.countDocuments({ businessId, createdAt: { $gte: startOfToday } }),
      Order.countDocuments({ businessId, orderStatus: { $in: ['PENDING', 'PROCESSING'] } }),
      WhatsAppMessage.countDocuments({ businessId, status: 'FAILED' }),
      WhatsAppSettings.findOne({ businessId }),
      AuditLog.find({ businessId }).sort({ createdAt: -1 }).limit(10)
    ]);

    return successResponse(res, {
      stats: {
        totalConversations,
        activeConversations,
        unreadConversations,
        botConversations,
        humanConversations,
        messagesToday,
        ordersToday,
        ordersAwaiting,
        failedMessages
      },
      connection: {
        status: settings?.providerMode === 'META' ? (settings.lastApiError ? 'DEGRADED' : 'CONNECTED') : 'MOCK_ACTIVE',
        providerMode: settings?.providerMode || 'MOCK',
        wabaId: settings?.wabaId || 'N/A',
        phoneNumberId: settings?.phoneNumberId || 'N/A',
        businessPhoneNumber: settings?.businessPhoneNumber || 'N/A',
        lastWebhookReceivedAt: settings?.lastWebhookReceivedAt || null,
        lastApiError: settings?.lastApiError || null
      },
      recentActivity
    });
  } catch (error) {
    next(error);
  }
};
