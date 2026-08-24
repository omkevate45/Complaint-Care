const express = require('express');
const {
  getUsers,
  updateUserRole,
  getAgents,
  assignComplaint,
  getDashboardStats,
} = require('../controllers/adminController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

const router = express.Router();

// Apply protect & admin role check to all routes below
router.use(protect, authorize('ADMIN'));

router.get('/users', getUsers);
router.put('/users/:id/role', updateUserRole);

router.get('/agents', getAgents);
router.put('/complaints/:id/assign', assignComplaint);

router.get('/analytics', getDashboardStats);

module.exports = router;
