const Order = require('../../models/order.model');
const Customer = require('../../models/customer.model');

class OrderService {
  static async getOrders(businessId, query = {}) {
    const { status, search } = query;
    let filter = { businessId };

    if (status) {
      filter.fulfillmentStatus = status;
    }
    if (search) {
      filter.orderNumber = { $regex: search, $options: 'i' };
    }

    return await Order.find(filter)
      .populate('customerId', 'name phone email avatar identities')
      .sort({ createdAt: -1 });
  }

  static async getOrderById(orderId, businessId) {
    return await Order.findOne({ _id: orderId, businessId }).populate(
      'customerId',
      'name phone email avatar identities'
    );
  }

  static async getOrderByNumber(orderNumber, businessId) {
    return await Order.findOne({
      businessId,
      orderNumber: { $regex: new RegExp(`^${orderNumber}$`, 'i') }
    }).populate('customerId', 'name phone email avatar identities');
  }

  static async getCustomerOrders(customerId, businessId) {
    return await Order.find({ customerId, businessId }).sort({ createdAt: -1 });
  }

  static async createOrder(businessId, orderData) {
    const { orderNumber, customerId, items, subtotal, shipping, total, currency, shippingAddress } =
      orderData;

    const newOrder = await Order.create({
      businessId,
      orderNumber: orderNumber || `ORD-${Math.floor(10000 + Math.random() * 90000)}`,
      customerId,
      items,
      subtotal: subtotal || total,
      shipping: shipping || 0,
      total,
      currency: currency || 'USD',
      paymentStatus: 'paid',
      fulfillmentStatus: 'processing',
      shippingAddress: shippingAddress || {}
    });

    return newOrder;
  }

  static async updateOrderStatus(orderId, businessId, status) {
    return await Order.findOneAndUpdate(
      { _id: orderId, businessId },
      { fulfillmentStatus: status },
      { new: true }
    );
  }
}

module.exports = OrderService;
