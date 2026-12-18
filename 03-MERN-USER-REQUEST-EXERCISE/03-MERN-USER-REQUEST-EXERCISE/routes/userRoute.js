const express = require('express');
const router = express.Router();
const {
  getAllUsers,
  getAUser,
  getUserRequests,
  deleteUser,
} = require('../controller/userController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

// All user routes are ADMIN only in this exercise
router.use(protect, authorizeRoles('ADMIN'));

router.get('/', getAllUsers);
router.get('/:id/requests', getUserRequests);
router.get('/:id', getAUser);
router.delete('/:id', deleteUser);

module.exports = router;
