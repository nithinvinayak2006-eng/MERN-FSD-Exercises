const requestServices = require('../service/requestServices');

/**
 * POST /api/requests – USER only
 */
const createRequest = async (req, res, next) => {
  try {
    const request = await requestServices.createRequest(req.user._id, req.body);
    res.status(201).json({
      success: true,
      message: 'Request created successfully',
      data: request,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/requests/my – USER only
 */
const getMyRequests = async (req, res, next) => {
  try {
    const requests = await requestServices.getMyRequests(req.user._id);
    res.status(200).json({
      success: true,
      message: 'Requests fetched successfully',
      count: requests.length,
      data: requests,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/requests – ADMIN only
 */
const getAllRequests = async (req, res, next) => {
  try {
    const requests = await requestServices.getAllRequests();
    res.status(200).json({
      success: true,
      message: 'Requests fetched successfully',
      count: requests.length,
      data: requests,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/requests/:id – Owner or ADMIN
 */
const getOneRequest = async (req, res, next) => {
  try {
    const request = await requestServices.getOneRequest(req.params.id, req.user);
    res.status(200).json({
      success: true,
      message: 'Request fetched successfully',
      data: request,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/requests/:id – Owner only, PENDING only
 */
const updateRequest = async (req, res, next) => {
  try {
    const request = await requestServices.updateRequest(
      req.params.id,
      req.user,
      req.body
    );
    res.status(200).json({
      success: true,
      message: 'Request updated successfully',
      data: request,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/requests/:id/cancel – Owner only, PENDING only
 */
const cancelRequest = async (req, res, next) => {
  try {
    const request = await requestServices.cancelRequest(req.params.id, req.user);
    res.status(200).json({
      success: true,
      message: 'Request cancelled successfully',
      data: request,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/requests/:id/status – ADMIN only, PENDING only
 */
const decideRequest = async (req, res, next) => {
  try {
    const request = await requestServices.decideRequest(
      req.params.id,
      req.user,
      req.body
    );
    const message =
      request.status === 'APPROVED'
        ? 'Request approved successfully'
        : 'Request rejected successfully';
    res.status(200).json({
      success: true,
      message,
      data: request,
    });
  } catch (error) {
    next(error);
  }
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
