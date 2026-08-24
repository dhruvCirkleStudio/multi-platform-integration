const mongoose = require('mongoose');

const channelAccountSchema = new mongoose.Schema(
  {
    businessId: {
      type: String,
      required: true,
      index: true
    },
    platform: {
      type: String,
      required: true,
      enum: ['whatsapp', 'instagram', 'facebook', 'telegram'],
      index: true
    },
    accountId: {
      type: String,
      required: true,
      trim: true
    },
    accountName: {
      type: String,
      required: true,
      trim: true
    },
    phoneNumber: {
      type: String,
      trim: true
    },
    username: {
      type: String,
      trim: true
    },
    accessToken: {
      type: String,
      select: false
    },
    refreshToken: {
      type: String,
      select: false
    },
    status: {
      type: String,
      enum: ['connected', 'disconnected', 'error', 'pending'],
      default: 'connected'
    },
    capabilities: {
      textMessage: { type: Boolean, default: true },
      imageMessage: { type: Boolean, default: true },
      videoMessage: { type: Boolean, default: true },
      quickReplies: { type: Boolean, default: true },
      buttons: { type: Boolean, default: true },
      persistentMenu: { type: Boolean, default: false },
      templates: { type: Boolean, default: false },
      iceBreakers: { type: Boolean, default: false },
      media: { type: Boolean, default: true }
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    }
  },
  { timestamps: true }
);

channelAccountSchema.index({ businessId: 1, platform: 1, accountId: 1 }, { unique: true });

module.exports = mongoose.model('ChannelAccount', channelAccountSchema);
