const OrderService = require('../services/order/order.service');
const { successResponse, errorResponse } = require('../utils/apiResponse');

class OrderController {
  static async getOrders(req, res, next) {
    try {
      const orders = await OrderService.getOrders(req.businessId, req.query);
      return successResponse(res, orders, 'Orders retrieved successfully');
    } catch (err) {
      next(err);
    }
  }

  static async getOrderById(req, res, next) {
    try {
      const order = await OrderService.getOrderById(req.params.id, req.businessId);
      if (!order) {
        return errorResponse(res, 'Order not found', 404);
      }
      return successResponse(res, order, 'Order retrieved successfully');
    } catch (err) {
      next(err);
    }
  }

  static async createOrder(req, res, next) {
    try {
      const order = await OrderService.createOrder(req.businessId, req.body);
      return successResponse(res, order, 'Order created successfully', 201);
    } catch (err) {
      next(err);
    }
  }

  static async updateOrderStatus(req, res, next) {
    try {
      const order = await OrderService.updateOrderStatus(req.params.id, req.businessId, req.body.status);
      if (!order) {
        return errorResponse(res, 'Order not found', 404);
      }
      return successResponse(res, order, 'Order status updated successfully');
    } catch (err) {
      next(err);
    }
  }
}

module.exports = OrderController;
