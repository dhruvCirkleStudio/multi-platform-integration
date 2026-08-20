const OrderService = require('../src/services/order/order.service');
const Order = require('../src/models/order.model');

describe('OrderService - Multi-Platform Commerce', () => {
  it('should find order by order number', async () => {
    const mockOrder = {
      _id: 'ord_123',
      orderNumber: 'ORD-10025',
      total: 209.99,
      fulfillmentStatus: 'shipped'
    };

    jest.spyOn(Order, 'findOne').mockReturnValue({
      populate: jest.fn().mockResolvedValue(mockOrder)
    });

    const result = await OrderService.getOrderByNumber('ORD-10025', 'default_business');
    expect(result).not.toBeNull();
    expect(result.orderNumber).toBe('ORD-10025');

    Order.findOne.mockRestore();
  });
});
