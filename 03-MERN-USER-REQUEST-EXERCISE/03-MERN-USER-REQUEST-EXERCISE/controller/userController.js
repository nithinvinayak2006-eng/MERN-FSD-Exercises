const userServices = require('../service/userServices');

/**
 * GET /api/users – ADMIN only
 */
const getAllUsers = async (req, res, next) => {
  try {
    const users = await userServices.getAllUsers();
    res.status(200).json({
      success: true,
      message: 'Users fetched successfully',
      count: users.length,
      data: users,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/users/:id – ADMIN only
 */
const getAUser = async (req, res, next) => {
  try {
    const user = await userServices.getAUser(req.params.id);
    res.status(200).json({
      success: true,
      message: 'User fetched successfully',
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/users/:id/requests – ADMIN only
 */
const getUserRequests = async (req, res, next) => {
  try {
    const requests = await userServices.getUserRequests(req.params.id);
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
 * DELETE /api/users/:id – ADMIN only (cascade delete requests)
 * Cannot delete ADMIN accounts
 */
const deleteUser = async (req, res, next) => {
  try {
    const result = await userServices.deleteUser(req.params.id);
    res.status(200).json({
      success: true,
      message: 'User and their requests deleted successfully',
      deletedRequests: result.deletedRequests,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllUsers,
  getAUser,
  getUserRequests,
  deleteUser,
};
