/**
 * Standard API Success Response Format:
 * {
 *   success: true,
 *   data: {}
 * }
 */
const successResponse = (res, data = {}, statusCode = 200, message = null) => {
  const response = {
    success: true,
    data
  };
  if (message) {
    response.message = message;
  }
  return res.status(statusCode).json(response);
};

/**
 * Standard API Error Response Format:
 * {
 *   success: false,
 *   error: {
 *     code: "ERROR_CODE",
 *     message: "Human readable message"
 *   }
 * }
 */
const errorResponse = (res, message = 'An error occurred', statusCode = 500, code = 'SERVER_ERROR', details = null) => {
  const response = {
    success: false,
    error: {
      code,
      message
    }
  };
  if (details && process.env.NODE_ENV !== 'production') {
    response.error.details = details;
  }
  return res.status(statusCode).json(response);
};

module.exports = {
  successResponse,
  errorResponse
};
