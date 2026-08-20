const mongoose = require('mongoose');

const webhookEventSchema = new mongoose.Schema(
  {
    platform: {
      type: String,
      required: true,
      enum: ['whatsapp', 'instagram', 'facebook', 'telegram']
    },
    channelAccountId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ChannelAccount'
    },
    externalEventId: {
      type: String,
      index: true
    },
    payload: {
      type: mongoose.Schema.Types.Mixed,
      required: true
    },
    processed: {
      type: Boolean,
      default: false
    },
    processedAt: {
      type: Date
    },
    error: {
      type: String
    }
  },
  { timestamps: true }
);

webhookEventSchema.index({ platform: 1, externalEventId: 1 });

module.exports = mongoose.model('WebhookEvent', webhookEventSchema);
