const mongoose = require('mongoose');

const whatsappSettingsSchema = new mongoose.Schema(
  {
    businessId: {
      type: String,
      required: true,
      unique: true,
      default: 'default_business'
    },
    wabaId: {
      type: String,
      default: ''
    },
    phoneNumberId: {
      type: String,
      default: ''
    },
    businessPhoneNumber: {
      type: String,
      default: ''
    },
    verifyToken: {
      type: String,
      default: 'my_whatsapp_webhook_verify_token_secure'
    },
    accessTokenEncrypted: {
      type: String,
      default: ''
    },
    providerMode: {
      type: String,
      enum: ['META', 'MOCK'],
      default: 'MOCK'
    },
    botEnabled: {
      type: Boolean,
      default: true
    },
    features: {
      autoOrderNotifications: { type: Boolean, default: true },
      humanHandoffEnabled: { type: Boolean, default: true },
      productFlowEnabled: { type: Boolean, default: true },
      orderFlowEnabled: { type: Boolean, default: true }
    },
    lastWebhookReceivedAt: {
      type: Date
    },
    lastApiError: {
      code: String,
      message: String,
      timestamp: Date
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('WhatsAppSettings', whatsappSettingsSchema);
