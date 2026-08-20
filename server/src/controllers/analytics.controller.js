const AnalyticsService = require('../services/analytics/analytics.service');
const { successResponse } = require('../utils/apiResponse');

class AnalyticsController {
  static async getDashboardMetrics(req, res, next) {
    try {
      const { platform } = req.query;
      const metrics = await AnalyticsService.getDashboardMetrics(req.businessId, platform);
      return successResponse(res, metrics, 'Analytics metrics retrieved successfully');
    } catch (err) {
      next(err);
    }
  }
}

module.exports = AnalyticsController;
