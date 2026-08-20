const WhatsAppProvider = require('./whatsapp.provider');
const logger = require('../../../utils/logger');

class MockWhatsAppProvider extends WhatsAppProvider {
  constructor(config = {}) {
    super(config);
  }

  async sendTextMessage(to, text) {
    const messageId = `mock_msg_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    logger.info(`[MOCK WHATSAPP OUTBOUND TEXT] To: ${to} | Text: "${text}" | MsgID: ${messageId}`);
    return {
      success: true,
      messageId,
      raw: { mock: true, type: 'text', to, text }
    };
  }

  async sendInteractiveButtons(to, bodyText, buttons = [], headerText = '', footerText = '') {
    const messageId = `mock_msg_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    logger.info(`[MOCK WHATSAPP OUTBOUND BUTTONS] To: ${to} | Body: "${bodyText}" | Buttons: ${buttons.map((b) => b.title).join(', ')}`);
    return {
      success: true,
      messageId,
      raw: { mock: true, type: 'interactive_button', to, bodyText, buttons }
    };
  }

  async sendInteractiveList(to, bodyText, buttonText, sections = [], headerText = '', footerText = '') {
    const messageId = `mock_msg_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    logger.info(`[MOCK WHATSAPP OUTBOUND LIST] To: ${to} | Body: "${bodyText}" | ButtonLabel: "${buttonText}"`);
    return {
      success: true,
      messageId,
      raw: { mock: true, type: 'interactive_list', to, bodyText, sections }
    };
  }

  async sendTemplateMessage(to, templateName, languageCode = 'en_US', components = []) {
    const messageId = `mock_msg_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    logger.info(`[MOCK WHATSAPP OUTBOUND TEMPLATE] To: ${to} | Template: "${templateName}" | Components: ${JSON.stringify(components)}`);
    return {
      success: true,
      messageId,
      raw: { mock: true, type: 'template', to, templateName, components }
    };
  }

  async markAsRead(messageId) {
    logger.info(`[MOCK WHATSAPP MARK AS READ] MsgID: ${messageId}`);
    return { success: true };
  }

  async testConnection() {
    return {
      success: true,
      data: {
        id: 'mock_phone_number_id_123',
        display_phone_number: '+1 555 019 2831',
        verified_name: 'Mock WhatsApp Business Store',
        quality_rating: 'GREEN'
      }
    };
  }

  parseWebhookPayload(body) {
    // If receiving mock webhook body or Meta-formatted body
    if (body.object === 'whatsapp_business_account' && body.entry) {
      // Re-use Meta parsing logic for standard format
      const MetaProvider = require('./meta.provider');
      const meta = new MetaProvider();
      return meta.parseWebhookPayload(body);
    }

    // Direct simple mock payload test format
    if (body.from && body.text) {
      return [
        {
          eventType: 'INBOUND_MESSAGE',
          whatsappMessageId: body.messageId || `mock_inbound_${Date.now()}`,
          from: body.from,
          customerName: body.customerName || 'Test Customer',
          messageType: body.messageType || 'text',
          textBody: body.text,
          interactiveSelection: body.interactiveSelection || null,
          timestamp: new Date(),
          raw: body
        }
      ];
    }

    return [];
  }
}

module.exports = MockWhatsAppProvider;
