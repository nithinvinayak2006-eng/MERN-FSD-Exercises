const bcrypt = require('bcryptjs');
const User = require('../model/userSchema');

const isValidPassword = (password) => {
  if (!password || typeof password !== 'string') return false;
  const passwordRegex =
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]).{8,}$/;
  return passwordRegex.test(password);
};

const hashPassword = async (plainPassword) => {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(plainPassword, salt);
};

/**
 * Register a new USER (role forced to USER)
 */
const registerUser = async (userData) => {
  const { name, email, password, age } = userData;

  if (!isValidPassword(password)) {
    const error = new Error('Validation failed');
    error.statusCode = 400;
    error.errors = [
      'Password must be at least 8 characters and contain at least one uppercase letter, one lowercase letter, and one special character',
    ];
    throw error;
  }

  const hashedPassword = await hashPassword(password);

  const user = await User.create({
    name,
    email,
    password: hashedPassword,
    age,
    role: 'USER', // force USER on public register
  });

  const userObj = user.toObject();
  delete userObj.password;
  return userObj;
};

/**
 * Login – verify email + password
 */
const loginUser = async (email, password) => {
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');

  if (!user) {
    const error = new Error('Invalid email or password');
    error.statusCode = 401;
    throw error;
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    const error = new Error('Invalid email or password');
    error.statusCode = 401;
    throw error;
  }

  const userObj = user.toObject();
  delete userObj.password;
  return userObj;
};

/**
 * Get current logged-in user
 */
const getMe = async (userId) => {
  const user = await User.findById(userId).select('-password');
  if (!user) {
    const error = new Error('User no longer exists');
    error.statusCode = 401;
    throw error;
  }
  return user;
};

module.exports = {
  registerUser,
  loginUser,
  getMe,
  hashPassword,
  isValidPassword,
};
