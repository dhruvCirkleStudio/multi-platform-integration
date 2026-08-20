const mongoose = require('mongoose');

const triggerSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      required: true,
      enum: [
        'keyword',
        'exact_message',
        'contains_text',
        'button_click',
        'quick_reply_click',
        'conversation_started',
        'customer_created',
        'order_created',
        'order_status_changed'
      ]
    },
    value: {
      type: String,
      default: ''
    },
    config: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    }
  },
  { _id: false }
);

const actionSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      required: true,
      enum: [
        'send_message',
        'send_image',
        'send_product',
        'show_options',
        'show_quick_replies',
        'ask_question',
        'get_customer_info',
        'get_order',
        'get_order_status',
        'get_products',
        'assign_agent',
        'create_customer',
        'create_order',
        'update_customer',
        'start_flow',
        'stop_flow',
        'transfer_to_human'
      ]
    },
    message: { type: String, default: '' },
    options: [
      {
        title: { type: String },
        payload: { type: String },
        actionType: { type: String }
      }
    ],
    config: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    }
  },
  { _id: false }
);

const automationSchema = new mongoose.Schema(
  {
    businessId: {
      type: String,
      required: true,
      index: true
    },
    name: {
      type: String,
      required: [true, 'Automation name is required'],
      trim: true
    },
    description: {
      type: String,
      trim: true
    },
    status: {
      type: String,
      enum: ['active', 'inactive', 'draft'],
      default: 'active'
    },
    channels: [
      {
        type: String,
        enum: ['whatsapp', 'instagram', 'facebook', 'telegram']
      }
    ],
    trigger: triggerSchema,
    actions: [actionSchema],
    nodes: [
      {
        id: { type: String, required: true },
        type: { type: String, required: true },
        label: { type: String },
        data: { type: mongoose.Schema.Types.Mixed, default: {} },
        position: {
          x: { type: Number, default: 0 },
          y: { type: Number, default: 0 }
        }
      }
    ],
    edges: [
      {
        id: { type: String, required: true },
        source: { type: String, required: true },
        target: { type: String, required: true },
        label: { type: String }
      }
    ],
    executionCount: {
      type: Number,
      default: 0
    }
  },
  { timestamps: true }
);

automationSchema.index({ businessId: 1, status: 1 });

module.exports = mongoose.model('Automation', automationSchema);
