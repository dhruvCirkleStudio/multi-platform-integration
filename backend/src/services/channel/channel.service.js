const ChannelAccount = require('../../models/channelAccount.model');
const AdapterFactory = require('../../adapters/adapter.factory');

class ChannelService {
  static async getChannels(businessId) {
    return await ChannelAccount.find({ businessId }).sort({ createdAt: -1 });
  }

  static async getChannelById(channelAccountId, businessId) {
    return await ChannelAccount.findOne({ _id: channelAccountId, businessId });
  }

  static async createOrUpdateChannel(businessId, channelData) {
    const { platform, accountId, accountName, phoneNumber, username, accessToken, refreshToken, metadata } = channelData;

    const capabilities = AdapterFactory.getCapabilities(platform);

    let channel = await ChannelAccount.findOne({ businessId, platform, accountId });

    if (channel) {
      channel.accountName = accountName || channel.accountName;
      channel.phoneNumber = phoneNumber || channel.phoneNumber;
      channel.username = username || channel.username;
      channel.status = 'connected';
      channel.capabilities = capabilities;
      if (accessToken) channel.accessToken = accessToken;
      if (refreshToken) channel.refreshToken = refreshToken;
      if (metadata) channel.metadata = { ...channel.metadata, ...metadata };
      await channel.save();
    } else {
      channel = await ChannelAccount.create({
        businessId,
        platform,
        accountId,
        accountName,
        phoneNumber,
        username,
        accessToken,
        refreshToken,
        status: 'connected',
        capabilities,
        metadata: metadata || {}
      });
    }

    return channel;
  }

  static async deleteChannel(channelAccountId, businessId) {
    return await ChannelAccount.findOneAndDelete({ _id: channelAccountId, businessId });
  }

  static async getCapabilitiesByPlatform(platform) {
    return AdapterFactory.getCapabilities(platform);
  }
}

module.exports = ChannelService;
