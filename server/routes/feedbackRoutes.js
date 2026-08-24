const express = require('express');
const { body } = require('express-validator');
const { submitFeedback, getFeedbackByAgent, getAllFeedback } = require('../controllers/feedbackController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

const router = express.Router();

router.post(
  '/',
  protect,
  authorize('USER'),
  [
    body('complaintId', 'Complaint ID is required').notEmpty(),
    body('rating', 'Rating must be between 1 and 5').isInt({ min: 1, max: 5 }),
  ],
  submitFeedback
);

router.get('/agent/:agentId', protect, authorize('ADMIN', 'AGENT'), getFeedbackByAgent);
router.get('/', protect, authorize('ADMIN'), getAllFeedback);

module.exports = router;
