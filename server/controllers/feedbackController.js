const Feedback = require('../models/Feedback');
const Complaint = require('../models/Complaint');

// @desc    Submit feedback for a resolved complaint
// @route   POST /api/feedback
// @access  Private (USER)
const submitFeedback = async (req, res, next) => {
  try {
    const { complaintId, rating, comment } = req.body;

    const complaint = await Complaint.findById(complaintId);
    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found' });
    }

    if (complaint.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to give feedback for this complaint' });
    }

    if (complaint.status !== 'Resolved') {
      return res.status(400).json({ success: false, message: 'Feedback can only be submitted for Resolved complaints' });
    }

    const existingFeedback = await Feedback.findOne({ complaint: complaintId });
    if (existingFeedback) {
      return res.status(400).json({ success: false, message: 'Feedback has already been submitted for this complaint' });
    }

    const feedback = await Feedback.create({
      complaint: complaintId,
      user: req.user._id,
      agent: complaint.assignedTo,
      rating,
      comment,
    });

    res.status(201).json({
      success: true,
      message: 'Thank you! Your feedback has been submitted.',
      data: feedback,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get feedback for a specific agent
// @route   GET /api/feedback/agent/:agentId
// @access  Private (ADMIN, AGENT)
const getFeedbackByAgent = async (req, res, next) => {
  try {
    const feedbacks = await Feedback.find({ agent: req.params.agentId })
      .populate('user', 'name email')
      .populate('complaint', 'title category')
      .sort({ createdAt: -1 });

    const avgRating =
      feedbacks.length > 0
        ? (feedbacks.reduce((acc, item) => acc + item.rating, 0) / feedbacks.length).toFixed(1)
        : 0;

    res.json({
      success: true,
      data: {
        feedbacks,
        total: feedbacks.length,
        averageRating: parseFloat(avgRating),
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all feedback across system
// @route   GET /api/feedback
// @access  Private (ADMIN)
const getAllFeedback = async (req, res, next) => {
  try {
    const feedbacks = await Feedback.find()
      .populate('user', 'name email')
      .populate({
        path: 'agent',
        populate: { path: 'user', select: 'name email department' },
      })
      .populate('complaint', 'title category status')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: feedbacks,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  submitFeedback,
  getFeedbackByAgent,
  getAllFeedback,
};
