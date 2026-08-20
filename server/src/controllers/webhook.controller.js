const WebhookEvent = require('../models/webhookEvent.model');
const ChannelAccount = require('../models/channelAccount.model');
const CustomerService = require('../services/customer/customer.service');
const ConversationService = require('../services/conversation/conversation.service');
const AutomationEngine = require('../services/automation/automation.engine');
const AdapterFactory = require('../adapters/adapter.factory');
const logger = require('../utils/logger');
const config = require('../config/env');

class WebhookController {
  /**
   * Meta Webhook Verification Endpoint (WhatsApp & Instagram)
   */
  static verifyWebhook(platform) {
    return (req, res) => {
      const mode = req.query['hub.mode'];
      const token = req.query['hub.verify_token'];
      const challenge = req.query['hub.challenge'];

      const expectedToken = config.webhookVerifyToken || 'my_secret_webhook_token';

      if (mode && token === expectedToken) {
        logger.info(`[Webhook] ${platform} webhook verification successful.`);
        return res.status(200).send(challenge);
      } else {
        logger.warn(`[Webhook] ${platform} webhook verification failed token mismatch.`);
        return res.sendStatus(403);
      }
    };
  }

  /**
   * Universal Webhook Event Receiver
   */
  static handleWebhookEvent(platform) {
    return async (req, res) => {
      // Respond 200 OK immediately to Meta to prevent timeout retries
      res.status(200).json({ status: 'EVENT_RECEIVED' });

      try {
        const payload = req.body;
        logger.info(`[Webhook] Received ${platform} event`);

        // Find matching active channel account
        let channelAccount = null;

        if (platform === 'whatsapp') {
          const phoneNumberId = payload?.entry?.[0]?.changes?.[0]?.value?.metadata?.phone_number_id;
          channelAccount = await ChannelAccount.findOne({
            platform: 'whatsapp',
            $or: [{ accountId: phoneNumberId }, { status: 'connected' }]
          });
        } else if (platform === 'instagram') {
          const instagramAccountId = payload?.entry?.[0]?.id;
          channelAccount = await ChannelAccount.findOne({
            platform: 'instagram',
            $or: [{ accountId: instagramAccountId }, { status: 'connected' }]
          });
        }

        if (!channelAccount) {
          logger.warn(`[Webhook] No active ChannelAccount found for ${platform} webhook event.`);
          return;
        }

        // Initialize Channel Adapter
        const adapter = AdapterFactory.getAdapter(channelAccount);
        const normalizedEvent = adapter.normalizeWebhookEvent(payload);

        if (!normalizedEvent) {
          logger.info(`[Webhook] Ignored non-message event for ${platform}`);
          return;
        }

        // Idempotency check via raw WebhookEvent log
        if (normalizedEvent.externalMessageId) {
          const existingEvent = await WebhookEvent.findOne({
            platform,
            externalEventId: normalizedEvent.externalMessageId
          });
          if (existingEvent) {
            logger.info(`[Webhook] Idempotent drop: duplicate message ID ${normalizedEvent.externalMessageId}`);
            return;
          }
        }

        // Log raw webhook event
        const rawLog = await WebhookEvent.create({
          platform,
          channelAccountId: channelAccount._id,
          externalEventId: normalizedEvent.externalMessageId,
          payload,
          processed: false
        });

        const businessId = channelAccount.businessId;

        // Resolve Customer Identity
        const customer = await CustomerService.findOrCreateByIdentity(
          businessId,
          platform,
          normalizedEvent.customer
        );

        // Resolve Conversation Thread
        const conversation = await ConversationService.findOrCreateConversation(
          businessId,
          channelAccount,
          customer,
          normalizedEvent.externalUserId
        );

        // Process & Save Message
        const message = await ConversationService.processIncomingMessage(
          businessId,
          conversation,
          channelAccount,
          normalizedEvent
        );

        // Pass event into Platform-Independent Automation Engine
        await AutomationEngine.handleIncomingMessage(
          businessId,
          conversation,
          message,
          channelAccount
        );

        // Mark raw webhook event as processed
        rawLog.processed = true;
        rawLog.processedAt = new Date();
        await rawLog.save();

      } catch (err) {
        logger.error(`[Webhook] Error processing ${platform} webhook event:`, err);
      }
    };
  }
}

module.exports = WebhookController;
