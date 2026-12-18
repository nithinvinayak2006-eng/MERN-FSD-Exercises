const jwt = require('jsonwebtoken');
const User = require('../model/userSchema');

/**
 * Protect routes – require valid JWT cookie
 */
const protect = async (req, res, next) => {
  try {
    const token = req.cookies?.token;

    if (!token) {
      const error = new Error('Not authorized, please login');
      error.statusCode = 401;
      throw error;
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.userId).select('-password');

    if (!user) {
      const error = new Error('User no longer exists');
      error.statusCode = 401;
      throw error;
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      error.statusCode = 401;
      error.message = 'Not authorized, please login';
    }
    next(error);
  }
};

/**
 * Restrict to specific roles
 * Usage: authorizeRoles('ADMIN') or authorizeRoles('USER')
 */
const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      const roleNeeded = roles.join(' or ');
      const error = new Error(`Access denied: ${roleNeeded} role required`);
      error.statusCode = 403;
      return next(error);
    }
    next();
  };
};

module.exports = { protect, authorizeRoles };
