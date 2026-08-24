const mongoose = require('mongoose');

/**
 * Node Structure in BotFlow:
 * {
 *   id: "WELCOME",
 *   type: "message" | "button_menu" | "list_menu" | "question" | "action" | "condition" | "handoff" | "end",
 *   title: "Welcome Node",
 *   content: {
 *     text: "Welcome to ABC Store 👋",
 *     options: [
 *       { id: "MY_ORDERS", text: "My Orders", targetNodeId: "MY_ORDERS_NODE" },
 *       { id: "TRACK_ORDER", text: "Track Order", targetNodeId: "REQUEST_ORDER_ID_NODE" },
 *       { id: "PRODUCTS", text: "Products", targetNodeId: "PRODUCTS_NODE" },
 *       { id: "SUPPORT", text: "Support", targetNodeId: "HANDOFF_NODE" }
 *     ],
 *     action: "GET_CUSTOMER_ORDERS" | "REQUEST_ORDER_ID" | "GET_PRODUCTS" | "HANDOFF_TO_AGENT",
 *     expectsInput: "ORDER_ID",
 *     nextDefaultNodeId: "NODE_ID"
 *   }
 * }
 */

const botFlowSchema = new mongoose.Schema(
  {
    businessId: {
      type: String,
      required: true,
      default: 'default_business',
      index: true
    },
    name: {
      type: String,
      required: [true, 'Flow name is required'],
      trim: true
    },
    description: {
      type: String,
      default: ''
    },
    trigger: {
      type: {
        type: String,
        enum: ['keyword', 'default', 'event'],
        default: 'keyword'
      },
      values: [
        {
          type: String,
          lowercase: true,
          trim: true
        }
      ]
    },
    startNodeId: {
      type: String,
      default: 'WELCOME'
    },
    nodes: {
      type: Array,
      default: []
    },
    isDefault: {
      type: Boolean,
      default: false
    },
    active: {
      type: Boolean,
      default: true,
      index: true
    },
    version: {
      type: Number,
      default: 1
    }
  },
  {
    timestamps: true
  }
);

botFlowSchema.index({ businessId: 1, active: 1 });

module.exports = mongoose.model('BotFlow', botFlowSchema);
