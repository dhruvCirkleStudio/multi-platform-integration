const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    businessId: {
      type: String,
      required: true,
      index: true
    },
    sku: {
      type: String,
      trim: true
    },
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true
    },
    description: {
      type: String,
      default: ''
    },
    price: {
      type: Number,
      required: true,
      min: 0
    },
    currency: {
      type: String,
      default: 'USD'
    },
    images: [
      {
        type: String
      }
    ],
    stock: {
      type: Number,
      default: 100
    },
    category: {
      type: String,
      default: 'General'
    },
    status: {
      type: String,
      enum: ['active', 'inactive', 'out_of_stock'],
      default: 'active'
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Product', productSchema);
