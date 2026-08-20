const BaseChannelAdapter = require('./base.adapter');
const logger = require('../utils/logger');

class InstagramAdapter extends BaseChannelAdapter {
  getCapabilities() {
    return {
      textMessage: true,
      imageMessage: true,
      videoMessage: true,
      audioMessage: false,
      documentMessage: false,
      quickReplies: true,
      buttons: true,
      persistentMenu: true,
      templates: false,
      iceBreakers: true,
      media: true
    };
  }

  normalizeWebhookEvent(payload) {
    try {
      const entry = payload?.entry?.[0];
      const messaging = entry?.messaging?.[0];

      if (!messaging) {
        return null;
      }

      const senderId = messaging.sender?.id;
      const externalUserId = senderId;
      const externalMessageId = messaging.message?.mid;

      let messageType = 'text';
      let textContent = '';
      let mediaData = null;
      let buttonPayload = null;

      if (messaging.message) {
        if (messaging.message.text) {
          textContent = messaging.message.text;
          if (messaging.message.quick_reply) {
            messageType = 'quick_reply';
            buttonPayload = messaging.message.quick_reply.payload;
          } else {
            messageType = 'text';
          }
        } else if (messaging.message.attachments) {
          const attachment = messaging.message.attachments[0];
          messageType = attachment.type || 'image';
          mediaData = { url: attachment.payload?.url };
        }
      } else if (messaging.postback) {
        messageType = 'button';
        textContent = messaging.postback.title || '';
        buttonPayload = messaging.postback.payload;
      }

      return {
        platform: 'instagram',
        channelAccountId: this.channelAccount?._id,
        externalUserId,
        externalMessageId: externalMessageId || `igmid.${Date.now()}`,
        eventType: 'message',
        customer: {
          externalUserId,
          username: `user_${externalUserId.substring(0, 6)}`,
          displayName: `Instagram User (${externalUserId.substring(0, 6)})`
        },
        message: {
          type: messageType,
          text: textContent,
          media: mediaData,
          payload: buttonPayload,
          rawMessage: messaging
        },
        timestamp: new Date(messaging.timestamp || Date.now())
      };
    } catch (err) {
      logger.error('Instagram event normalization failed:', err);
      return null;
    }
  }

  async sendText(recipientId, text, options = {}) {
    logger.info(`[InstagramAdapter] Outbound text to ${recipientId}: ${text}`);
    return {
      success: true,
      platform: 'instagram',
      externalMessageId: `igmid.${Date.now()}.${Math.random().toString(36).substr(2, 6)}`,
      recipientId,
      text
    };
  }

  async sendImage(recipientId, imageUrl, caption = '', options = {}) {
    logger.info(`[InstagramAdapter] Outbound image to ${recipientId}: ${imageUrl}`);
    return {
      success: true,
      platform: 'instagram',
      externalMessageId: `igmid.${Date.now()}.${Math.random().toString(36).substr(2, 6)}`,
      recipientId,
      mediaUrl: imageUrl
    };
  }

  async sendQuickReplies(recipientId, text, quickReplies = [], options = {}) {
    logger.info(`[InstagramAdapter] Outbound quick replies to ${recipientId}: ${quickReplies.length} options`);
    return {
      success: true,
      platform: 'instagram',
      externalMessageId: `igmid.${Date.now()}.${Math.random().toString(36).substr(2, 6)}`,
      recipientId,
      text,
      quickReplies
    };
  }

  async sendButtons(recipientId, text, buttons = [], options = {}) {
    logger.info(`[InstagramAdapter] Outbound buttons to ${recipientId}: ${buttons.length} options`);
    return {
      success: true,
      platform: 'instagram',
      externalMessageId: `igmid.${Date.now()}.${Math.random().toString(36).substr(2, 6)}`,
      recipientId,
      text,
      buttons
    };
  }

  async sendTemplate(recipientId, templateName, language = 'en', components = [], options = {}) {
    // Check capability explicitly!
    const capabilities = this.getCapabilities();
    if (!capabilities.templates) {
      logger.warn(`[InstagramAdapter] Templates are NOT supported on Instagram channel!`);
      throw new Error('Templates are not supported on the Instagram channel.');
    }
    return { success: false, reason: 'NOT_SUPPORTED' };
  }
}

module.exports = InstagramAdapter;
