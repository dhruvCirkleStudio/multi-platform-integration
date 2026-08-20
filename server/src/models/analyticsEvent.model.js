const mongoose = require('mongoose');

const analyticsEventSchema = new mongoose.Schema(
  {
    businessId: {
      type: String,
      required: true,
      index: true
    },
    platform: {
      type: String,
      enum: ['whatsapp', 'instagram', 'facebook', 'telegram', 'system'],
      default: 'system',
      index: true
    },
    eventType: {
      type: String,
      required: true,
      enum: [
        'message_sent',
        'message_received',
        'automation_triggered',
        'human_handoff',
        'order_generated',
        'customer_created'
      ]
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    }
  },
  { timestamps: true }
);

analyticsEventSchema.index({ businessId: 1, platform: 1, createdAt: 1 });

module.exports = mongoose.model('AnalyticsEvent', analyticsEventSchema);
