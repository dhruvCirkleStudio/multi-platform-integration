const WebhookEvent = require('../../models/webhookEvent.model');
const WhatsAppCustomer = require('../../models/whatsappCustomer.model');
const Conversation = require('../../models/conversation.model');
const WhatsAppMessage = require('../../models/whatsappMessage.model');
const WhatsAppSettings = require('../../models/whatsappSettings.model');
const WhatsAppService = require('./whatsapp.service');
const flowEngine = require('../flows/flow.engine');
const { getIO } = require('../../sockets/socket.server');
const logger = require('../../utils/logger');
const config = require('../../config/env');

class WebhookService {
  /**
   * Verify Webhook GET request from Meta
   */
  static async verifyWebhook(query, businessId = 'default_business') {
    const settings = await WhatsAppSettings.findOne({ businessId });
    const verifyToken = settings?.verifyToken || config.meta.verifyToken;

    const mode = query['hub.mode'];
    const token = query['hub.verify_token'];
    const challenge = query['hub.challenge'];

    if (mode && token) {
      if (mode === 'subscribe' && token === verifyToken) {
        logger.info('Meta Webhook verified successfully');
        return { success: true, challenge };
      } else {
        logger.warn('Meta Webhook verification failed: token mismatch');
        return { success: false, status: 403, message: 'Verification token mismatch' };
      }
    }
    return { success: false, status: 400, message: 'Invalid query parameters' };
  }

  /**
   * Process Webhook POST payload asynchronously and return immediately to Meta
   */
  static async processWebhookPayload(payload, businessId = 'default_business') {
    // Record webhook timestamp
    await WhatsAppSettings.updateOne(
      { businessId },
      { $set: { lastWebhookReceivedAt: new Date() } },
      { upsert: true }
    );

    const provider = await WhatsAppService.getProvider(businessId);
    const events = provider.parseWebhookPayload(payload);

    for (const event of events) {
      if (event.eventType === 'STATUS_UPDATE') {
        await this.handleStatusUpdate(event, businessId);
      } else if (event.eventType === 'INBOUND_MESSAGE') {
        await this.handleInboundMessage(event, businessId, payload);
      }
    }

    return { success: true };
  }

  /**
   * Process Inbound Customer Message with Idempotency & Bot Engine Trigger
   */
  static async handleInboundMessage(event, businessId, rawPayload) {
    const eventId = `inbound_${event.whatsappMessageId}`;

    // 1. Idempotency Check: Do not process duplicate webhook events
    const existingEvent = await WebhookEvent.findOne({ eventId });
    if (existingEvent) {
      logger.info(`Duplicate webhook event skipped: ${eventId}`);
      return;
    }

    // Save WebhookEvent log
    const webhookLog = await WebhookEvent.create({
      businessId,
      eventId,
      type: 'INBOUND_MESSAGE',
      payload: event,
      processed: false
    });

    try {
      const cleanPhone = event.from.replace(/[^0-9]/g, '');

      // 2. Identify or Create Customer
      let customer = await WhatsAppCustomer.findOne({ businessId, phoneNumber: cleanPhone });
      if (!customer) {
        customer = await WhatsAppCustomer.create({
          businessId,
          phoneNumber: cleanPhone,
          name: event.customerName || 'WhatsApp Customer',
          firstContactAt: new Date(),
          lastContactAt: new Date()
        });
      } else {
        customer.lastContactAt = new Date();
        if (event.customerName && customer.name === 'WhatsApp Customer') {
          customer.name = event.customerName;
        }
        await customer.save();
      }

      // 3. Identify or Create Conversation
      let conversation = await Conversation.findOne({ businessId, customerId: customer._id });
      if (!conversation) {
        conversation = await Conversation.create({
          businessId,
          customerId: customer._id,
          whatsappPhone: cleanPhone,
          status: 'BOT',
          unreadCount: 1,
          lastMessage: {
            text: event.textBody,
            direction: 'INBOUND',
            messageType: event.messageType,
            timestamp: event.timestamp
          },
          lastMessageAt: event.timestamp
        });
      } else {
        conversation.lastMessage = {
          text: event.textBody,
          direction: 'INBOUND',
          messageType: event.messageType,
          timestamp: event.timestamp
        };
        conversation.lastMessageAt = event.timestamp;
        conversation.unreadCount = (conversation.unreadCount || 0) + 1;
        await conversation.save();
      }

      // 4. Save Inbound Message
      const message = await WhatsAppMessage.create({
        businessId,
        conversationId: conversation._id,
        customerId: customer._id,
        direction: 'INBOUND',
        whatsappMessageId: event.whatsappMessageId,
        messageType: event.messageType,
        text: { body: event.textBody },
        interactive: event.interactiveSelection,
        status: 'RECEIVED',
        rawPayload
      });

      // 5. Emit Socket.IO Event for Real-Time React Inbox
      try {
        const io = getIO();
        if (io) {
          io.to(`business_${businessId}`).emit('message:received', {
            message,
            conversation,
            customer
          });
        }
      } catch (err) {
        logger.error(`Socket broadcast error: ${err.message}`);
      }

      // Mark event as processed
      webhookLog.processed = true;
      webhookLog.processedAt = new Date();
      await webhookLog.save();

      // 6. Execute Bot Logic (if bot enabled & status is BOT or OPEN)
      const settings = await WhatsAppSettings.findOne({ businessId });
      if (settings?.botEnabled !== false && (conversation.status === 'BOT' || conversation.status === 'OPEN')) {
        await flowEngine.processIncomingMessage({
          businessId,
          customer,
          conversation,
          message,
          textBody: event.textBody,
          interactiveSelection: event.interactiveSelection
        });
      }
    } catch (error) {
      logger.error(`Error processing webhook event ${eventId}: ${error.message}`, { stack: error.stack });
      webhookLog.error = { message: error.message, stack: error.stack };
      await webhookLog.save();
    }
  }

  /**
   * Handle Message Status Update (SENT, DELIVERED, READ, FAILED)
   */
  static async handleStatusUpdate(event, businessId) {
    try {
      const message = await WhatsAppMessage.findOne({ whatsappMessageId: event.whatsappMessageId });
      if (message) {
        message.status = event.status;
        if (event.errors) {
          message.error = {
            code: event.errors[0]?.code,
            message: event.errors[0]?.message,
            details: event.errors
          };
        }
        await message.save();

        // Emit Socket.IO Update to Inbox
        try {
          const io = getIO();
          if (io) {
            io.to(`business_${businessId}`).emit('message:status_updated', {
              messageId: message._id,
              whatsappMessageId: event.whatsappMessageId,
              status: event.status,
              error: message.error
            });
          }
        } catch (err) {
          logger.error(`Socket status broadcast error: ${err.message}`);
        }
      }
    } catch (error) {
      logger.error(`Error updating message status: ${error.message}`);
    }
  }
}

module.exports = WebhookService;
