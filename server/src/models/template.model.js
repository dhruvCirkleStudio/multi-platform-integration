const mongoose = require('mongoose');

const templateSchema = new mongoose.Schema(
  {
    businessId: {
      type: String,
      required: true,
      index: true
    },
    name: {
      type: String,
      required: [true, 'Template name is required'],
      trim: true
    },
    category: {
      type: String,
      enum: ['UTILITY', 'MARKETING', 'AUTHENTICATION', 'SERVICE'],
      default: 'UTILITY'
    },
    language: {
      type: String,
      default: 'en'
    },
    body: {
      type: String,
      required: true
    },
    header: {
      type: String,
      default: ''
    },
    footer: {
      type: String,
      default: ''
    },
    buttons: [
      {
        type: { type: String, enum: ['QUICK_REPLY', 'URL', 'PHONE_NUMBER'] },
        text: { type: String },
        url: { type: String },
        phoneNumber: { type: String },
        payload: { type: String }
      }
    ],
    variables: [
      {
        type: String
      }
    ],
    channelSupport: {
      whatsapp: {
        supported: { type: Boolean, default: true },
        metaTemplateId: { type: String },
        status: { type: String, enum: ['APPROVED', 'PENDING', 'REJECTED'], default: 'APPROVED' }
      },
      instagram: {
        supported: { type: Boolean, default: true },
        status: { type: String, enum: ['APPROVED', 'PENDING', 'REJECTED'], default: 'APPROVED' }
      }
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Template', templateSchema);
