const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const User = require('../model/userSchema');

/**
 * Hash a plain-text password
 */
const hashPassword = async (plainPassword) => {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(plainPassword, salt);
};

/**
 * Validate password complexity (used before hashing on create/update)
 */
const isValidPassword = (password) => {
  if (!password || typeof password !== 'string') return false;
  const passwordRegex =
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]).{8,}$/;
  return passwordRegex.test(password);
};

/**
 * Create a new user
 */
const addUser = async (userData) => {
  const { name, email, password, age, role } = userData;

  // Validate password rules on plain text BEFORE hashing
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
    role,
  });

  // Return user without password
  const userObj = user.toObject();
  delete userObj.password;
  return userObj;
};

/**
 * Get all users (password excluded via schema select: false)
 */
const getAllUsers = async () => {
  const users = await User.find().select('-password');
  return users;
};

/**
 * Get a single user by ID
 */
const getAUser = async (id) => {
  if (!mongoose.isValidObjectId(id)) {
    const error = new Error('Invalid user id');
    error.statusCode = 400;
    throw error;
  }

  const user = await User.findById(id).select('-password');
  if (!user) {
    const error = new Error('User not found');
    error.statusCode = 404;
    throw error;
  }
  return user;
};

/**
 * Update user (PATCH - only provided fields)
 */
const updateUser = async (id, updateData) => {
  if (!mongoose.isValidObjectId(id)) {
    const error = new Error('Invalid user id');
    error.statusCode = 400;
    throw error;
  }

  // Empty body check
  if (!updateData || Object.keys(updateData).length === 0) {
    const error = new Error('Update body cannot be empty');
    error.statusCode = 400;
    throw error;
  }

  // If password is being updated, validate and hash it
  if (updateData.password !== undefined) {
    if (!isValidPassword(updateData.password)) {
      const error = new Error('Validation failed');
      error.statusCode = 400;
      error.errors = [
        'Password must be at least 8 characters and contain at least one uppercase letter, one lowercase letter, and one special character',
      ];
      throw error;
    }
    updateData.password = await hashPassword(updateData.password);
  }

  // Run validators on update
  const user = await User.findByIdAndUpdate(id, updateData, {
    new: true,
    runValidators: true,
  }).select('-password');

  if (!user) {
    const error = new Error('User not found');
    error.statusCode = 404;
    throw error;
  }

  return user;
};

/**
 * Delete a user
 */
const deleteUser = async (id) => {
  if (!mongoose.isValidObjectId(id)) {
    const error = new Error('Invalid user id');
    error.statusCode = 400;
    throw error;
  }

  const user = await User.findByIdAndDelete(id);
  if (!user) {
    const error = new Error('User not found');
    error.statusCode = 404;
    throw error;
  }

  return { message: 'User deleted successfully' };
};

module.exports = {
  addUser,
  getAllUsers,
  getAUser,
  updateUser,
  deleteUser,
};
