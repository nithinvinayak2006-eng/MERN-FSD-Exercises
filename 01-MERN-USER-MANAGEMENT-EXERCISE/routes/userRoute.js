const express = require('express');
const router = express.Router();
const {
  addUser,
  getAllUsers,
  getAUser,
  updateUser,
  deleteUser,
} = require('../controller/userController');

// POST /api/users - Create user
router.post('/', addUser);

// GET /api/users - Get all users
router.get('/', getAllUsers);

// GET /api/users/:id - Get single user
router.get('/:id', getAUser);

// PATCH /api/users/:id - Update user
router.patch('/:id', updateUser);

// DELETE /api/users/:id - Delete user
router.delete('/:id', deleteUser);

module.exports = router;
