const jwt = require('jsonwebtoken');
const config = require('../config/env');
const User = require('../models/user.model');
const { errorResponse } = require('../utils/apiResponse');

const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  } else if (req.cookies && req.cookies.token) {
    token = req.cookies.token;
  }

  if (!token) {
    return errorResponse(res, 'Not authorized to access this route', 401, 'UNAUTHORIZED');
  }

  try {
    const decoded = jwt.verify(token, config.jwtSecret);
    const user = await User.findById(decoded.id);

    if (!user || !user.active) {
      return errorResponse(res, 'User account not found or deactivated', 401, 'UNAUTHORIZED');
    }

    req.user = user;
    req.businessId = user.businessId || 'default_business';
    next();
  } catch (error) {
    return errorResponse(res, 'Token verification failed', 401, 'INVALID_TOKEN');
  }
};

const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return errorResponse(
        res,
        `User role '${req.user ? req.user.role : 'GUEST'}' is not authorized to access this route`,
        403,
        'FORBIDDEN'
      );
    }
    next();
  };
};

module.exports = {
  protect,
  authorize
};
