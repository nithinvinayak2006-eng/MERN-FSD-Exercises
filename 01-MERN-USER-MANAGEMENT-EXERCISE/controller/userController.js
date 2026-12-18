const userServices = require('../service/userServices');

/**
 * POST /api/users - Create a new user
 */
const addUser = async (req, res, next) => {
  try {
    const user = await userServices.addUser(req.body);
    res.status(201).json({
      success: true,
      message: 'User created successfully',
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/users - Get all users
 */
const getAllUsers = async (req, res, next) => {
  try {
    const users = await userServices.getAllUsers();
    res.status(200).json({
      success: true,
      count: users.length,
      data: users,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/users/:id - Get a single user
 */
const getAUser = async (req, res, next) => {
  try {
    const user = await userServices.getAUser(req.params.id);
    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/users/:id - Update a user
 */
const updateUser = async (req, res, next) => {
  try {
    const user = await userServices.updateUser(req.params.id, req.body);
    res.status(200).json({
      success: true,
      message: 'User updated successfully',
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/users/:id - Delete a user
 */
const deleteUser = async (req, res, next) => {
  try {
    await userServices.deleteUser(req.params.id);
    res.status(200).json({
      success: true,
      message: 'User deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  addUser,
  getAllUsers,
  getAUser,
  updateUser,
  deleteUser,
};
