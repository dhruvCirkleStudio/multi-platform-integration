const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema(
  {
    businessId: {
      type: String,
      required: true,
      index: true
    },
    conversationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Conversation',
      required: true,
      index: true
    },
    channelAccountId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ChannelAccount',
      required: true
    },
    platform: {
      type: String,
      required: true,
      enum: ['whatsapp', 'instagram', 'facebook', 'telegram'],
      index: true
    },
    externalMessageId: {
      type: String,
      index: true
    },
    senderType: {
      type: String,
      enum: ['customer', 'agent', 'bot', 'system'],
      required: true,
      index: true
    },
    senderId: {
      type: mongoose.Schema.Types.ObjectId,
      refPath: 'senderModelRef'
    },
    senderModelRef: {
      type: String,
      enum: ['Customer', 'User']
    },
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Customer'
    },
    messageType: {
      type: String,
      enum: [
        'text',
        'image',
        'video',
        'audio',
        'document',
        'button',
        'quick_reply',
        'location',
        'interactive',
        'template',
        'system'
      ],
      default: 'text'
    },
    text: {
      type: String,
      default: ''
    },
    media: {
      url: { type: String },
      mimeType: { type: String },
      caption: { type: String },
      filename: { type: String }
    },
    payload: {
      type: mongoose.Schema.Types.Mixed,
      default: null
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    },
    status: {
      type: String,
      enum: ['sent', 'delivered', 'read', 'failed', 'received'],
      default: 'received'
    }
  },
  { timestamps: true }
);

messageSchema.index({ conversationId: 1, createdAt: 1 });
messageSchema.index({ businessId: 1, platform: 1 });

module.exports = mongoose.model('Message', messageSchema);
