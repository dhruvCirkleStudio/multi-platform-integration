const BaseChannelAdapter = require('./base.adapter');
const logger = require('../utils/logger');

class WhatsAppAdapter extends BaseChannelAdapter {
  getCapabilities() {
    return {
      textMessage: true,
      imageMessage: true,
      videoMessage: true,
      audioMessage: true,
      documentMessage: true,
      quickReplies: true,
      buttons: true,
      persistentMenu: false,
      templates: true,
      iceBreakers: false,
      media: true
    };
  }

  normalizeWebhookEvent(payload) {
    try {
      const entry = payload?.entry?.[0];
      const changes = entry?.changes?.[0];
      const value = changes?.value;
      const message = value?.messages?.[0];
      const contact = value?.contacts?.[0];

      if (!message) {
        return null; // Delivery status or non-message event
      }

      const senderPhone = message.from;
      const externalUserId = senderPhone;
      const displayName = contact?.profile?.name || senderPhone;
      const externalMessageId = message.id;

      let messageType = 'text';
      let textContent = '';
      let mediaData = null;
      let buttonPayload = null;

      if (message.type === 'text') {
        messageType = 'text';
        textContent = message.text?.body || '';
      } else if (message.type === 'image') {
        messageType = 'image';
        mediaData = { url: message.image?.id, caption: message.image?.caption || '' };
      } else if (message.type === 'interactive') {
        if (message.interactive?.type === 'button_reply') {
          messageType = 'button';
          textContent = message.interactive.button_reply.title;
          buttonPayload = message.interactive.button_reply.id;
        } else if (message.interactive?.type === 'list_reply') {
          messageType = 'quick_reply';
          textContent = message.interactive.list_reply.title;
          buttonPayload = message.interactive.list_reply.id;
        }
      } else if (message.type === 'button') {
        messageType = 'button';
        textContent = message.button?.text || '';
        buttonPayload = message.button?.payload;
      }

      return {
        platform: 'whatsapp',
        channelAccountId: this.channelAccount?._id,
        externalUserId,
        externalMessageId,
        eventType: 'message',
        customer: {
          externalUserId,
          phoneNumber: senderPhone,
          displayName,
          username: senderPhone
        },
        message: {
          type: messageType,
          text: textContent,
          media: mediaData,
          payload: buttonPayload,
          rawMessage: message
        },
        timestamp: new Date(parseInt(message.timestamp, 10) * 1000 || Date.now())
      };
    } catch (err) {
      logger.error('WhatsApp event normalization failed:', err);
      return null;
    }
  }

  async sendText(recipientId, text, options = {}) {
    logger.info(`[WhatsAppAdapter] Outbound text to ${recipientId}: ${text}`);
    return {
      success: true,
      platform: 'whatsapp',
      externalMessageId: `wmid.${Date.now()}.${Math.random().toString(36).substr(2, 6)}`,
      recipientId,
      text
    };
  }

  async sendImage(recipientId, imageUrl, caption = '', options = {}) {
    logger.info(`[WhatsAppAdapter] Outbound image to ${recipientId}: ${imageUrl}`);
    return {
      success: true,
      platform: 'whatsapp',
      externalMessageId: `wmid.${Date.now()}.${Math.random().toString(36).substr(2, 6)}`,
      recipientId,
      mediaUrl: imageUrl
    };
  }

  async sendQuickReplies(recipientId, text, quickReplies = [], options = {}) {
    logger.info(`[WhatsAppAdapter] Outbound interactive quick replies to ${recipientId}: ${quickReplies.length} options`);
    return {
      success: true,
      platform: 'whatsapp',
      externalMessageId: `wmid.${Date.now()}.${Math.random().toString(36).substr(2, 6)}`,
      recipientId,
      text,
      quickReplies
    };
  }

  async sendButtons(recipientId, text, buttons = [], options = {}) {
    logger.info(`[WhatsAppAdapter] Outbound interactive buttons to ${recipientId}: ${buttons.length} buttons`);
    return {
      success: true,
      platform: 'whatsapp',
      externalMessageId: `wmid.${Date.now()}.${Math.random().toString(36).substr(2, 6)}`,
      recipientId,
      text,
      buttons
    };
  }

  async sendTemplate(recipientId, templateName, language = 'en', components = [], options = {}) {
    logger.info(`[WhatsAppAdapter] Outbound template to ${recipientId}: ${templateName}`);
    return {
      success: true,
      platform: 'whatsapp',
      externalMessageId: `wmid.${Date.now()}.${Math.random().toString(36).substr(2, 6)}`,
      recipientId,
      templateName
    };
  }
}

module.exports = WhatsAppAdapter;
