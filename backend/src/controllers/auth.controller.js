const User = require('../models/user.model');
const AuditLog = require('../models/auditLog.model');
const { successResponse, errorResponse } = require('../utils/apiResponse');

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return errorResponse(res, 'Please provide email and password', 400, 'INVALID_INPUT');
    }

    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.matchPassword(password))) {
      return errorResponse(res, 'Invalid credentials', 401, 'INVALID_CREDENTIALS');
    }

    if (!user.active) {
      return errorResponse(res, 'User account is deactivated', 403, 'ACCOUNT_DEACTIVATED');
    }

    const token = user.generateAuthToken();

    // Record Audit Log
    await AuditLog.create({
      businessId: user.businessId,
      userId: user._id,
      userName: user.name,
      userRole: user.role,
      action: 'USER_LOGIN',
      resource: 'User',
      resourceId: user._id.toString(),
      ipAddress: req.ip
    });

    return successResponse(res, {
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        businessId: user.businessId
      }
    });
  } catch (error) {
    next(error);
  }
};

exports.getMe = async (req, res, next) => {
  try {
    return successResponse(res, {
      user: {
        id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        role: req.user.role,
        businessId: req.user.businessId
      }
    });
  } catch (error) {
    next(error);
  }
};

exports.register = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return errorResponse(res, 'User with this email already exists', 400, 'USER_EXISTS');
    }

    const user = await User.create({
      businessId: req.businessId || 'default_business',
      name,
      email,
      password,
      role: role || 'AGENT'
    });

    await AuditLog.create({
      businessId: req.businessId,
      userId: req.user._id,
      userName: req.user.name,
      userRole: req.user.role,
      action: 'USER_CREATED',
      resource: 'User',
      resourceId: user._id.toString(),
      metadata: { createdUserEmail: email, role }
    });

    return successResponse(res, {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    }, 201);
  } catch (error) {
    next(error);
  }
};

exports.getUsers = async (req, res, next) => {
  try {
    const users = await User.find({ businessId: req.businessId }).select('-password');
    return successResponse(res, { users });
  } catch (error) {
    next(error);
  }
};
