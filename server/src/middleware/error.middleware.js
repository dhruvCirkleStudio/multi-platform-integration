const logger = require('../utils/logger');
const { errorResponse } = require('../utils/apiResponse');

const errorHandler = (err, req, res, next) => {
  logger.error(`Error handling request: ${err.message}`, {
    stack: err.stack,
    url: req.originalUrl,
    method: req.method
  });

  let statusCode = err.statusCode || 500;
  let message = err.message || 'Server Error';
  let errorCode = err.code || 'SERVER_ERROR';

  // Mongoose duplicate key error
  if (err.code === 11000) {
    statusCode = 400;
    message = `Duplicate field value entered: ${Object.keys(err.keyValue).join(', ')}`;
    errorCode = 'DUPLICATE_KEY_ERROR';
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(err.errors).map((val) => val.message).join(', ');
    errorCode = 'VALIDATION_ERROR';
  }

  // CastError (invalid ObjectId)
  if (err.name === 'CastError') {
    statusCode = 400;
    message = `Resource not found with id of ${err.value}`;
    errorCode = 'INVALID_ID';
  }

  return errorResponse(res, message, statusCode, errorCode, err);
};

module.exports = errorHandler;
