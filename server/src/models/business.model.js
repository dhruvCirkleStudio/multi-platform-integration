const mongoose = require('mongoose');

const businessSchema = new mongoose.Schema(
  {
    businessId: {
      type: String,
      required: true,
      unique: true,
      index: true
    },
    name: {
      type: String,
      required: [true, 'Business name is required'],
      trim: true
    },
    email: {
      type: String,
      required: [true, 'Business email is required'],
      trim: true,
      lowercase: true
    },
    plan: {
      type: String,
      enum: ['STARTER', 'PRO', 'ENTERPRISE'],
      default: 'PRO'
    },
    settings: {
      timezone: { type: String, default: 'UTC' },
      currency: { type: String, default: 'USD' },
      autoHandoffKeyword: { type: String, default: 'human' }
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Business', businessSchema);
