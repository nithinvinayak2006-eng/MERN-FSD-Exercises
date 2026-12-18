/**
 * Central error-handling middleware
 * (err, req, res, next) – four parameters required
 */
const errorMiddleware = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error';
  let errors = err.errors || undefined;

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = 'Validation failed';
    errors = Object.values(err.errors).map((e) => e.message);
  }

  // CastError (invalid ObjectId)
  if (err.name === 'CastError') {
    statusCode = 400;
    message = err.message.includes('request') ? 'Invalid request id' : 'Invalid user id';
  }

  // Duplicate key (email unique)
  if (err.code === 11000) {
    statusCode = 409;
    message = 'Email already exists';
    errors = undefined;
  }

  // Custom validation with errors array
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

  // Avoid leaking stack in production
  if (process.env.NODE_ENV === 'development' && statusCode === 500) {
    response.stack = err.stack;
  }

  res.status(statusCode).json(response);
};

module.exports = errorMiddleware;
