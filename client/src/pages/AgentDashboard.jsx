import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../services/api';
import StatusBadge from '../components/StatusBadge';
import ResolutionReceiptModal from '../components/ResolutionReceiptModal';
import { toast } from 'react-toastify';
import { CheckCircle2, Clock, Eye, AlertCircle, FileCheck2 } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';

const AgentDashboard = () => {
  const [profileData, setProfileData] = useState(null);
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [receiptComplaint, setReceiptComplaint] = useState(null);
  const reduce = useReducedMotion();

  const loadData = async () => {
    try {
      const [profRes, compRes] = await Promise.all([
        API.get('/agent/profile'),
        API.get(`/agent/complaints${statusFilter ? `?status=${statusFilter}` : ''}`),
      ]);
      setProfileData(profRes.data.data);
      setComplaints(compRes.data.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load agent dashboard');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [statusFilter]);

  const handleStatusChange = async (complaintId, newStatus) => {
    try {
      const response = await API.put(`/complaints/${complaintId}/status`, { status: newStatus });
      toast.success(`Status updated to ${newStatus}`);
      loadData();
      if (newStatus === 'Resolved') {
        setReceiptComplaint(response.data.data);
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

  const stats = profileData?.stats || { assigned: 0, pending: 0, resolved: 0 };
  const agent = profileData?.agent;

  const staggerContainer = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.05 } },
  };

  const staggerItem = {
    hidden: { opacity: 0, y: reduce ? 0 : 15 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1] } },
  };

  return (
    <div className="py-5">
      {/* Header */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-5 gap-3">
        <div>
          <h2 className="display-6 fw-bold mb-1 tracking-tight">Agent Workspace</h2>
          <p className="text-muted mb-0">
            Department: <span className="badge bg-dark bg-opacity-10 text-dark me-2">{agent?.department}</span>
            Signed in as <span className="fw-medium">{agent?.user?.name}</span>
          </p>
        </div>
      </div>

      {/* Metrics Cards */}
      <motion.div className="row g-4 mb-5" variants={staggerContainer} initial="hidden" animate="visible">
        <motion.div className="col-md-4" variants={staggerItem}>
          <div className="card border-0 shadow-subtle p-4 bg-white interactive">
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <small className="text-muted fw-bold">Total Assigned</small>
                <h2 className="fw-bold mb-0 mt-1">{stats.assigned}</h2>
              </div>
              <div className="bg-primary bg-opacity-10 text-primary p-3 rounded-circle">
                <AlertCircle size={28} />
              </div>
            </div>
          </div>
        </motion.div>

        <motion.div className="col-md-4" variants={staggerItem}>
          <div className="card border-0 shadow-subtle p-4 bg-white interactive">
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <small className="text-muted fw-bold">Active / Pending</small>
                <h2 className="fw-bold mb-0 mt-1">{stats.pending}</h2>
              </div>
              <div className="bg-warning bg-opacity-10 text-warning p-3 rounded-circle">
                <Clock size={28} />
              </div>
            </div>
          </div>
        </motion.div>

        <motion.div className="col-md-4" variants={staggerItem}>
          <div className="card border-0 shadow-subtle p-4 bg-white interactive">
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <small className="text-muted fw-bold">Resolved Total</small>
                <h2 className="fw-bold mb-0 mt-1">{stats.resolved}</h2>
              </div>
              <div className="bg-success bg-opacity-10 text-success p-3 rounded-circle">
                <CheckCircle2 size={28} />
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>

      {/* Assigned Complaints Table */}
      <motion.div 
        initial={{ opacity: 0, y: reduce ? 0 : 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="card border-0 shadow-subtle p-4"
      >
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 gap-2 border-bottom pb-3">
          <h5 className="fw-bold mb-0">Assigned Complaints</h5>
          <div className="d-flex align-items-center gap-2">
            <select
              className="form-select text-muted bg-light border-0 shadow-none"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Resolved">Resolved</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>
        </div>

        {complaints.length === 0 ? (
          <p className="text-muted py-5 text-center">No assigned complaints found.</p>
        ) : (
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0 border-transparent">
              <thead>
                <tr className="text-muted small">
                  <th className="fw-medium">ID & Date</th>
                  <th className="fw-medium">Client</th>
                  <th className="fw-medium">Category</th>
                  <th className="fw-medium">Status</th>
                  <th className="fw-medium text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {complaints.map((c) => (
                  <tr key={c._id} className="border-bottom">
                    <td className="py-3">
                      <Link to={`/complaints/${c._id}`} className="fw-bold text-dark text-decoration-none d-block hover-text-primary transition">{c.title}</Link>
                      <small className="text-muted d-block mt-1">#{c._id.slice(-6)} • {new Date(c.createdAt).toLocaleDateString()}</small>
                    </td>
                    <td className="py-3">
                      <div className="fw-medium text-dark">{c.createdBy?.name}</div>
                      <small className="text-muted">{c.createdBy?.email}</small>
                    </td>
                    <td className="py-3">
                      <span className="badge bg-light text-secondary border fw-medium">{c.category}</span>
                    </td>
                    <td className="py-3">
                      <StatusBadge status={c.status} />
                    </td>
                    <td className="py-3 text-end">
                      <div className="d-flex align-items-center justify-content-end gap-2">
                        {c.status === 'Pending' && (
                          <button
                            className="btn btn-dark btn-sm rounded-pill px-3 fw-medium"
                            onClick={() => handleStatusChange(c._id, 'In Progress')}
                          >
                            Start Work
                          </button>
                        )}
                        {c.status !== 'Resolved' && c.status !== 'Rejected' && (
                          <button
                            className="btn btn-primary btn-sm rounded-pill px-3 fw-medium"
                            onClick={() => handleStatusChange(c._id, 'Resolved')}
                          >
                            Resolve
                          </button>
                        )}
                        {c.status === 'Resolved' && (
                          <button
                            className="btn btn-light border btn-sm p-2 rounded-circle text-success"
                            title="View Resolution Receipt"
                            onClick={() => setReceiptComplaint(c)}
                          >
                            <FileCheck2 size={16} />
                          </button>
                        )}
                        <Link to={`/complaints/${c._id}`} className="btn btn-light border btn-sm p-2 rounded-circle text-secondary">
                          <Eye size={16} />
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </motion.div>

      {/* Resolution Receipt Modal */}
      {receiptComplaint && (
        <ResolutionReceiptModal
          complaint={receiptComplaint}
          onClose={() => setReceiptComplaint(null)}
        />
      )}
    </div>
  );
};

export default AgentDashboard;
