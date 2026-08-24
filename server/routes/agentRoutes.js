const express = require('express');
const { getAgentProfile, getAgentComplaints } = require('../controllers/agentController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

const router = express.Router();

router.get('/profile', protect, authorize('AGENT'), getAgentProfile);
router.get('/complaints', protect, authorize('AGENT'), getAgentComplaints);

module.exports = router;
