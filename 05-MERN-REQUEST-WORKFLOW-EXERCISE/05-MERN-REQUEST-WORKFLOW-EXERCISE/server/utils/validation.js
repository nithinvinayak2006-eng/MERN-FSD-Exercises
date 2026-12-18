const ApiError = require("./ApiError");

// Turns a Mongoose ValidationError into a 400 ApiError with an errors list.
// Any other error is returned unchanged.
const toValidationError = (err) => {
  if (err && err.name === "ValidationError") {
    return new ApiError(
      400,
      "Validation failed",
      Object.values(err.errors).map((e) => e.message)
    );
  }
  return err;
};

module.exports = { toValidationError };
