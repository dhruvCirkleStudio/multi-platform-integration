const Automation = require('../../models/automation.model');
const ConversationService = require('../conversation/conversation.service');
const OrderService = require('../order/order.service');
const ProductService = require('../product/product.service');
const CustomerService = require('../customer/customer.service');
const AdapterFactory = require('../../adapters/adapter.factory');
const logger = require('../../utils/logger');

class AutomationEngine {
  /**
   * Process incoming customer message through active multi-platform flow rules
   */
  static async handleIncomingMessage(businessId, conversation, message, channelAccount) {
    // Check if automation is enabled on conversation
    if (!conversation.automationEnabled) {
      logger.info(`Automation disabled for conversation ${conversation._id}`);
      return false;
    }

    const incomingText = (message.text || '').trim().toLowerCase();
    const payload = message.payload;
    const platform = conversation.platform;

    // Fetch active automations for this business supporting this platform channel
    const automations = await Automation.find({
      businessId,
      status: 'active',
      $or: [{ channels: platform }, { channels: { $size: 0 } }]
    });

    if (!automations || automations.length === 0) {
      return false;
    }

    let matchedAutomation = null;

    for (const auto of automations) {
      const trigger = auto.trigger;
      if (!trigger) continue;

      if (trigger.type === 'keyword' || trigger.type === 'contains_text') {
        const keyword = (trigger.value || '').trim().toLowerCase();
        if (keyword && incomingText.includes(keyword)) {
          matchedAutomation = auto;
          break;
        }
      } else if (trigger.type === 'exact_message') {
        const exact = (trigger.value || '').trim().toLowerCase();
        if (exact && incomingText === exact) {
          matchedAutomation = auto;
          break;
        }
      } else if (trigger.type === 'button_click' || trigger.type === 'quick_reply_click') {
        const triggerPayload = (trigger.value || '').trim().toLowerCase();
        if (payload && payload.trim().toLowerCase() === triggerPayload) {
          matchedAutomation = auto;
          break;
        }
      } else if (trigger.type === 'conversation_started') {
        if (incomingText === 'hi' || incomingText === 'hello' || incomingText === 'start') {
          matchedAutomation = auto;
          break;
        }
      }
    }

    // Check fallback regex for order status query (e.g., ORD-10025) if no direct keyword match
    if (!matchedAutomation) {
      const orderMatch = incomingText.match(/\b(ord-\d+)\b/i);
      if (orderMatch) {
        return await AutomationEngine.executeOrderLookupAction(
          businessId,
          conversation,
          orderMatch[1].toUpperCase()
        );
      }
      return false;
    }

    logger.info(
      `[AutomationEngine] Matched automation '${matchedAutomation.name}' for conversation ${conversation._id}`
    );

    // Execute Actions defined in automation
    await AutomationEngine.executeAutomationActions(
      businessId,
      matchedAutomation,
      conversation,
      channelAccount,
      message
    );

    // Increment execution count
    matchedAutomation.executionCount = (matchedAutomation.executionCount || 0) + 1;
    await matchedAutomation.save();

    return true;
  }

  /**
   * Execute automation actions with platform capability validation
   */
  static async executeAutomationActions(businessId, automation, conversation, channelAccount, message) {
    const platformCapabilities = AdapterFactory.getCapabilities(conversation.platform);

    for (const action of automation.actions) {
      switch (action.type) {
        case 'send_message':
          if (action.message) {
            await ConversationService.sendMessage(businessId, conversation._id, {
              senderType: 'bot',
              messageType: 'text',
              text: action.message
            });
          }
          break;

        case 'show_options':
        case 'show_quick_replies':
          if (platformCapabilities.quickReplies) {
            const quickReplies = action.options.map((opt) => ({
              title: opt.title,
              payload: opt.payload || opt.title
            }));
            await ConversationService.sendMessage(businessId, conversation._id, {
              senderType: 'bot',
              messageType: 'quick_reply',
              text: action.message || 'Please choose an option:',
              options: { quickReplies }
            });
          } else if (platformCapabilities.buttons) {
            const buttons = action.options.slice(0, 3).map((opt) => ({
              title: opt.title,
              payload: opt.payload || opt.title
            }));
            await ConversationService.sendMessage(businessId, conversation._id, {
              senderType: 'bot',
              messageType: 'button',
              text: action.message || 'Please choose an option:',
              options: { buttons }
            });
          } else {
            // Fallback for channels without interactive buttons/quick-replies
            let textMessage = (action.message || 'Please select:') + '\n\n';
            action.options.forEach((opt, idx) => {
              textMessage += `${idx + 1}. ${opt.title}\n`;
            });
            await ConversationService.sendMessage(businessId, conversation._id, {
              senderType: 'bot',
              messageType: 'text',
              text: textMessage
            });
          }
          break;

        case 'get_order_status':
          await ConversationService.sendMessage(businessId, conversation._id, {
            senderType: 'bot',
            messageType: 'text',
            text: 'Please enter your order number (e.g. ORD-10025):'
          });
          break;

        case 'get_products':
          const products = await ProductService.getProducts(businessId, { status: 'active' });
          let productListText = '🛒 *Our Featured Products:*\n\n';
          products.slice(0, 5).forEach((p, i) => {
            productListText += `${i + 1}. *${p.name}* - $${p.price}\n${p.description || ''}\n\n`;
          });
          await ConversationService.sendMessage(businessId, conversation._id, {
            senderType: 'bot',
            messageType: 'text',
            text: productListText
          });
          break;

        case 'transfer_to_human':
          await ConversationService.transferToHuman(conversation._id, businessId);
          await ConversationService.sendMessage(businessId, conversation._id, {
            senderType: 'bot',
            messageType: 'text',
            text: 'I am connecting you to a human customer support agent. Please hold on.'
          });
          break;

        default:
          logger.warn(`Unsupported action type in automation: ${action.type}`);
      }
    }
  }

  /**
   * Helper to perform e-commerce order lookup via core OrderService
   */
  static async executeOrderLookupAction(businessId, conversation, orderNumber) {
    const order = await OrderService.getOrderByNumber(orderNumber, businessId);

    if (!order) {
      await ConversationService.sendMessage(businessId, conversation._id, {
        senderType: 'bot',
        messageType: 'text',
        text: `Sorry, we could not find any order with number *${orderNumber}*. Please check the order number and try again.`
      });
      return true;
    }

    const itemsSummary = order.items.map((i) => `${i.quantity}x ${i.name}`).join(', ');
    const deliveryDateStr = order.expectedDelivery
      ? new Date(order.expectedDelivery).toLocaleDateString()
      : '20 Aug 2026';

    const replyText =
      `📦 *Order Status Details*\n\n` +
      `*Order Number:* ${order.orderNumber}\n` +
      `*Items:* ${itemsSummary}\n` +
      `*Status:* ${order.fulfillmentStatus.toUpperCase()}\n` +
      `*Total:* $${order.total} ${order.currency}\n` +
      `*Expected Delivery:* ${deliveryDateStr}\n\n` +
      `Reply "hi" to return to the main menu.`;

    await ConversationService.sendMessage(businessId, conversation._id, {
      senderType: 'bot',
      messageType: 'text',
      text: replyText
    });

    return true;
  }
}

module.exports = AutomationEngine;
