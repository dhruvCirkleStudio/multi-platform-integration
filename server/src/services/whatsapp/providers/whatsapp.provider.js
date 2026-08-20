/**
 * Base Abstract Class for WhatsApp Provider
 */
class WhatsAppProvider {
  constructor(config = {}) {
    this.config = config;
  }

  async sendTextMessage(to, text) {
    throw new Error('sendTextMessage method must be implemented');
  }

  async sendInteractiveButtons(to, bodyText, buttons = [], headerText = '', footerText = '') {
    throw new Error('sendInteractiveButtons method must be implemented');
  }

  async sendInteractiveList(to, bodyText, buttonText, sections = [], headerText = '', footerText = '') {
    throw new Error('sendInteractiveList method must be implemented');
  }

  async sendTemplateMessage(to, templateName, languageCode = 'en_US', components = []) {
    throw new Error('sendTemplateMessage method must be implemented');
  }

  async markAsRead(messageId) {
    throw new Error('markAsRead method must be implemented');
  }

  parseWebhookPayload(body) {
    throw new Error('parseWebhookPayload method must be implemented');
  }

  async testConnection() {
    throw new Error('testConnection method must be implemented');
  }
}

module.exports = WhatsAppProvider;
