const Complaint = require('../models/Complaint');
const Agent = require('../models/Agent');
const User = require('../models/User');
const sendEmail = require('../config/mailer');
const { getResolutionReceiptHtml } = require('../utils/emailTemplates');

// @desc    Create a new complaint
// @route   POST /api/complaints
// @access  Private (USER)
const createComplaint = async (req, res, next) => {
  try {
    const { title, description, category } = req.body;

    // Idempotency / Duplicate Check: Prevent race conditions
    const recentDuplicate = await Complaint.findOne({
      createdBy: req.user._id,
      title,
      createdAt: { $gte: new Date(Date.now() - 60000) } // within last 1 minute
    });
    if (recentDuplicate) {
      return res.status(429).json({ success: false, message: 'Duplicate complaint submitted recently' });
    }

    let attachments = [];
    if (req.files && req.files.length > 0) {
      attachments = req.files.map((file) => `/uploads/${file.filename}`);
    } else if (req.body.attachments) {
      attachments = Array.isArray(req.body.attachments) ? req.body.attachments : [req.body.attachments];
    }

    const complaint = await Complaint.create({
      title,
      description,
      category: category || 'General',
      attachments,
      createdBy: req.user._id,
    });

    // Notify user via email simulation / Nodemailer
    sendEmail({
      to: req.user.email,
      subject: `Complaint Registered: #${complaint._id.toString().slice(-6)}`,
      text: `Hello ${req.user.name},\n\nYour complaint titled "${title}" has been successfully submitted.\nStatus: Pending.\n\nThank you,\nSupport Team`,
    });

    // Emit socket event if io is available
    if (req.app.get('io')) {
      req.app.get('io').emit('new_complaint', complaint);
    }

    res.status(201).json({
      success: true,
      message: 'Complaint submitted successfully',
      data: complaint,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all complaints with pagination & filters
// @route   GET /api/complaints
// @access  Private
const getComplaints = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = Math.min(parseInt(req.query.limit) || 10, 100);
    const skip = (page - 1) * limit;

    const { status, category, search } = req.query;

    let query = {};

    // Role-based scoping
    if (req.user.role === 'USER') {
      query.createdBy = req.user._id;
    } else if (req.user.role === 'AGENT') {
      const agentProfile = await Agent.findOne({ user: req.user._id });
      if (agentProfile) {
        query.assignedTo = agentProfile._id;
      } else {
        query.assignedTo = null; // Edge case
      }
    }
    // Admin sees all complaints by default

    // Filters
    if (status) query.status = status;
    if (category) query.category = category;
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    const total = await Complaint.countDocuments(query);
    const complaints = await Complaint.find(query)
      .populate('createdBy', 'name email phone')
      .populate({
        path: 'assignedTo',
        populate: { path: 'user', select: 'name email department' },
      })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    res.json({
      success: true,
      data: complaints,
      pagination: {
        total,
        page,
        pages: Math.ceil(total / limit),
        limit,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get complaint details by ID
// @route   GET /api/complaints/:id
// @access  Private
const getComplaintById = async (req, res, next) => {
  try {
    const complaint = await Complaint.findById(req.params.id)
      .populate('createdBy', 'name email phone')
      .populate({
        path: 'assignedTo',
        populate: { path: 'user', select: 'name email department' },
      })
      .populate('comments.sender', 'name role');

    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found' });
    }

    // Access check
    if (
      req.user.role === 'USER' &&
      complaint.createdBy._id.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ success: false, message: 'Not authorized to view this complaint' });
    }

    res.json({
      success: true,
      data: complaint,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update complaint status
// @route   PUT /api/complaints/:id/status
// @access  Private (AGENT, ADMIN)
const updateComplaintStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const validStatuses = ['Pending', 'In Progress', 'Resolved', 'Rejected'];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status value' });
    }

    const complaint = await Complaint.findById(req.params.id)
      .populate('createdBy', 'name email phone')
      .populate({
        path: 'assignedTo',
        populate: { path: 'user', select: 'name email department' },
      });
    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found' });
    }

    // Status transition enforcement
    if (complaint.status === 'Resolved' || complaint.status === 'Rejected') {
      return res.status(400).json({
        success: false,
        message: `Complaint is already ${complaint.status} and cannot be altered`,
      });
    }

    complaint.status = status;
    if (status === 'Resolved') {
      complaint.resolvedAt = new Date();
    }

    await complaint.save();

    // Send email to user with receipt details if resolved
    if (complaint.createdBy && complaint.createdBy.email) {
      const ticketRef = `#${complaint._id.toString().slice(-6).toUpperCase()}`;
      const receiptNo = `RCPT-${complaint._id.toString().slice(-8).toUpperCase()}-${new Date().getFullYear()}`;
      const agentName = complaint.assignedTo?.user?.name || 'Support Team';
      const department = complaint.assignedTo?.user?.department || complaint.category || 'Customer Service';

      if (status === 'Resolved') {
        const receiptHtml = getResolutionReceiptHtml(complaint, receiptNo, ticketRef, agentName, department);

        sendEmail({
          to: complaint.createdBy.email,
          subject: `Resolution Receipt: Complaint ${ticketRef} has been Resolved`,
          text: `Hello ${complaint.createdBy.name},\n\nYour complaint "${complaint.title}" (${ticketRef}) has been successfully resolved by ${agentName}.\nReceipt Number: ${receiptNo}\nResolution Date: ${new Date().toLocaleString()}.\n\nThank you,\nComplaintCare Team`,
          html: receiptHtml,
        });
      } else {
        sendEmail({
          to: complaint.createdBy.email,
          subject: `Status Update: Complaint ${ticketRef}`,
          text: `Hello ${complaint.createdBy.name},\n\nYour complaint status has been updated to "${status}".\n\nThank you,\nSupport Team`,
        });
      }
    }

    // Emit live event
    if (req.app.get('io')) {
      req.app.get('io').emit(`complaint_updated_${complaint._id}`, complaint);
    }

    res.json({
      success: true,
      message: `Status updated to ${status}`,
      data: complaint,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get complaint resolution receipt data
// @route   GET /api/complaints/:id/receipt
// @access  Private (User who created, Agent assigned, or Admin)
const getComplaintReceipt = async (req, res, next) => {
  try {
    const complaint = await Complaint.findById(req.params.id)
      .populate('createdBy', 'name email phone')
      .populate({
        path: 'assignedTo',
        populate: { path: 'user', select: 'name email department phone' },
      })
      .populate('comments.sender', 'name role');

    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found' });
    }

    // Access authorization check
    if (
      req.user.role === 'USER' &&
      complaint.createdBy._id.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ success: false, message: 'Not authorized to view this receipt' });
    }

    if (complaint.status !== 'Resolved') {
      return res.status(400).json({
        success: false,
        message: 'Resolution receipt is only generated for Resolved complaints',
      });
    }

    const resolvedDate = complaint.resolvedAt || complaint.updatedAt || new Date();
    const receiptNumber = `REC-${complaint._id.toString().slice(-8).toUpperCase()}-${new Date(resolvedDate).getFullYear()}`;
    const verificationCode = `VERIFY-${Buffer.from(complaint._id.toString()).toString('base64').slice(0, 8).toUpperCase()}`;

    // Get last resolution message or comment if any
    let resolutionNotes = 'The reported issue was investigated and verified as resolved.';
    if (complaint.comments && complaint.comments.length > 0) {
      const agentComments = complaint.comments.filter((c) => c.senderRole === 'AGENT' || c.senderRole === 'ADMIN');
      if (agentComments.length > 0) {
        resolutionNotes = agentComments[agentComments.length - 1].message;
      }
    }

    res.json({
      success: true,
      data: {
        receiptNumber,
        verificationCode,
        complaintId: complaint._id,
        title: complaint.title,
        description: complaint.description,
        category: complaint.category,
        status: complaint.status,
        createdAt: complaint.createdAt,
        resolvedAt: resolvedDate,
        customer: {
          name: complaint.createdBy?.name || 'Customer',
          email: complaint.createdBy?.email || 'N/A',
          phone: complaint.createdBy?.phone || 'N/A',
        },
        assignedDepartment: complaint.assignedTo?.user?.department || complaint.category || 'General Support',
        resolvedByAgent: complaint.assignedTo?.user?.name || 'ComplaintCare Resolution Officer',
        agentEmail: complaint.assignedTo?.user?.email || 'support@complaintcare.com',
        resolutionNotes,
        commentsCount: complaint.comments?.length || 0,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Add comment to complaint
// @route   POST /api/complaints/:id/comments
// @access  Private
const addComment = async (req, res, next) => {
  try {
    const { message } = req.body;
    if (!message || !message.trim()) {
      return res.status(400).json({ success: false, message: 'Comment message is required' });
    }

    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found' });
    }

    if (complaint.status === 'Resolved' || complaint.status === 'Rejected') {
      return res.status(400).json({ success: false, message: 'Cannot add comments to a closed complaint' });
    }

    // IDOR Protection: Check if user has access to this complaint
    if (req.user.role === 'USER' && complaint.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to comment on this complaint' });
    }

    if (req.user.role === 'AGENT') {
      const agentProfile = await Agent.findOne({ user: req.user._id });
      if (!agentProfile || !complaint.assignedTo || complaint.assignedTo.toString() !== agentProfile._id.toString()) {
        return res.status(403).json({ success: false, message: 'Not authorized to comment on this complaint' });
      }
    }

    const newComment = {
      sender: req.user._id,
      senderRole: req.user.role,
      message: message.trim(),
      createdAt: new Date(),
    };

    complaint.comments.push(newComment);
    await complaint.save();

    const updatedComplaint = await Complaint.findById(req.params.id).populate('comments.sender', 'name role');

    if (req.app.get('io')) {
      req.app.get('io').emit(`comment_added_${complaint._id}`, updatedComplaint);
    }

    res.json({
      success: true,
      message: 'Comment added',
      data: updatedComplaint,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete complaint
// @route   DELETE /api/complaints/:id
// @access  Private (ADMIN or Owner if Pending)
const deleteComplaint = async (req, res, next) => {
  try {
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found' });
    }

    if (req.user.role !== 'ADMIN' && complaint.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this complaint' });
    }

    if (req.user.role === 'USER' && complaint.status !== 'Pending') {
      return res.status(400).json({ success: false, message: 'Cannot delete complaint that is already in progress' });
    }

    await complaint.deleteOne();

    res.json({
      success: true,
      message: 'Complaint deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createComplaint,
  getComplaints,
  getComplaintById,
  updateComplaintStatus,
  getComplaintReceipt,
  addComment,
  deleteComplaint,
};
