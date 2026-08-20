const BotFlow = require('../../models/botFlow.model');
const WhatsAppMessage = require('../../models/whatsappMessage.model');
const WhatsAppService = require('../whatsapp/whatsapp.service');
const ActionRegistry = require('./action.registry');
const logger = require('../../utils/logger');

class FlowEngine {
  /**
   * Process incoming customer message through database-driven Bot Engine
   */
  static async processIncomingMessage(context) {
    const { businessId, customer, conversation, message, textBody, interactiveSelection } = context;

    const inputClean = (textBody || '').trim().toLowerCase();

    // 1. Navigation Overrides: Reset state on "cancel", "back", "menu"
    if (['cancel', 'back', 'menu', 'start', 'hi', 'hello', 'help'].includes(inputClean)) {
      conversation.status = 'BOT';
      conversation.currentNodeId = 'WELCOME';
      conversation.state = {};
      await conversation.save();

      return await this.sendMainMenu(businessId, customer, conversation);
    }

    // 2. Handle interactive button / list selections
    if (interactiveSelection) {
      const selectionId =
        interactiveSelection.buttonReply?.id ||
        interactiveSelection.listReply?.id ||
        '';

      if (selectionId === 'MY_ORDERS') {
        return await ActionRegistry.executeAction('GET_CUSTOMER_ORDERS', context);
      }
      if (selectionId === 'TRACK_ORDER') {
        conversation.state = { expectsInput: 'ORDER_ID' };
        await conversation.save();
        return await ActionRegistry.executeAction('REQUEST_ORDER_ID', context);
      }
      if (selectionId === 'PRODUCTS') {
        return await ActionRegistry.executeAction('GET_PRODUCTS', context);
      }
      if (selectionId === 'SUPPORT') {
        return await ActionRegistry.executeAction('HANDOFF_TO_AGENT', context);
      }
      if (selectionId.startsWith('ORDER_')) {
        return await ActionRegistry.executeAction('GET_ORDER_BY_ID', {
          ...context,
          textBody: selectionId
        });
      }
      if (selectionId.startsWith('PROD_')) {
        return await this.handleProductSelection(businessId, customer, selectionId);
      }
    }

    // 3. Handle Expected State Input (e.g. Waiting for ORDER_ID)
    if (conversation.state && conversation.state.expectsInput === 'ORDER_ID') {
      const result = await ActionRegistry.executeAction('GET_ORDER_BY_ID', {
        ...context,
        textBody
      });
      if (result.success || result.unauthorized) {
        conversation.state = {};
        await conversation.save();
      }
      return;
    }

    // 4. Database-Driven Dynamic Bot Flow Lookup
    const activeFlows = await BotFlow.find({ businessId, active: true });
    let matchedFlow = null;

    for (const flow of activeFlows) {
      if (flow.trigger?.type === 'keyword' && Array.isArray(flow.trigger.values)) {
        if (flow.trigger.values.some((kw) => inputClean.includes(kw.toLowerCase()))) {
          matchedFlow = flow;
          break;
        }
      }
    }

    if (matchedFlow) {
      conversation.currentFlowId = matchedFlow._id;
      conversation.currentNodeId = matchedFlow.startNodeId;
      await conversation.save();
      return await this.executeFlowStep(matchedFlow, matchedFlow.startNodeId, context);
    }

    // 5. Fallback: If no custom flow matched, send Main Menu
    return await this.sendMainMenu(businessId, customer, conversation);
  }

  /**
   * Send Standard Interactive Main Menu
   */
  static async sendMainMenu(businessId, customer, conversation) {
    const welcomeBody = `Welcome to *ABC Store* 👋\n\nHow can we assist you today? Please choose an option below:`;

    const buttons = [
      { id: 'MY_ORDERS', title: 'My Orders' },
      { id: 'TRACK_ORDER', title: 'Track Order' },
      { id: 'PRODUCTS', title: 'Products' }
    ];

    const result = await WhatsAppService.sendInteractiveButtons(
      businessId,
      customer.phoneNumber,
      welcomeBody,
      buttons,
      '👋 Welcome!',
      'Select an option'
    );

    // Record outbound message
    await WhatsAppMessage.create({
      businessId,
      conversationId: conversation._id,
      customerId: customer._id,
      direction: 'OUTBOUND',
      whatsappMessageId: result.messageId,
      messageType: 'interactive',
      text: { body: welcomeBody },
      interactive: { type: 'button', buttons },
      status: 'SENT'
    });

    return result;
  }

  /**
   * Handle Single Product Selection details
   */
  static async handleProductSelection(businessId, customer, selectionId) {
    const productId = selectionId.replace('PROD_', '');
    const Product = require('../../models/product.model');
    const product = await Product.findOne({ businessId, productId });

    if (!product) {
      return await WhatsAppService.sendTextMessage(
        businessId,
        customer.phoneNumber,
        `Sorry, product information is unavailable.`
      );
    }

    const prodText = `🛍️ *${product.name}*\n\nPrice: *${product.currency} ${product.price}*\nCategory: ${product.category}\n\nDescription:\n${product.description}\n\nStock: ${product.stock > 0 ? 'In Stock' : 'Out of Stock'}`;

    return await WhatsAppService.sendInteractiveButtons(
      businessId,
      customer.phoneNumber,
      prodText,
      [
        { id: 'PRODUCTS', title: 'Back to Catalog' },
        { id: 'MAIN_MENU', title: 'Main Menu' }
      ]
    );
  }

  /**
   * Execute Custom Flow Node Step from BotFlow Model
   */
  static async executeFlowStep(flow, nodeId, context) {
    const { businessId, customer, conversation } = context;
    const node = (flow.nodes || []).find((n) => n.id === nodeId);

    if (!node) {
      return await this.sendMainMenu(businessId, customer, conversation);
    }

    if (node.type === 'message') {
      await WhatsAppService.sendTextMessage(businessId, customer.phoneNumber, node.content?.text || '');
    } else if (node.type === 'button_menu') {
      await WhatsAppService.sendInteractiveButtons(
        businessId,
        customer.phoneNumber,
        node.content?.text || '',
        (node.content?.options || []).map((o) => ({ id: o.id, title: o.text }))
      );
    } else if (node.type === 'action') {
      await ActionRegistry.executeAction(node.content?.action, context);
    }
  }
}

module.exports = FlowEngine;
