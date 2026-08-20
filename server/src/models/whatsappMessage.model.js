const mongoose = require('mongoose');

const whatsappMessageSchema = new mongoose.Schema(
  {
    businessId: {
      type: String,
      required: true,
      default: 'default_business',
      index: true
    },
    conversationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Conversation',
      required: true,
      index: true
    },
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'WhatsAppCustomer',
      required: true,
      index: true
    },
    direction: {
      type: String,
      enum: ['INBOUND', 'OUTBOUND'],
      required: true
    },
    whatsappMessageId: {
      type: String,
      unique: true,
      sparse: true,
      index: true
    },
    messageType: {
      type: String,
      enum: ['text', 'image', 'document', 'audio', 'video', 'interactive', 'template', 'button_reply', 'list_reply', 'location', 'system'],
      default: 'text'
    },
    text: {
      body: { type: String, default: '' }
    },
    media: {
      url: String,
      mimeType: String,
      caption: String,
      id: String
    },
    interactive: {
      type: { type: String }, // button_reply, list_reply
      buttonReply: { id: String, title: String },
      listReply: { id: String, title: String, description: String }
    },
    template: {
      name: String,
      language: String,
      components: mongoose.Schema.Types.Mixed
    },
    status: {
      type: String,
      enum: ['RECEIVED', 'SENT', 'DELIVERED', 'READ', 'FAILED'],
      default: 'SENT',
      index: true
    },
    error: {
      code: String,
      message: String,
      details: mongoose.Schema.Types.Mixed
    },
    rawPayload: {
      type: mongoose.Schema.Types.Mixed,
      select: false
    }
  },
  {
    timestamps: true
  }
);

whatsappMessageSchema.index({ conversationId: 1, createdAt: 1 });

module.exports = mongoose.model('WhatsAppMessage', whatsappMessageSchema);
