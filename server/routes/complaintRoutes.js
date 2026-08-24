const express = require('express');
const multer = require('multer');
const path = require('path');
const { body } = require('express-validator');
const {
  createComplaint,
  getComplaints,
  getComplaintById,
  updateComplaintStatus,
  getComplaintReceipt,
  addComment,
  deleteComplaint,
} = require('../controllers/complaintController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

const router = express.Router();

// Multer Storage setup
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname.replace(/\s+/g, '_')}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    const allowedMimeTypes = ['image/jpeg', 'image/png', 'application/pdf'];
    if (allowedMimeTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only JPEG, PNG, and PDF are allowed.'));
    }
  }
});

router
  .route('/')
  .post(
    protect,
    upload.array('attachments', 3),
    [
      body('title', 'Title is required').notEmpty(),
      body('description', 'Description is required').notEmpty(),
    ],
    createComplaint
  )
  .get(protect, getComplaints);

router.get('/:id/receipt', protect, getComplaintReceipt);
router.route('/:id').get(protect, getComplaintById).delete(protect, deleteComplaint);

router.put('/:id/status', protect, authorize('AGENT', 'ADMIN'), updateComplaintStatus);
router.post('/:id/comments', protect, addComment);

module.exports = router;
