const mongoose = require('mongoose');
const Request = require('../model/requestSchema');

/**
 * Create a new loan request – owner comes from cookie (req.user)
 */
const createRequest = async (userId, body) => {
  // Ignore any client-supplied user / status / reviewedBy etc.
  const { loanType, amount, tenureMonths, purpose } = body;

  const request = await Request.create({
    user: userId,
    loanType,
    amount,
    tenureMonths,
    purpose,
    // status defaults to PENDING
  });

  return request;
};

/**
 * Get all requests belonging to the logged-in USER
 */
const getMyRequests = async (userId) => {
  const requests = await Request.find({ user: userId })
    .select('-__v')
    .sort({ createdAt: -1 });
  return requests;
};

/**
 * Get all requests (ADMIN) – populate user (safe fields)
 */
const getAllRequests = async () => {
  const requests = await Request.find()
    .populate('user', 'name email role')
    .populate('reviewedBy', 'name email')
    .select('-__v')
    .sort({ createdAt: -1 });
  return requests;
};

/**
 * Get one request by id – owner or ADMIN
 * Populates user and reviewedBy safely
 */
const getOneRequest = async (requestId, currentUser) => {
  if (!mongoose.isValidObjectId(requestId)) {
    const error = new Error('Invalid request id');
    error.statusCode = 400;
    throw error;
  }

  const request = await Request.findById(requestId)
    .populate('user', 'name email role')
    .populate('reviewedBy', 'name email')
    .select('-__v');

  if (!request) {
    const error = new Error('Request not found');
    error.statusCode = 404;
    throw error;
  }

  // Owner check for non-ADMIN
  if (currentUser.role !== 'ADMIN') {
    const ownerId = request.user._id
      ? request.user._id.toString()
      : request.user.toString();
    if (ownerId !== currentUser._id.toString()) {
      const error = new Error(
        'Access denied: you can only access your own requests'
      );
      error.statusCode = 403;
      throw error;
    }
  }

  return request;
};

/**
 * Edit request details – owner only, PENDING only
 * Only loanType, amount, tenureMonths, purpose allowed
 */
const updateRequest = async (requestId, currentUser, body) => {
  if (!mongoose.isValidObjectId(requestId)) {
    const error = new Error('Invalid request id');
    error.statusCode = 400;
    throw error;
  }

  if (!body || Object.keys(body).length === 0) {
    const error = new Error('No fields provided to update');
    error.statusCode = 400;
    throw error;
  }

  // Whitelist check
  const allowed = ['loanType', 'amount', 'tenureMonths', 'purpose'];
  const keys = Object.keys(body);
  const invalidKeys = keys.filter((k) => !allowed.includes(k));
  if (invalidKeys.length > 0) {
    const error = new Error(
      'Only loanType, amount, tenureMonths and purpose can be edited'
    );
    error.statusCode = 400;
    throw error;
  }

  const request = await Request.findById(requestId);
  if (!request) {
    const error = new Error('Request not found');
    error.statusCode = 404;
    throw error;
  }

  // Owner check (even ADMIN cannot edit)
  if (request.user.toString() !== currentUser._id.toString()) {
    const error = new Error(
      'Access denied: only the owner can edit or cancel this request'
    );
    error.statusCode = 403;
    throw error;
  }

  // Status lock
  if (request.status !== 'PENDING') {
    const error = new Error(
      `Request is already ${request.status} and cannot be changed`
    );
    error.statusCode = 409;
    throw error;
  }

  // Apply only allowed fields
  allowed.forEach((field) => {
    if (body[field] !== undefined) {
      request[field] = body[field];
    }
  });

  await request.save(); // runs validators

  return request;
};

/**
 * Cancel request – owner only, PENDING only
 */
const cancelRequest = async (requestId, currentUser) => {
  if (!mongoose.isValidObjectId(requestId)) {
    const error = new Error('Invalid request id');
    error.statusCode = 400;
    throw error;
  }

  const request = await Request.findById(requestId);
  if (!request) {
    const error = new Error('Request not found');
    error.statusCode = 404;
    throw error;
  }

  // Owner check
  if (request.user.toString() !== currentUser._id.toString()) {
    const error = new Error(
      'Access denied: only the owner can edit or cancel this request'
    );
    error.statusCode = 403;
    throw error;
  }

  if (request.status !== 'PENDING') {
    const error = new Error(
      `Request is already ${request.status} and cannot be changed`
    );
    error.statusCode = 409;
    throw error;
  }

  request.status = 'CANCELLED';
  await request.save();

  return request;
};

/**
 * Approve or Reject – ADMIN only, PENDING only
 */
const decideRequest = async (requestId, adminUser, body) => {
  if (!mongoose.isValidObjectId(requestId)) {
    const error = new Error('Invalid request id');
    error.statusCode = 400;
    throw error;
  }

  const { status, remarks } = body;

  if (!status || !['APPROVED', 'REJECTED'].includes(status)) {
    const error = new Error('Status must be APPROVED or REJECTED');
    error.statusCode = 400;
    throw error;
  }

  if (status === 'REJECTED' && (!remarks || remarks.trim().length === 0)) {
    const error = new Error('Remarks are required when rejecting a request');
    error.statusCode = 400;
    throw error;
  }

  const request = await Request.findById(requestId);
  if (!request) {
    const error = new Error('Request not found');
    error.statusCode = 404;
    throw error;
  }

  if (request.status !== 'PENDING') {
    const error = new Error(
      `Request is already ${request.status} and cannot be changed`
    );
    error.statusCode = 409;
    throw error;
  }

  request.status = status;
  request.reviewedBy = adminUser._id;
  request.reviewedAt = new Date();
  if (remarks !== undefined) {
    request.remarks = remarks;
  }

  await request.save();

  return request;
};

module.exports = {
  createRequest,
  getMyRequests,
  getAllRequests,
  getOneRequest,
  updateRequest,
  cancelRequest,
  decideRequest,
};
