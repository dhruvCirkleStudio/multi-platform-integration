const BotFlow = require('../models/botFlow.model');
const AuditLog = require('../models/auditLog.model');
const { successResponse, errorResponse } = require('../utils/apiResponse');

exports.getFlows = async (req, res, next) => {
  try {
    const flows = await BotFlow.find({ businessId: req.businessId }).sort({ createdAt: -1 });
    return successResponse(res, { flows });
  } catch (error) {
    next(error);
  }
};

exports.getFlowById = async (req, res, next) => {
  try {
    const flow = await BotFlow.findOne({ _id: req.params.id, businessId: req.businessId });
    if (!flow) {
      return errorResponse(res, 'Flow not found', 404, 'NOT_FOUND');
    }
    return successResponse(res, { flow });
  } catch (error) {
    next(error);
  }
};

exports.createFlow = async (req, res, next) => {
  try {
    const { name, description, trigger, startNodeId, nodes, active } = req.body;

    const flow = await BotFlow.create({
      businessId: req.businessId,
      name,
      description,
      trigger: trigger || { type: 'keyword', values: [] },
      startNodeId: startNodeId || 'WELCOME',
      nodes: nodes || [],
      active: active !== undefined ? active : true
    });

    await AuditLog.create({
      businessId: req.businessId,
      userId: req.user._id,
      userName: req.user.name,
      userRole: req.user.role,
      action: 'FLOW_CREATED',
      resource: 'BotFlow',
      resourceId: flow._id.toString()
    });

    return successResponse(res, { flow }, 201);
  } catch (error) {
    next(error);
  }
};

exports.updateFlow = async (req, res, next) => {
  try {
    const { name, description, trigger, startNodeId, nodes, active } = req.body;

    const flow = await BotFlow.findOne({ _id: req.params.id, businessId: req.businessId });
    if (!flow) {
      return errorResponse(res, 'Flow not found', 404, 'NOT_FOUND');
    }

    if (name) flow.name = name;
    if (description !== undefined) flow.description = description;
    if (trigger) flow.trigger = trigger;
    if (startNodeId) flow.startNodeId = startNodeId;
    if (nodes) flow.nodes = nodes;
    if (active !== undefined) flow.active = active;
    flow.version = (flow.version || 1) + 1;

    await flow.save();

    await AuditLog.create({
      businessId: req.businessId,
      userId: req.user._id,
      userName: req.user.name,
      userRole: req.user.role,
      action: 'FLOW_UPDATED',
      resource: 'BotFlow',
      resourceId: flow._id.toString()
    });

    return successResponse(res, { flow });
  } catch (error) {
    next(error);
  }
};

exports.deleteFlow = async (req, res, next) => {
  try {
    const flow = await BotFlow.findOneAndDelete({ _id: req.params.id, businessId: req.businessId });
    if (!flow) {
      return errorResponse(res, 'Flow not found', 404, 'NOT_FOUND');
    }
    return successResponse(res, { message: 'Flow deleted successfully' });
  } catch (error) {
    next(error);
  }
};

exports.activateFlow = async (req, res, next) => {
  try {
    const flow = await BotFlow.findOneAndUpdate(
      { _id: req.params.id, businessId: req.businessId },
      { active: true },
      { new: true }
    );
    return successResponse(res, { flow });
  } catch (error) {
    next(error);
  }
};

exports.deactivateFlow = async (req, res, next) => {
  try {
    const flow = await BotFlow.findOneAndUpdate(
      { _id: req.params.id, businessId: req.businessId },
      { active: false },
      { new: true }
    );
    return successResponse(res, { flow });
  } catch (error) {
    next(error);
  }
};

exports.validateFlow = async (req, res, next) => {
  try {
    const { nodes, startNodeId } = req.body;
    const errors = [];

    if (!Array.isArray(nodes) || nodes.length === 0) {
      errors.push('Flow must contain at least one node');
    } else {
      const hasStart = nodes.some((n) => n.id === (startNodeId || 'WELCOME'));
      if (!hasStart) {
        errors.push(`Start node '${startNodeId || 'WELCOME'}' does not exist in flow definition`);
      }
    }

    if (errors.length > 0) {
      return errorResponse(res, 'Flow validation failed', 400, 'FLOW_VALIDATION_ERROR', errors);
    }

    return successResponse(res, { valid: true, message: 'Flow configuration is valid' });
  } catch (error) {
    next(error);
  }
};
