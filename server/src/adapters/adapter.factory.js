const WhatsAppAdapter = require('./whatsapp.adapter');
const InstagramAdapter = require('./instagram.adapter');
const logger = require('../utils/logger');

class AdapterFactory {
  static getAdapter(channelAccount) {
    if (!channelAccount) {
      throw new Error('Channel account object is required to initialize adapter');
    }

    const platform = channelAccount.platform ? channelAccount.platform.toLowerCase() : '';

    switch (platform) {
      case 'whatsapp':
        return new WhatsAppAdapter(channelAccount);
      case 'instagram':
        return new InstagramAdapter(channelAccount);
      default:
        logger.error(`Unsupported platform requested: ${platform}`);
        throw new Error(`Platform '${platform}' is not supported by the adapter layer.`);
    }
  }

  static getCapabilities(platform) {
    const dummyAccount = { platform };
    try {
      const adapter = AdapterFactory.getAdapter(dummyAccount);
      return adapter.getCapabilities();
    } catch (err) {
      return {
        textMessage: true,
        imageMessage: false,
        quickReplies: false,
        buttons: false,
        templates: false
      };
    }
  }
}

module.exports = AdapterFactory;
