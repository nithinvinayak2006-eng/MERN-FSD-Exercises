const mongoose = require('mongoose');
const User = require('../model/userSchema');
const Request = require('../model/requestSchema');

/**
 * Get all users (ADMIN) – no passwords
 */
const getAllUsers = async () => {
  return User.find().select('-password');
};

/**
 * Get one user by id (ADMIN)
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
 * Get all requests belonging to a specific user (ADMIN)
 */
const getUserRequests = async (userId) => {
  if (!mongoose.isValidObjectId(userId)) {
    const error = new Error('Invalid user id');
    error.statusCode = 400;
    throw error;
  }

  // Confirm user exists
  const user = await User.findById(userId);
  if (!user) {
    const error = new Error('User not found');
    error.statusCode = 404;
    throw error;
  }

  const requests = await Request.find({ user: userId })
    .select('-__v')
    .sort({ createdAt: -1 });

  return requests;
};

/**
 * Delete a user and cascade-delete their requests (ADMIN only)
 * Cannot delete an ADMIN account
 */
const deleteUser = async (id) => {
  if (!mongoose.isValidObjectId(id)) {
    const error = new Error('Invalid user id');
    error.statusCode = 400;
    throw error;
  }

  const user = await User.findById(id);
  if (!user) {
    const error = new Error('User not found');
    error.statusCode = 404;
    throw error;
  }

  if (user.role === 'ADMIN') {
    const error = new Error('ADMIN account cannot be deleted');
    error.statusCode = 403;
    throw error;
  }

  // Cascade delete all requests belonging to this user
  const deleteResult = await Request.deleteMany({ user: id });
  const deletedRequests = deleteResult.deletedCount || 0;

  await User.findByIdAndDelete(id);

  return { deletedRequests };
};

module.exports = {
  getAllUsers,
  getAUser,
  getUserRequests,
  deleteUser,
};
