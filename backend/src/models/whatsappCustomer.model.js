const mongoose = require('mongoose');

const whatsappCustomerSchema = new mongoose.Schema(
  {
    businessId: {
      type: String,
      required: true,
      default: 'default_business',
      index: true
    },
    phoneNumber: {
      type: String,
      required: true,
      trim: true
    },
    whatsappUserId: {
      type: String,
      default: ''
    },
    name: {
      type: String,
      default: 'WhatsApp User'
    },
    email: {
      type: String,
      default: ''
    },
    tags: [
      {
        type: String
      }
    ],
    notes: {
      type: String,
      default: ''
    },
    metadata: {
      type: Map,
      of: mongoose.Schema.Types.Mixed,
      default: {}
    },
    firstContactAt: {
      type: Date,
      default: Date.now
    },
    lastContactAt: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true
  }
);

// Ensure phone number uniqueness per business
whatsappCustomerSchema.index({ businessId: 1, phoneNumber: 1 }, { unique: true });

module.exports = mongoose.model('WhatsAppCustomer', whatsappCustomerSchema);
