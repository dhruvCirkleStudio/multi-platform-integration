const AuditLog = require('../models/auditLog.model');
const { successResponse } = require('../utils/apiResponse');

exports.getAuditLogs = async (req, res, next) => {
  try {
    const { limit = 50, page = 1 } = req.query;
    const logs = await AuditLog.find({ businessId: req.businessId })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit, 10));

    const total = await AuditLog.countDocuments({ businessId: req.businessId });

    return successResponse(res, {
      logs,
      pagination: {
        total,
        page: parseInt(page, 10),
        limit: parseInt(limit, 10)
      }
    });
  } catch (error) {
    next(error);
  }
};
