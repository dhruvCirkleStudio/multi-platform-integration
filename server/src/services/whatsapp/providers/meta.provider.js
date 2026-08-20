const axios = require('axios');
const WhatsAppProvider = require('./whatsapp.provider');
const logger = require('../../../utils/logger');

class MetaWhatsAppProvider extends WhatsAppProvider {
  constructor(config = {}) {
    super(config);
    this.apiVersion = config.apiVersion || 'v21.0';
    this.phoneNumberId = config.phoneNumberId || process.env.META_PHONE_NUMBER_ID;
    this.accessToken = config.accessToken || process.env.META_ACCESS_TOKEN;
    this.wabaId = config.wabaId || process.env.META_WABA_ID;
    this.baseUrl = `https://graph.facebook.com/${this.apiVersion}`;
  }

  getHeaders() {
    return {
      Authorization: `Bearer ${this.accessToken}`,
      'Content-Type': 'application/json'
    };
  }

  async sendTextMessage(to, text) {
    const url = `${this.baseUrl}/${this.phoneNumberId}/messages`;
    const payload = {
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to: this.formatPhoneNumber(to),
      type: 'text',
      text: { body: text }
    };

    try {
      const response = await axios.post(url, payload, { headers: this.getHeaders() });
      const messageId = response.data?.messages?.[0]?.id || `meta_msg_${Date.now()}`;
      return { success: true, messageId, raw: response.data };
    } catch (error) {
      logger.error('Meta Cloud API Error in sendTextMessage', {
        error: error.response?.data || error.message,
        to
      });
      throw new Error(error.response?.data?.error?.message || 'Failed to send WhatsApp text message via Meta');
    }
  }

  async sendInteractiveButtons(to, bodyText, buttons = [], headerText = '', footerText = '') {
    const url = `${this.baseUrl}/${this.phoneNumberId}/messages`;
    
    // Meta allows max 3 quick reply buttons
    const formattedButtons = buttons.slice(0, 3).map((btn) => ({
      type: 'reply',
      reply: {
        id: btn.id || btn.title.toLowerCase().replace(/\s+/g, '_'),
        title: btn.title.slice(0, 20) // Meta limits button title to 20 chars
      }
    }));

    const interactiveObject = {
      type: 'button',
      body: { text: bodyText },
      action: { buttons: formattedButtons }
    };

    if (headerText) {
      interactiveObject.header = { type: 'text', text: headerText };
    }
    if (footerText) {
      interactiveObject.footer = { text: footerText };
    }

    const payload = {
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to: this.formatPhoneNumber(to),
      type: 'interactive',
      interactive: interactiveObject
    };

    try {
      const response = await axios.post(url, payload, { headers: this.getHeaders() });
      const messageId = response.data?.messages?.[0]?.id || `meta_msg_${Date.now()}`;
      return { success: true, messageId, raw: response.data };
    } catch (error) {
      logger.error('Meta Cloud API Error in sendInteractiveButtons', {
        error: error.response?.data || error.message
      });
      throw new Error(error.response?.data?.error?.message || 'Failed to send interactive buttons via Meta');
    }
  }

  async sendInteractiveList(to, bodyText, buttonText, sections = [], headerText = '', footerText = '') {
    const url = `${this.baseUrl}/${this.phoneNumberId}/messages`;

    const interactiveObject = {
      type: 'list',
      body: { text: bodyText },
      action: {
        button: buttonText.slice(0, 20),
        sections: sections.map((sec) => ({
          title: sec.title || 'Options',
          rows: (sec.rows || []).map((row) => ({
            id: row.id,
            title: row.title.slice(0, 24),
            description: row.description ? row.description.slice(0, 72) : undefined
          }))
        }))
      }
    };

    if (headerText) {
      interactiveObject.header = { type: 'text', text: headerText };
    }
    if (footerText) {
      interactiveObject.footer = { text: footerText };
    }

    const payload = {
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to: this.formatPhoneNumber(to),
      type: 'interactive',
      interactive: interactiveObject
    };

    try {
      const response = await axios.post(url, payload, { headers: this.getHeaders() });
      const messageId = response.data?.messages?.[0]?.id || `meta_msg_${Date.now()}`;
      return { success: true, messageId, raw: response.data };
    } catch (error) {
      logger.error('Meta Cloud API Error in sendInteractiveList', {
        error: error.response?.data || error.message
      });
      throw new Error(error.response?.data?.error?.message || 'Failed to send interactive list via Meta');
    }
  }

