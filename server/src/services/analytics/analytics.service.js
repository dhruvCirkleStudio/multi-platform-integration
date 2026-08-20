const Conversation = require('../../models/conversation.model');
const Message = require('../../models/message.model');
const Customer = require('../../models/customer.model');
const Order = require('../../models/order.model');
const Automation = require('../../models/automation.model');
const ChannelAccount = require('../../models/channelAccount.model');

class AnalyticsService {
  static async getDashboardMetrics(businessId, platform = 'all') {
    let platformFilter = {};
    if (platform && platform !== 'all') {
      platformFilter = { platform };
    }

    const baseFilter = { businessId, ...platformFilter };

    const totalConversations = await Conversation.countDocuments(baseFilter);
    const openConversations = await Conversation.countDocuments({ ...baseFilter, status: 'open' });
    const totalCustomers = await Customer.countDocuments({ businessId });
    const connectedChannels = await ChannelAccount.countDocuments({ businessId, status: 'connected' });

    const totalMessagesSent = await Message.countDocuments({
      businessId,
      ...platformFilter,
      senderType: { $in: ['agent', 'bot'] }
    });

    const totalMessagesReceived = await Message.countDocuments({
      businessId,
      ...platformFilter,
      senderType: 'customer'
    });

    const automations = await Automation.find({ businessId });
    const totalAutomations = automations.length;
    const activeAutomations = automations.filter((a) => a.status === 'active').length;
    const automationExecutions = automations.reduce((sum, a) => sum + (a.executionCount || 0), 0);

    const orders = await Order.find({ businessId });
    const totalOrders = orders.length;
    const totalRevenue = orders.reduce((sum, o) => sum + (o.total || 0), 0);

    // Platform Breakdown Metrics
    const whatsappConversations = await Conversation.countDocuments({
      businessId,
      platform: 'whatsapp'
    });
    const instagramConversations = await Conversation.countDocuments({
      businessId,
      platform: 'instagram'
    });

    return {
      totalConversations,
      openConversations,
      totalCustomers,
      connectedChannels,
      totalMessagesSent,
      totalMessagesReceived,
      totalAutomations,
      activeAutomations,
      automationExecutions,
      humanHandoffs: await Conversation.countDocuments({ ...baseFilter, automationEnabled: false }),
      totalOrders,
      totalRevenue,
      platformBreakdown: {
        whatsapp: whatsappConversations,
        instagram: instagramConversations
      }
    };
  }
}

module.exports = AnalyticsService;
