const Automation = require('../models/automation.model');
const { successResponse, errorResponse } = require('../utils/apiResponse');

class AutomationController {
  static async getAutomations(req, res, next) {
    try {
      const automations = await Automation.find({ businessId: req.businessId }).sort({ createdAt: -1 });
      return successResponse(res, automations, 'Automations retrieved successfully');
    } catch (err) {
      next(err);
    }
  }

  static async getAutomationById(req, res, next) {
    try {
      const automation = await Automation.findOne({ _id: req.params.id, businessId: req.businessId });
      if (!automation) {
        return errorResponse(res, 'Automation workflow not found', 404);
      }
      return successResponse(res, automation, 'Automation retrieved successfully');
    } catch (err) {
      next(err);
    }
  }

  static async createAutomation(req, res, next) {
    try {
      const automation = await Automation.create({
        businessId: req.businessId,
        ...req.body
      });
      return successResponse(res, automation, 'Automation created successfully', 201);
    } catch (err) {
      next(err);
    }
  }

  static async updateAutomation(req, res, next) {
    try {
      const automation = await Automation.findOneAndUpdate(
        { _id: req.params.id, businessId: req.businessId },
        req.body,
        { new: true }
      );
      if (!automation) {
        return errorResponse(res, 'Automation workflow not found', 404);
      }
      return successResponse(res, automation, 'Automation updated successfully');
    } catch (err) {
      next(err);
    }
  }

  static async deleteAutomation(req, res, next) {
    try {
      await Automation.findOneAndDelete({ _id: req.params.id, businessId: req.businessId });
      return successResponse(res, null, 'Automation deleted successfully');
    } catch (err) {
      next(err);
    }
  }
}

module.exports = AutomationController;