  async sendTemplateMessage(to, templateName, languageCode = 'en_US', components = []) {
    const url = `${this.baseUrl}/${this.phoneNumberId}/messages`;
    const payload = {
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to: this.formatPhoneNumber(to),
      type: 'template',
      template: {
        name: templateName,
        language: { code: languageCode },
        components
      }
    };

    try {
      const response = await axios.post(url, payload, { headers: this.getHeaders() });
      const messageId = response.data?.messages?.[0]?.id || `meta_msg_${Date.now()}`;
      return { success: true, messageId, raw: response.data };
    } catch (error) {
      logger.error('Meta Cloud API Error in sendTemplateMessage', {
        error: error.response?.data || error.message
      });
      throw new Error(error.response?.data?.error?.message || 'Failed to send template message via Meta');
    }
  }

  async markAsRead(messageId) {
    const url = `${this.baseUrl}/${this.phoneNumberId}/messages`;
    const payload = {
      messaging_product: 'whatsapp',
      status: 'read',
      message_id: messageId
    };

    try {
      const response = await axios.post(url, payload, { headers: this.getHeaders() });
      return { success: true, raw: response.data };
    } catch (error) {
      logger.error('Meta Cloud API Error in markAsRead', {
        error: error.response?.data || error.message
      });
      return { success: false, error: error.message };
    }
  }

  async testConnection() {
    const url = `${this.baseUrl}/${this.phoneNumberId}`;
    try {
      const response = await axios.get(url, { headers: this.getHeaders() });
      return {
        success: true,
        data: {
          id: response.data.id,
          display_phone_number: response.data.display_phone_number,
          verified_name: response.data.verified_name,
          quality_rating: response.data.quality_rating
        }
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.error?.message || error.message
      };
    }
  }

  formatPhoneNumber(phone) {
    // Remove +, spaces, dashes to get E.164 digits only
    return phone.replace(/[^0-9]/g, '');
  }

  parseWebhookPayload(body) {
    const events = [];
    if (!body || body.object !== 'whatsapp_business_account' || !body.entry) {
      return events;
    }

    for (const entry of body.entry) {
      for (const change of entry.changes || []) {
        if (change.field !== 'messages' || !change.value) continue;

        const value = change.value;
        const metadata = value.metadata || {};

        // Parse Message Status Updates (SENT, DELIVERED, READ, FAILED)
        if (value.statuses) {
          for (const statusObj of value.statuses) {
            events.push({
              eventType: 'STATUS_UPDATE',
              whatsappMessageId: statusObj.id,
              recipientPhone: statusObj.recipient_id,
              status: statusObj.status?.toUpperCase(),
              timestamp: statusObj.timestamp ? new Date(parseInt(statusObj.timestamp, 10) * 1000) : new Date(),
              errors: statusObj.errors || null,
              raw: statusObj
            });
          }
        }

        // Parse Incoming Messages
        if (value.messages) {
          for (const msg of value.messages) {
            const senderProfile = (value.contacts || []).find((c) => c.wa_id === msg.from);
            const customerName = senderProfile?.profile?.name || 'WhatsApp Customer';

            let textBody = '';
            let interactiveSelection = null;

            if (msg.type === 'text') {
              textBody = msg.text?.body || '';
            } else if (msg.type === 'interactive') {
              if (msg.interactive?.type === 'button_reply') {
                textBody = msg.interactive.button_reply?.title || msg.interactive.button_reply?.id;
                interactiveSelection = {
                  type: 'button_reply',
                  buttonReply: msg.interactive.button_reply
                };
              } else if (msg.interactive?.type === 'list_reply') {
                textBody = msg.interactive.list_reply?.title || msg.interactive.list_reply?.id;
                interactiveSelection = {
                  type: 'list_reply',
                  listReply: msg.interactive.list_reply
                };
              }
            } else if (msg.type === 'button') {
              textBody = msg.button?.text || msg.button?.payload;
            }

            events.push({
              eventType: 'INBOUND_MESSAGE',
              whatsappMessageId: msg.id,
              from: msg.from,
              customerName,
              messageType: msg.type,
              textBody,
              interactiveSelection,
              timestamp: msg.timestamp ? new Date(parseInt(msg.timestamp, 10) * 1000) : new Date(),
              raw: msg
            });
          }
        }
      }
    }
    return events;
  }
}

module.exports = MetaWhatsAppProvider;
