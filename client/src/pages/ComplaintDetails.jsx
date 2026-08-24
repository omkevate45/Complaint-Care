import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import API from '../services/api';
import socket from '../services/socket';
import { AuthContext } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';
import ResolutionReceiptModal from '../components/ResolutionReceiptModal';
import { toast } from 'react-toastify';
import {
  ArrowLeft,
  User,
  Calendar,
  Send,
  MessageCircle,
  Paperclip,
  CheckCircle,
  Clock,
  Star,
  FileCheck2,
  Download,
  Printer,
  ShieldCheck,
} from 'lucide-react';

const ComplaintDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);

  const [complaint, setComplaint] = useState(null);
  const [receiptData, setReceiptData] = useState(null);
  const [showReceiptModal, setShowReceiptModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [commentMsg, setCommentMsg] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        const response = await API.get(`/complaints/${id}`);
        setComplaint(response.data.data);

        // If complaint is resolved, fetch structured receipt data
        if (response.data.data?.status === 'Resolved') {
          try {
            const receiptRes = await API.get(`/complaints/${id}/receipt`);
            setReceiptData(receiptRes.data.data);
          } catch (rErr) {
            // Fallback handled in modal
          }
        }
      } catch (err) {
        toast.error(err.response?.data?.message || 'Failed to load complaint');
      } finally {
        setLoading(false);
      }
    };

    fetchDetails();

    // Socket.io room setup
    socket.connect();
    socket.emit('join_complaint', id);

    const handleCommentAdded = (updatedComplaint) => {
      if (updatedComplaint._id === id) {
        setComplaint(updatedComplaint);
      }
    };

    const handleComplaintUpdated = async (updatedComplaint) => {
      if (updatedComplaint._id === id) {
        setComplaint(updatedComplaint);
        if (updatedComplaint.status === 'Resolved') {
          try {
            const receiptRes = await API.get(`/complaints/${id}/receipt`);
            setReceiptData(receiptRes.data.data);
          } catch (e) {}
        }
      }
    };

    socket.on(`comment_added_${id}`, handleCommentAdded);
    socket.on(`complaint_updated_${id}`, handleComplaintUpdated);

    return () => {
      socket.emit('leave_complaint', id);
      socket.off(`comment_added_${id}`, handleCommentAdded);
      socket.off(`complaint_updated_${id}`, handleComplaintUpdated);
      socket.disconnect();
    };
  }, [id]);

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!commentMsg.trim()) return;

    setSubmittingComment(true);
    try {
      const response = await API.post(`/complaints/${id}/comments`, { message: commentMsg });
      setComplaint(response.data.data);
      setCommentMsg('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to post message');
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleStatusChange = async (newStatus) => {
    try {
      const response = await API.put(`/complaints/${id}/status`, { status: newStatus });
      setComplaint(response.data.data);
      toast.success(`Status updated to ${newStatus}`);

      if (newStatus === 'Resolved') {
        try {
          const receiptRes = await API.get(`/complaints/${id}/receipt`);
          setReceiptData(receiptRes.data.data);
          setShowReceiptModal(true);
        } catch (e) {}
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update status');
    }
  };

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  if (!complaint) {
    return (
      <div className="text-center py-5">
        <h4>Complaint Not Found</h4>
        <button className="btn btn-primary btn-sm mt-2" onClick={() => navigate(-1)}>
          Go Back
        </button>
      </div>
    );
  }

  return (
    <div className="py-4">
      <button
        className="btn btn-link text-decoration-none p-0 mb-3 text-secondary d-flex align-items-center gap-1 d-print-none"
        onClick={() => navigate(-1)}
      >
        <ArrowLeft size={18} />
        <span>Back</span>
      </button>

      <div className="row g-4">
        {/* Main Content */}
        <div className="col-lg-8">
          <div className="card border-0 shadow-sm p-4 rounded-4 mb-4">
            <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-3">
              <div>
                <span className="badge bg-light text-primary border border-primary-subtle me-2 fw-semibold">
                  {complaint.category}
                </span>
                <span className="text-muted small">#{complaint._id.slice(-6)}</span>
              </div>
              <StatusBadge status={complaint.status} />
            </div>

            <h3 className="fw-bold text-dark mb-3">{complaint.title}</h3>
            <p className="text-secondary mb-4" style={{ whiteSpace: 'pre-line' }}>
              {complaint.description}
            </p>

            {/* Attachments */}
            {complaint.attachments && complaint.attachments.length > 0 && (
              <div className="bg-light p-3 rounded-3 mb-4">
                <h6 className="fw-bold mb-2 d-flex align-items-center gap-1">
                  <Paperclip size={16} />
                  <span>Attachments</span>
                </h6>
                <div className="d-flex flex-wrap gap-2">
                  {complaint.attachments.map((att, idx) => (
                    <a
                      key={idx}
                      href={att}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-outline-secondary btn-sm bg-white"
                    >
                      Attachment #{idx + 1}
                    </a>
                  ))}
                </div>
              </div>
            )}

            {/* Agent / Admin Status Control */}
            {(user.role === 'AGENT' || user.role === 'ADMIN') &&
              complaint.status !== 'Resolved' &&
              complaint.status !== 'Rejected' && (
                <div className="p-3 bg-light rounded-3 border d-flex flex-wrap align-items-center justify-content-between gap-2 mb-4">
                  <span className="fw-semibold text-dark">Update Status:</span>
                  <div className="d-flex gap-2">
                    {complaint.status === 'Pending' && (
                      <button
                        className="btn btn-info btn-sm text-dark fw-semibold"
                        onClick={() => handleStatusChange('In Progress')}
                      >
                        Mark In Progress
                      </button>
                    )}
                    <button
                      className="btn btn-success btn-sm fw-semibold"
                      onClick={() => handleStatusChange('Resolved')}
                    >
                      Mark Resolved
                    </button>
                    <button
                      className="btn btn-danger btn-sm fw-semibold"
                      onClick={() => handleStatusChange('Rejected')}
                    >
                      Mark Rejected
                    </button>
                  </div>
                </div>
              )}

            {/* Resolution Banner & Receipt Callout */}
            {complaint.status === 'Resolved' && (
              <div className="card bg-success bg-opacity-10 border border-success border-opacity-25 rounded-4 p-3 p-md-4 mb-4">
                <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
                  <div className="d-flex align-items-center gap-3">
                    <div className="bg-success text-white p-3 rounded-circle d-flex align-items-center justify-content-center">
                      <CheckCircle size={28} />
                    </div>
                    <div>
                      <div className="d-flex align-items-center gap-2">
                        <h5 className="mb-0 fw-bold text-success">Complaint Officially Resolved</h5>
                        <span className="badge bg-success text-white">Verified</span>
                      </div>
                      <p className="text-muted small mb-0 mt-1">
                        Resolved on {new Date(complaint.resolvedAt || complaint.updatedAt).toLocaleDateString()}. An official receipt has been issued.
                      </p>
                    </div>
                  </div>

                  <div className="d-flex flex-wrap align-items-center gap-2">
                    <button
                      type="button"
                      className="btn btn-success d-flex align-items-center gap-2 fw-semibold shadow-sm"
                      onClick={() => setShowReceiptModal(true)}
                    >
                      <FileCheck2 size={18} />
                      <span>View Resolution Receipt</span>
                    </button>
                    {user.role === 'USER' && (
                      <Link
                        to={`/feedback/${complaint._id}`}
                        className="btn btn-outline-success btn-sm d-flex align-items-center gap-1"
                      >
                        <Star size={16} />
                        <span>Leave Feedback</span>
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Timeline & Discussion Chat */}
          <div className="card border-0 shadow-sm p-4 rounded-4">
            <h5 className="fw-bold mb-3 d-flex align-items-center gap-2">
              <MessageCircle size={20} className="text-primary" />
              <span>Communication History & Progress Log</span>
            </h5>

            <div className="discussion-thread mb-4" style={{ maxHeight: '400px', overflowY: 'auto' }}>
              {complaint.comments && complaint.comments.length > 0 ? (
                complaint.comments.map((c, index) => (
                  <div
                    key={index}
                    className={`p-3 rounded-3 mb-3 ${
                      c.senderRole === 'USER'
                        ? 'bg-light border-start border-primary border-3 ms-0 me-4'
                        : 'bg-primary bg-opacity-10 border-start border-info border-3 ms-4 me-0'
                    }`}
                  >
                    <div className="d-flex justify-content-between align-items-center mb-1">
                      <span className="fw-bold small me-2">
                        {c.sender?.name || 'User'}{' '}
                        <span className="badge bg-secondary text-uppercase ms-1 fs-xs">{c.senderRole}</span>
                      </span>
                      <span className="text-muted fs-xs">
                        {new Date(c.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <p className="mb-0 text-dark small">{c.message}</p>
                  </div>
                ))
              ) : (
                <p className="text-muted small text-center py-3">No messages logged yet.</p>
              )}
            </div>

            {/* Send Comment Input */}
            {complaint.status !== 'Resolved' && complaint.status !== 'Rejected' ? (
              <form onSubmit={handleAddComment} className="d-flex gap-2">
                <input
                  type="text"
                  className="form-control bg-light"
                  placeholder="Type a message or progress update..."
                  value={commentMsg}
                  onChange={(e) => setCommentMsg(e.target.value)}
                />
                <button
                  type="submit"
                  className="btn btn-primary d-flex align-items-center gap-1"
                  disabled={submittingComment || !commentMsg.trim()}
                >
                  <Send size={16} />
                  <span>Send</span>
                </button>
              </form>
            ) : (
              <div className="text-muted small text-center py-2 bg-light rounded-3">
                This complaint is closed. Conversation is locked.
              </div>
            )}
          </div>
        </div>

        {/* Sidebar Info */}
        <div className="col-lg-4">
          {/* Resolution Receipt Quick Card */}
          {complaint.status === 'Resolved' && (
            <div className="card border-0 shadow-sm p-4 rounded-4 mb-4 bg-white border-start border-success border-4">
              <div className="d-flex align-items-center gap-2 mb-2">
                <ShieldCheck size={20} className="text-success" />
                <h6 className="fw-bold text-dark mb-0">Proof of Resolution</h6>
              </div>
              <p className="text-muted small mb-3">
                Official certificate with digital verification code and officer stamp.
              </p>
              <button
                type="button"
                className="btn btn-outline-success w-100 d-flex align-items-center justify-content-center gap-2"
                onClick={() => setShowReceiptModal(true)}
              >
                <FileCheck2 size={16} />
                <span>Open Resolution Receipt</span>
              </button>
            </div>
          )}

          <div className="card border-0 shadow-sm p-4 rounded-4 mb-4">
            <h6 className="fw-bold mb-3 border-bottom pb-2">Ticket Info</h6>

            <div className="mb-3">
              <small className="text-muted d-block">Submitted By</small>
              <div className="d-flex align-items-center gap-2 mt-1">
                <User size={18} className="text-primary" />
                <span className="fw-semibold small">{complaint.createdBy?.name}</span>
              </div>
              <small className="text-muted">{complaint.createdBy?.email}</small>
            </div>

            <div className="mb-3">
              <small className="text-muted d-block">Assigned Agent</small>
              {complaint.assignedTo ? (
                <div className="mt-1">
                  <span className="badge bg-info text-dark fw-semibold me-1">
                    {complaint.assignedTo.user?.name || 'Agent'}
                  </span>
                  <small className="text-muted d-block">{complaint.assignedTo.user?.department} Dept</small>
                </div>
              ) : (
                <span className="badge bg-warning text-dark mt-1">Unassigned</span>
              )}
            </div>

            <div className="mb-3">
              <small className="text-muted d-block">Created At</small>
              <div className="d-flex align-items-center gap-1 text-dark small mt-1">
                <Calendar size={14} />
                <span>{new Date(complaint.createdAt).toLocaleString()}</span>
              </div>
            </div>

            {complaint.resolvedAt && (
              <div>
                <small className="text-muted d-block">Resolved At</small>
                <div className="d-flex align-items-center gap-1 text-success small mt-1">
                  <Clock size={14} />
                  <span>{new Date(complaint.resolvedAt).toLocaleString()}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Resolution Receipt Modal */}
      {showReceiptModal && (
        <ResolutionReceiptModal
          complaint={complaint}
          receiptData={receiptData}
          onClose={() => setShowReceiptModal(false)}
        />
      )}
    </div>
  );
};

export default ComplaintDetails;
