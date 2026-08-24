const CustomerService = require('../services/customer/customer.service');
const { successResponse, errorResponse } = require('../utils/apiResponse');

class CustomerController {
  static async getCustomers(req, res, next) {
    try {
      const customers = await CustomerService.getCustomers(req.businessId, req.query);
      return successResponse(res, customers, 'Customers retrieved successfully');
    } catch (err) {
      next(err);
    }
  }

  static async getCustomerById(req, res, next) {
    try {
      const customer = await CustomerService.getCustomerById(req.params.id, req.businessId);
      if (!customer) {
        return errorResponse(res, 'Customer not found', 404);
      }
      return successResponse(res, customer, 'Customer retrieved successfully');
    } catch (err) {
      next(err);
    }
  }

  static async getCustomerTimeline(req, res, next) {
    try {
      const timelineData = await CustomerService.getCustomerTimeline(req.params.id, req.businessId);
      if (!timelineData) {
        return errorResponse(res, 'Customer timeline not found', 404);
      }
      return successResponse(res, timelineData, 'Customer timeline retrieved successfully');
    } catch (err) {
      next(err);
    }
  }
}

module.exports = CustomerController;
