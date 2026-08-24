const Agent = require('../models/Agent');
const Complaint = require('../models/Complaint');

// @desc    Get logged in agent profile and workload summary
// @route   GET /api/agent/profile
// @access  Private (AGENT)
const getAgentProfile = async (req, res, next) => {
  try {
    const agent = await Agent.findOne({ user: req.user._id })
      .populate('user', 'name email phone')
      .populate('assignedComplaints');

    if (!agent) {
      return res.status(404).json({ success: false, message: 'Agent profile not found' });
    }

    const assignedCount = await Complaint.countDocuments({ assignedTo: agent._id });
    const resolvedCount = await Complaint.countDocuments({ assignedTo: agent._id, status: 'Resolved' });
    const pendingCount = await Complaint.countDocuments({ assignedTo: agent._id, status: { $in: ['Pending', 'In Progress'] } });

    res.json({
      success: true,
      data: {
        agent,
        stats: {
          assigned: assignedCount,
          resolved: resolvedCount,
          pending: pendingCount,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get complaints assigned to current agent
// @route   GET /api/agent/complaints
// @access  Private (AGENT)
const getAgentComplaints = async (req, res, next) => {
  try {
    const agent = await Agent.findOne({ user: req.user._id });
    if (!agent) {
      return res.status(404).json({ success: false, message: 'Agent profile not found' });
    }

    const { status } = req.query;
    let query = { assignedTo: agent._id };
    if (status) query.status = status;

    const complaints = await Complaint.find(query)
      .populate('createdBy', 'name email phone')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: complaints,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAgentProfile,
  getAgentComplaints,
};
