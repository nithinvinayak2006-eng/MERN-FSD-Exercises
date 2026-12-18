const ApiError = require("../utils/ApiError");

const notFound = (req, res, next) => next(new ApiError(404, "Route not found"));

// Must be registered last. Errors use { success:false, message, errors? }.
// eslint-disable-next-line no-unused-vars
const errorMiddleware = (err, req, res, next) => {
  let status = err.statusCode || 500;
  let message = err.message;
  let errors = err.errors;

  if (err.name === "ValidationError" && err.errors) {
    status = 400;
    message = "Validation failed";
    errors = Object.values(err.errors).map((e) => e.message);
  } else if (err.type === "entity.parse.failed") {
    status = 400;
    message = "Invalid JSON body";
  } else if (err.code === 11000) {
    status = 409;
    message = "Email already exists";
  } else if (!err.statusCode) {
    status = 500;
    message = "Internal server error";
    console.error(err);
  }

  const body = { success: false, message };
  if (errors) body.errors = errors;
  res.status(status).json(body);
};

module.exports = { notFound, errorMiddleware };
