const Order = require('../../models/order.model');
const Product = require('../../models/product.model');
const WhatsAppCustomer = require('../../models/whatsappCustomer.model');
const WhatsAppService = require('../whatsapp/whatsapp.service');
const logger = require('../../utils/logger');

class ActionRegistry {
  static async executeAction(actionName, context) {
    const { businessId, customer, conversation, textBody, state } = context;

    switch (actionName) {
      case 'GET_CUSTOMER_ORDERS':
        return await this.getCustomerOrders(businessId, customer, conversation);

      case 'REQUEST_ORDER_ID':
        return await this.requestOrderId(businessId, customer, conversation);

      case 'GET_ORDER_BY_ID':
        return await this.getOrderById(businessId, customer, conversation, textBody);

      case 'GET_PRODUCTS':
        return await this.getProducts(businessId, customer, conversation);

      case 'HANDOFF_TO_AGENT':
        return await this.handoffToAgent(businessId, customer, conversation);

      default:
        logger.warn(`Unknown action name: ${actionName}`);
        return { success: false, message: 'Action not found' };
    }
  }

  /**
   * Action: GET_CUSTOMER_ORDERS
   */
  static async getCustomerOrders(businessId, customer, conversation) {
    const orders = await Order.find({ businessId, customerPhone: customer.phoneNumber })
      .sort({ createdAt: -1 })
      .limit(5);

    if (!orders || orders.length === 0) {
      const responseText = "You don't have any recent orders linked to this WhatsApp phone number.";
      await WhatsAppService.sendTextMessage(businessId, customer.phoneNumber, responseText);
      return { success: true, textSent: responseText };
    }

    if (orders.length === 1) {
      const ord = orders[0];
      const detailsText = `📦 *Order #${ord.orderId}*\nStatus: ${ord.orderStatus}\nTotal: ${ord.currency} ${ord.totalAmount}\nItems: ${ord.items.map((i) => `${i.name} (x${i.quantity})`).join(', ')}\nCarrier: ${ord.carrier || 'N/A'}\nTracking: ${ord.trackingNumber || 'N/A'}`;
      await WhatsAppService.sendTextMessage(businessId, customer.phoneNumber, detailsText);
      return { success: true, textSent: detailsText };
    }

    // Send interactive list of recent orders
    const rows = orders.map((ord) => ({
      id: `ORDER_${ord.orderId}`,
      title: `Order #${ord.orderId}`,
      description: `Status: ${ord.orderStatus} | ${ord.currency} ${ord.totalAmount}`
    }));

    const bodyText = `Here are your recent orders. Select an order to view details:`;
    await WhatsAppService.sendInteractiveList(
      businessId,
      customer.phoneNumber,
      bodyText,
      'View Order',
      [{ title: 'Recent Orders', rows }],
      '📦 Your Orders'
    );
    return { success: true };
  }

  /**
   * Action: REQUEST_ORDER_ID
   */
  static async requestOrderId(businessId, customer, conversation) {
    const promptText = `Please reply with your Order ID (e.g. ORD-10025):`;
    await WhatsAppService.sendTextMessage(businessId, customer.phoneNumber, promptText);
    return {
      success: true,
      nextState: { expectsInput: 'ORDER_ID' }
    };
  }

  /**
   * Action: GET_ORDER_BY_ID
   * SECURITY RULE: Verifies order ownership (must belong to customer's phone number!)
   */
  static async getOrderById(businessId, customer, conversation, orderIdInput) {
    const cleanOrderId = orderIdInput.trim().toUpperCase().replace(/^ORDER_/, '');

    const order = await Order.findOne({ businessId, orderId: cleanOrderId });

    if (!order) {
      const notFoundText = `❌ Order *${cleanOrderId}* was not found. Please verify the order ID and try again, or type *menu* to return.`;
      await WhatsAppService.sendTextMessage(businessId, customer.phoneNumber, notFoundText);
      return { success: false, retryInput: true };
    }

    // SECURITY CHECK: Verify that the order belongs to this customer's phone number
    if (order.customerPhone !== customer.phoneNumber) {
      logger.warn(`Security check failed: WhatsApp user ${customer.phoneNumber} attempted to view order ${cleanOrderId} owned by ${order.customerPhone}`);
      const unauthorizedText = `⚠️ Security Error: Order *${cleanOrderId}* is not associated with this phone number.`;
      await WhatsAppService.sendTextMessage(businessId, customer.phoneNumber, unauthorizedText);
      return { success: false, unauthorized: true };
    }

    const orderText = `📦 *Order Details for #${order.orderId}*\n\nStatus: *${order.orderStatus}*\nPayment: ${order.paymentStatus}\nTotal: ${order.currency} ${order.totalAmount}\n\nItems:\n${order.items.map((i) => `• ${i.name} x${i.quantity} (${order.currency} ${i.price})`).join('\n')}\n\nShipping Info:\nCarrier: ${order.carrier || 'Standard'}\nTracking: ${order.trackingNumber || 'Pending'}\nEst. Delivery: ${order.estimatedDelivery ? new Date(order.estimatedDelivery).toLocaleDateString() : 'Processing'}`;

    await WhatsAppService.sendInteractiveButtons(
      businessId,
      customer.phoneNumber,
      orderText,
      [
        { id: 'MAIN_MENU', title: 'Main Menu' },
        { id: 'SUPPORT', title: 'Contact Support' }
      ]
    );
    return { success: true };
  }

  /**
   * Action: GET_PRODUCTS
   */
  static async getProducts(businessId, customer, conversation) {
    const products = await Product.find({ businessId, active: true }).limit(10);

    if (!products || products.length === 0) {
      const emptyText = 'Currently, there are no active products available in our store catalog.';
      await WhatsAppService.sendTextMessage(businessId, customer.phoneNumber, emptyText);
      return { success: true };
    }

    const rows = products.map((p) => ({
      id: `PROD_${p.productId}`,
      title: p.name.slice(0, 24),
      description: `${p.currency} ${p.price} | ${p.description.slice(0, 50)}`
    }));

    const bodyText = `Explore our featured products. Select any item below for full details:`;
    await WhatsAppService.sendInteractiveList(
      businessId,
      customer.phoneNumber,
      bodyText,
      'View Products',
      [{ title: 'Store Catalog', rows }],
      '🛍️ Product Catalog'
    );
    return { success: true };
  }

  /**
   * Action: HANDOFF_TO_AGENT
   */
  static async handoffToAgent(businessId, customer, conversation) {
    conversation.status = 'HUMAN';
    conversation.currentNodeId = null;
    await conversation.save();

    const handoffText = `🤝 You've been connected with our support team. A human agent will respond shortly!\n\n(Type *menu* at any time to return to automated assistant)`;
    await WhatsAppService.sendTextMessage(businessId, customer.phoneNumber, handoffText);

    return { success: true, statusChanged: 'HUMAN' };
  }
}

module.exports = ActionRegistry;
