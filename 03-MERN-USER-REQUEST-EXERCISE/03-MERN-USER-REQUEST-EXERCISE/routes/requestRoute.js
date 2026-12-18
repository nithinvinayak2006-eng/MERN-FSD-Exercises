const express = require('express');
const router = express.Router();
const {
  createRequest,
  getMyRequests,
  getAllRequests,
  getOneRequest,
  updateRequest,
  cancelRequest,
  decideRequest,
} = require('../controller/requestController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

// All request routes require login
router.use(protect);

// USER-only routes
router.post('/', authorizeRoles('USER'), createRequest);
router.get('/my', authorizeRoles('USER'), getMyRequests);

// ADMIN-only route (must be before /:id)
router.get('/', authorizeRoles('ADMIN'), getAllRequests);

// Owner or ADMIN (checked inside controller/service)
router.get('/:id', getOneRequest);

// Owner only (checked inside service)
router.patch('/:id', updateRequest);
router.patch('/:id/cancel', cancelRequest);

// ADMIN only
router.patch('/:id/status', authorizeRoles('ADMIN'), decideRequest);

module.exports = router;
