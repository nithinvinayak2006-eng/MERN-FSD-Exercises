const jwt = require("jsonwebtoken");
const User = require("../model/userSchema");
const ApiError = require("../utils/ApiError");
const asyncHandler = require("../utils/asyncHandler");

// Step 1 of every protected route: who is calling? (401)
const protect = asyncHandler(async (req, res, next) => {
  const token = req.cookies && req.cookies.token;
  if (!token) throw new ApiError(401, "Not authorized, please login");

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    if (err.name === "TokenExpiredError") {
      throw new ApiError(401, "Token expired, please login again");
    }
    throw new ApiError(401, "Invalid token");
  }

  const user = await User.findById(decoded.id);
  if (!user) throw new ApiError(401, "User no longer exists");

  req.user = user;
  next();
});

// Step 2: is this role allowed on this route? (403)
const authorize =
  (role) =>
  (req, res, next) => {
    if (req.user.role !== role) {
      return next(new ApiError(403, `Access denied: ${role} role required`));
    }
    next();
  };

module.exports = { protect, authorize };
