/**
 * Central error-handling middleware
 * Must have 4 parameters: (err, req, res, next)
 * Place AFTER all routes in index.js
 */
const errorMiddleware = (err, req, res, next) => {
  // Default values
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';
  let errors = err.errors || undefined;

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = 'Validation failed';
    errors = Object.values(err.errors).map((e) => e.message);
  }

  // Mongoose CastError (invalid ObjectId format that slipped through)
  if (err.name === 'CastError') {
    statusCode = 400;
    message = 'Invalid user id';
  }

  // Duplicate key error (MongoDB code 11000) - unique email
  if (err.code === 11000) {
    statusCode = 409;
    message = 'Email already exists';
    errors = undefined;
  }

  // Custom validation errors that already set statusCode & errors
  if (err.statusCode === 400 && err.errors) {
    statusCode = 400;
    message = err.message || 'Validation failed';
    errors = err.errors;
  }

  const response = {
    success: false,
    message,
  };

  if (errors && errors.length > 0) {
    response.errors = errors;
  }

  res.status(statusCode).json(response);
};

module.exports = errorMiddleware;
