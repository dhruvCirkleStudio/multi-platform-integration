const MetaWhatsAppProvider = require('./providers/meta.provider');
const MockWhatsAppProvider = require('./providers/mock.provider');
const WhatsAppSettings = require('../../models/whatsappSettings.model');
const { decrypt } = require('../../utils/crypto');
const logger = require('../../utils/logger');
const config = require('../../config/env');

class WhatsAppService {
  static async getProvider(businessId = 'default_business') {
    let settings = await WhatsAppSettings.findOne({ businessId });

    if (!settings) {
      // Create default settings if not exists
      settings = await WhatsAppSettings.create({
        businessId,
        providerMode: config.whatsappProviderMode || 'MOCK',
        verifyToken: config.meta.verifyToken
      });
    }

    const providerMode = settings.providerMode || config.whatsappProviderMode || 'MOCK';

    if (providerMode === 'META') {
      const accessToken = settings.accessTokenEncrypted
        ? decrypt(settings.accessTokenEncrypted)
        : config.meta.accessToken;

      return new MetaWhatsAppProvider({
        apiVersion: config.meta.apiVersion,
        phoneNumberId: settings.phoneNumberId || config.meta.phoneNumberId,
        wabaId: settings.wabaId || config.meta.wabaId,
        accessToken
      });
    }

    return new MockWhatsAppProvider();
  }

  static async sendTextMessage(businessId, to, text) {
    const provider = await this.getProvider(businessId);
    return provider.sendTextMessage(to, text);
  }

  static async sendInteractiveButtons(businessId, to, bodyText, buttons, headerText, footerText) {
    const provider = await this.getProvider(businessId);
    return provider.sendInteractiveButtons(to, bodyText, buttons, headerText, footerText);
  }

  static async sendInteractiveList(businessId, to, bodyText, buttonText, sections, headerText, footerText) {
    const provider = await this.getProvider(businessId);
    return provider.sendInteractiveList(to, bodyText, buttonText, sections, headerText, footerText);
  }

  static async sendTemplateMessage(businessId, to, templateName, languageCode, components) {
    const provider = await this.getProvider(businessId);
    return provider.sendTemplateMessage(to, templateName, languageCode, components);
  }

  static async markAsRead(businessId, messageId) {
    const provider = await this.getProvider(businessId);
    return provider.markAsRead(messageId);
  }

  static async testConnection(businessId) {
    const provider = await this.getProvider(businessId);
    return provider.testConnection();
  }
}

module.exports = WhatsAppService;
