const WhatsAppSettings = require('../models/whatsappSettings.model');
const WhatsAppService = require('../services/whatsapp/whatsapp.service');
const AuditLog = require('../models/auditLog.model');
const { encrypt } = require('../utils/crypto');
const { successResponse, errorResponse } = require('../utils/apiResponse');

exports.getSettings = async (req, res, next) => {
  try {
    let settings = await WhatsAppSettings.findOne({ businessId: req.businessId });
    if (!settings) {
      settings = await WhatsAppSettings.create({ businessId: req.businessId });
    }

    // Mask secret token safely
    const hasAccessToken = Boolean(settings.accessTokenEncrypted);

    return successResponse(res, {
      settings: {
        businessId: settings.businessId,
        wabaId: settings.wabaId,
        phoneNumberId: settings.phoneNumberId,
        businessPhoneNumber: settings.businessPhoneNumber,
        verifyToken: settings.verifyToken,
        providerMode: settings.providerMode,
        botEnabled: settings.botEnabled,
        features: settings.features,
        hasAccessToken,
        lastWebhookReceivedAt: settings.lastWebhookReceivedAt,
        lastApiError: settings.lastApiError
      }
    });
  } catch (error) {
    next(error);
  }
};

exports.updateSettings = async (req, res, next) => {
  try {
    const {
      wabaId,
      phoneNumberId,
      businessPhoneNumber,
      verifyToken,
      accessToken,
      providerMode,
      botEnabled,
      features
    } = req.body;

    let settings = await WhatsAppSettings.findOne({ businessId: req.businessId });
    if (!settings) {
      settings = new WhatsAppSettings({ businessId: req.businessId });
    }

    if (wabaId !== undefined) settings.wabaId = wabaId;
    if (phoneNumberId !== undefined) settings.phoneNumberId = phoneNumberId;
    if (businessPhoneNumber !== undefined) settings.businessPhoneNumber = businessPhoneNumber;
    if (verifyToken !== undefined) settings.verifyToken = verifyToken;
    if (providerMode !== undefined) settings.providerMode = providerMode;
    if (botEnabled !== undefined) settings.botEnabled = botEnabled;
    if (features !== undefined) settings.features = { ...settings.features, ...features };

    if (accessToken && accessToken.trim()) {
      settings.accessTokenEncrypted = encrypt(accessToken.trim());
    }

    await settings.save();

    await AuditLog.create({
      businessId: req.businessId,
      userId: req.user._id,
      userName: req.user.name,
      userRole: req.user.role,
      action: 'SETTINGS_UPDATED',
      resource: 'WhatsAppSettings',
      metadata: { providerMode: settings.providerMode, botEnabled: settings.botEnabled }
    });

    return successResponse(res, {
      message: 'WhatsApp settings updated successfully',
      settings: {
        businessId: settings.businessId,
        wabaId: settings.wabaId,
        phoneNumberId: settings.phoneNumberId,
        businessPhoneNumber: settings.businessPhoneNumber,
        providerMode: settings.providerMode,
        botEnabled: settings.botEnabled,
        features: settings.features,
        hasAccessToken: Boolean(settings.accessTokenEncrypted)
      }
    });
  } catch (error) {
    next(error);
  }
};

exports.testConnection = async (req, res, next) => {
  try {
    const result = await WhatsAppService.testConnection(req.businessId);
    if (!result.success) {
      return errorResponse(res, result.error || 'Connection test failed', 400, 'CONNECTION_FAILED');
    }
    return successResponse(res, { message: 'WhatsApp connection test successful', data: result.data });
  } catch (error) {
    next(error);
  }
};
