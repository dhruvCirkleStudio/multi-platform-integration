const ChannelService = require('../services/channel/channel.service');
const { successResponse, errorResponse } = require('../utils/apiResponse');

class ChannelController {
  static async getChannels(req, res, next) {
    try {
      const channels = await ChannelService.getChannels(req.businessId);
      return successResponse(res, channels, 'Channels retrieved successfully');
    } catch (err) {
      next(err);
    }
  }

  static async getChannelById(req, res, next) {
    try {
      const channel = await ChannelService.getChannelById(req.params.id, req.businessId);
      if (!channel) {
        return errorResponse(res, 'Channel account not found', 404);
      }
      return successResponse(res, channel, 'Channel account retrieved successfully');
    } catch (err) {
      next(err);
    }
  }

  static async connectChannel(req, res, next) {
    try {
      const channel = await ChannelService.createOrUpdateChannel(req.businessId, req.body);
      return successResponse(res, channel, 'Channel connected successfully', 201);
    } catch (err) {
      next(err);
    }
  }

  static async disconnectChannel(req, res, next) {
    try {
      await ChannelService.deleteChannel(req.params.id, req.businessId);
      return successResponse(res, null, 'Channel disconnected successfully');
    } catch (err) {
      next(err);
    }
  }

  static async getCapabilities(req, res, next) {
    try {
      const { platform } = req.params;
      const capabilities = await ChannelService.getCapabilitiesByPlatform(platform);
      return successResponse(res, capabilities, `Capabilities for ${platform}`);
    } catch (err) {
      next(err);
    }
  }
}

module.exports = ChannelController;
