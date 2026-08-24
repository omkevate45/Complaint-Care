const User = require('../models/User');
const Agent = require('../models/Agent');
const Complaint = require('../models/Complaint');
const Feedback = require('../models/Feedback');
const sendEmail = require('../config/mailer');

// @desc    Get system users
// @route   GET /api/admin/users
// @access  Private (ADMIN)
const getUsers = async (req, res, next) => {
  try {
    const { role } = req.query;
    let query = {};
    if (role && typeof role === 'string') query.role = role;

    const users = await User.find(query).select('-password').sort({ createdAt: -1 });

    res.json({
      success: true,
      data: users,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update user role & create/remove agent profile if needed
// @route   PUT /api/admin/users/:id/role
// @access  Private (ADMIN)
const updateUserRole = async (req, res, next) => {
  try {
    const { role, department } = req.body;
    if (!['USER', 'AGENT', 'ADMIN'].includes(role)) {
      return res.status(400).json({ success: false, message: 'Invalid role' });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    user.role = role;
    await user.save();

    if (role === 'AGENT') {
      let agent = await Agent.findOne({ user: user._id });
      if (!agent) {
        await Agent.create({
          user: user._id,
          department: department || 'General',
        });
      } else if (department) {
        agent.department = department;
        await agent.save();
      }
    }

    res.json({
      success: true,
      message: `User role updated to ${role}`,
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all agents with workload statistics
// @route   GET /api/admin/agents
// @access  Private (ADMIN)
const getAgents = async (req, res, next) => {
  try {
    const agents = await Agent.find()
      .populate('user', 'name email phone')
      .sort({ createdAt: -1 });

    // Enrich with active workload count
    const enrichedAgents = await Promise.all(
      agents.map(async (agent) => {
        const activeCount = await Complaint.countDocuments({
          assignedTo: agent._id,
          status: { $in: ['Pending', 'In Progress'] },
        });
        const resolvedCount = await Complaint.countDocuments({
          assignedTo: agent._id,
          status: 'Resolved',
        });
        return {
          ...agent.toObject(),
          activeWorkload: activeCount,
          resolvedTotal: resolvedCount,
        };
      })
    );

    res.json({
      success: true,
      data: enrichedAgents,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Assign or reassign complaint to an agent
// @route   PUT /api/admin/complaints/:id/assign
// @access  Private (ADMIN)
const assignComplaint = async (req, res, next) => {
  try {
    const { agentId } = req.body;

    const complaint = await Complaint.findById(req.params.id).populate('createdBy', 'name email');
    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found' });
    }

    const agent = await Agent.findById(agentId).populate('user', 'name email');
    if (!agent) {
      return res.status(404).json({ success: false, message: 'Agent not found' });
    }

    // Remove from previous agent if assigned
    if (complaint.assignedTo) {
      await Agent.findByIdAndUpdate(complaint.assignedTo, {
        $pull: { assignedComplaints: complaint._id },
      });
    }

    complaint.assignedTo = agent._id;
    if (complaint.status === 'Pending') {
      complaint.status = 'In Progress';
    }
    await complaint.save();

    // Add complaint to agent's list
    if (!agent.assignedComplaints.includes(complaint._id)) {
      agent.assignedComplaints.push(complaint._id);
      await agent.save();
    }

    // Send emails
    sendEmail({
      to: complaint.createdBy.email,
      subject: `Agent Assigned to Complaint #${complaint._id.toString().slice(-6)}`,
      text: `Hello ${complaint.createdBy.name},\n\nAgent ${agent.user.name} has been assigned to resolve your complaint "${complaint.title}".\n\nThank you,\nSupport Team`,
    });

    sendEmail({
      to: agent.user.email,
      subject: `New Complaint Assignment #${complaint._id.toString().slice(-6)}`,
      text: `Hello Agent ${agent.user.name},\n\nYou have been assigned a new complaint: "${complaint.title}".\nPlease log into your dashboard to update progress.`,
    });

    res.json({
      success: true,
      message: `Complaint assigned to Agent ${agent.user.name}`,
      data: complaint,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get dashboard analytics & aggregate metrics
// @route   GET /api/admin/analytics
// @access  Private (ADMIN)
const getDashboardStats = async (req, res, next) => {
  try {
    const totalUsers = await User.countDocuments({ role: 'USER' });
    const totalAgents = await User.countDocuments({ role: 'AGENT' });
    const totalComplaints = await Complaint.countDocuments();

    // Status breakdown
    const pendingCount = await Complaint.countDocuments({ status: 'Pending' });
    const inProgressCount = await Complaint.countDocuments({ status: 'In Progress' });
    const resolvedCount = await Complaint.countDocuments({ status: 'Resolved' });
    const rejectedCount = await Complaint.countDocuments({ status: 'Rejected' });

    // Category breakdown
    const categoryStats = await Complaint.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $project: { category: '$_id', count: 1, _id: 0 } },
    ]);

    // Average resolution time in hours
    const resolvedComplaints = await Complaint.find({
      status: 'Resolved',
      resolvedAt: { $exists: true },
    });

    let avgResolutionHours = 0;
    if (resolvedComplaints.length > 0) {
      const totalTimeMs = resolvedComplaints.reduce((acc, c) => {
        const duration = new Date(c.resolvedAt) - new Date(c.createdAt);
        return acc + duration;
      }, 0);
      avgResolutionHours = parseFloat((totalTimeMs / (1000 * 60 * 60 * resolvedComplaints.length)).toFixed(2));
    }

    // Feedback summary
    const feedbackStats = await Feedback.aggregate([
      { $group: { _id: null, avgRating: { $avg: '$rating' }, totalFeedbacks: { $sum: 1 } } },
    ]);

    const averageRating = feedbackStats.length > 0 ? parseFloat(feedbackStats[0].avgRating.toFixed(2)) : 0;

    res.json({
      success: true,
      data: {
        counts: {
          users: totalUsers,
          agents: totalAgents,
          complaints: totalComplaints,
          pending: pendingCount,
          inProgress: inProgressCount,
          resolved: resolvedCount,
          rejected: rejectedCount,
        },
        categoryStats,
        avgResolutionHours,
        averageRating,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getUsers,
  updateUserRole,
  getAgents,
  assignComplaint,
  getDashboardStats,
};
