const mongoose = require('mongoose');

const conversationSchema = new mongoose.Schema(
  {
    businessId: {
      type: String,
      required: true,
      index: true
    },
    channelAccountId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ChannelAccount',
      required: true,
      index: true
    },
    platform: {
      type: String,
      required: true,
      enum: ['whatsapp', 'instagram', 'facebook', 'telegram'],
      index: true
    },
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Customer',
      required: true,
      index: true
    },
    externalConversationId: {
      type: String,
      required: true,
      index: true
    },
    status: {
      type: String,
      enum: ['open', 'pending', 'closed'],
      default: 'open',
      index: true
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    automationEnabled: {
      type: Boolean,
      default: true
    },
    lastMessageText: {
      type: String,
      default: ''
    },
    lastMessageAt: {
      type: Date,
      default: Date.now,
      index: true
    },
    unreadCount: {
      type: Number,
      default: 0
    },
    tags: [
      {
        type: String,
        trim: true
      }
    ],
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    }
  },
  { timestamps: true }
);

conversationSchema.index({ businessId: 1, platform: 1, status: 1 });
conversationSchema.index({ businessId: 1, customerId: 1 });

module.exports = mongoose.model('Conversation', conversationSchema);
