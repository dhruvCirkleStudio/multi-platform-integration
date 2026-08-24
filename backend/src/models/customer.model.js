const mongoose = require('mongoose');

const customerIdentitySchema = new mongoose.Schema(
  {
    platform: {
      type: String,
      required: true,
      enum: ['whatsapp', 'instagram', 'facebook', 'telegram']
    },
    externalUserId: {
      type: String,
      required: true
    },
    username: {
      type: String,
      trim: true
    },
    displayName: {
      type: String,
      trim: true
    },
    phoneNumber: {
      type: String,
      trim: true
    },
    profilePic: {
      type: String
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    }
  },
  { _id: true, timestamps: true }
);

const customerSchema = new mongoose.Schema(
  {
    businessId: {
      type: String,
      required: true,
      index: true
    },
    name: {
      type: String,
      required: true,
      trim: true
    },
    email: {
      type: String,
      trim: true,
      lowercase: true
    },
    phone: {
      type: String,
      trim: true
    },
    avatar: {
      type: String
    },
    tags: [
      {
        type: String,
        trim: true
      }
    ],
    identities: [customerIdentitySchema],
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    }
  },
  { timestamps: true }
);

customerSchema.index({ businessId: 1, 'identities.platform': 1, 'identities.externalUserId': 1 });

module.exports = mongoose.model('Customer', customerSchema);
