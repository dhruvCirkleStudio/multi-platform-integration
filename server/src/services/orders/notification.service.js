const { domainEvents, EVENT_TYPES } = require('../../utils/events');
const WhatsAppSettings = require('../../models/whatsappSettings.model');
const WhatsAppService = require('../whatsapp/whatsapp.service');
const WhatsAppMessage = require('../../models/whatsappMessage.model');
const Conversation = require('../../models/conversation.model');
const WhatsAppCustomer = require('../../models/whatsappCustomer.model');
const logger = require('../../utils/logger');

class WhatsAppNotificationService {
  static init() {
    domainEvents.on(EVENT_TYPES.ORDER_STATUS_CHANGED, async (eventData) => {
      await this.handleOrderStatusChanged(eventData);
    });
    logger.info('WhatsApp Notification Service initialized to listen for domain events');
  }

  static async handleOrderStatusChanged(eventData) {
    const { businessId = 'default_business', order, oldStatus, newStatus } = eventData;

    try {
      const settings = await WhatsAppSettings.findOne({ businessId });
      if (settings && settings.features && settings.features.autoOrderNotifications === false) {
        logger.info(`Auto order notifications disabled for business ${businessId}`);
        return;
      }

      if (!order || !order.customerPhone) {
        return;
      }

      const cleanPhone = order.customerPhone.replace(/[^0-9]/g, '');

      // Identify Customer & Conversation
      let customer = await WhatsAppCustomer.findOne({ businessId, phoneNumber: cleanPhone });
      if (!customer) {
        customer = await WhatsAppCustomer.create({
          businessId,
          phoneNumber: cleanPhone,
          name: 'WhatsApp Customer'
        });
      }

      let conversation = await Conversation.findOne({ businessId, customerId: customer._id });
      if (!conversation) {
        conversation = await Conversation.create({
          businessId,
          customerId: customer._id,
          whatsappPhone: cleanPhone,
          status: 'BOT'
        });
      }

      const statusMessages = {
        CONFIRMED: `✅ Your order *#${order.orderId}* has been confirmed! Total: ${order.currency} ${order.totalAmount}.`,
        PROCESSING: `⚙️ Your order *#${order.orderId}* is currently being processed by our warehouse.`,
        SHIPPED: `🚚 Great news! Your order *#${order.orderId}* has been shipped.\nCarrier: ${order.carrier || 'Express'}\nTracking No: *${order.trackingNumber || 'N/A'}*`,
        OUT_FOR_DELIVERY: `🛵 Your order *#${order.orderId}* is out for delivery today!`,
        DELIVERED: `🎉 Your order *#${order.orderId}* has been delivered! Thank you for shopping with us.`,
        CANCELLED: `❌ Your order *#${order.orderId}* has been cancelled. Please contact support for assistance.`
      };

      const notificationText =
        statusMessages[newStatus] ||
        `🔔 Order Status Update: Your order *#${order.orderId}* status is now *${newStatus}*.`;

      const result = await WhatsAppService.sendTextMessage(businessId, cleanPhone, notificationText);

      // Save Outbound Message
      await WhatsAppMessage.create({
        businessId,
        conversationId: conversation._id,
        customerId: customer._id,
        direction: 'OUTBOUND',
        whatsappMessageId: result.messageId,
        messageType: 'text',
        text: { body: notificationText },
        status: 'SENT'
      });

      // Update Conversation Last Message
      conversation.lastMessage = {
        text: notificationText,
        direction: 'OUTBOUND',
        messageType: 'text',
        timestamp: new Date()
      };
      conversation.lastMessageAt = new Date();
      await conversation.save();

      logger.info(`Sent order status notification for #${order.orderId} to ${cleanPhone}`);
    } catch (error) {
      logger.error(`Error sending order status notification: ${error.message}`);
    }
  }
}

module.exports = WhatsAppNotificationService;
