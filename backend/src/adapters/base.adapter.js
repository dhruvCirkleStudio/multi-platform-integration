/**
 * Abstract Base Channel Adapter
 * Standard interface that all channel adapters (WhatsApp, Instagram, etc.) must implement.
 */
class BaseChannelAdapter {
  constructor(channelAccount) {
    this.channelAccount = channelAccount;
  }

  /**
   * Return channel capabilities
   */
  getCapabilities() {
    throw new Error('getCapabilities() must be implemented by adapter subclasses');
  }

  /**
   * Normalize platform-specific webhook payload into generic internal event
   */
  normalizeWebhookEvent(payload) {
    throw new Error('normalizeWebhookEvent() must be implemented by adapter subclasses');
  }

  /**
   * Outbound message methods
   */
  async sendText(recipientId, text, options = {}) {
    throw new Error('sendText() must be implemented by adapter subclasses');
  }

  async sendImage(recipientId, imageUrl, caption = '', options = {}) {
    throw new Error('sendImage() must be implemented by adapter subclasses');
  }

  async sendQuickReplies(recipientId, text, quickReplies = [], options = {}) {
    throw new Error('sendQuickReplies() must be implemented by adapter subclasses');
  }

  async sendButtons(recipientId, text, buttons = [], options = {}) {
    throw new Error('sendButtons() must be implemented by adapter subclasses');
  }

  async sendTemplate(recipientId, templateName, language, components = [], options = {}) {
    throw new Error('sendTemplate() must be implemented by adapter subclasses');
  }

  async markAsRead(externalMessageId) {
    return true;
  }
}

module.exports = BaseChannelAdapter;
