import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { ComplaintContext } from '../context/ComplaintContext';
import StatusBadge from '../components/StatusBadge';
import ResolutionReceiptModal from '../components/ResolutionReceiptModal';
import API from '../services/api';
import { toast } from 'react-toastify';
import { PlusCircle, Search, Filter, Eye, Trash2, Calendar, FileText, FileCheck2 } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';

const UserDashboard = () => {
  const { complaints, pagination, loading, fetchComplaints } = useContext(ComplaintContext);
  const [statusFilter, setStatusFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  const reduce = useReducedMotion();

  // Selected complaint for receipt modal
  const [receiptComplaint, setReceiptComplaint] = useState(null);

  useEffect(() => {
    fetchComplaints({
      status: statusFilter,
      category: categoryFilter,
      search: searchTerm,
      page,
      limit: 6,
    });
  }, [statusFilter, categoryFilter, searchTerm, page, fetchComplaints]);

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this pending complaint?')) return;
    try {
      await API.delete(`/complaints/${id}`);
      toast.success('Complaint deleted successfully');
      fetchComplaints({ status: statusFilter, category: categoryFilter, search: searchTerm, page });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete complaint');
    }
  };

  const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.05 },
    },
  };

  const staggerItem = {
    hidden: { opacity: 0, y: reduce ? 0 : 15 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1] },
    },
  };

  return (
    <div className="py-5">
      {/* Header */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-5 gap-3">
        <div>
          <h2 className="display-6 fw-bold mb-1 tracking-tight">My Complaints</h2>
          <p className="text-muted mb-0">Track, manage, and download resolution receipts</p>
        </div>
        <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}>
          <Link to="/create-complaint" className="btn btn-dark rounded-pill px-4 py-2 d-flex align-items-center gap-2 shadow-subtle">
            <PlusCircle size={18} />
            <span className="fw-medium">New Complaint</span>
          </Link>
        </motion.div>
      </div>

      {/* Filter Bar */}
      <div className="card p-3 mb-5 border-0 shadow-subtle">
        <div className="row g-3 align-items-center">
          <div className="col-md-4">
            <div className="input-group">
              <span className="input-group-text bg-white border-end-0">
                <Search size={18} className="text-muted" />
              </span>
              <input
                type="text"
                className="form-control border-start-0 ps-0"
                placeholder="Search complaints..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setPage(1);
                }}
              />
            </div>
          </div>
          <div className="col-md-4">
            <div className="input-group">
              <span className="input-group-text bg-white border-end-0">
                <Filter size={18} className="text-muted" />
              </span>
              <select
                className="form-select border-start-0 ps-0 text-muted"
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
              >
                <option value="">All Statuses</option>
                <option value="Pending">Pending</option>
                <option value="In Progress">In Progress</option>
                <option value="Resolved">Resolved</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>
          </div>
          <div className="col-md-4">
            <select
              className="form-select text-muted"
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="">All Categories</option>
              <option value="Technical">Technical</option>
              <option value="Billing">Billing</option>
              <option value="Service">Service</option>
              <option value="General">General</option>
              <option value="Security">Security</option>
              <option value="Other">Other</option>
            </select>
          </div>
        </div>
      </div>

      {/* Complaints Grid/List */}
      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      ) : complaints.length === 0 ? (
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center py-5 card border-0 shadow-subtle p-5"
        >
          <div className="bg-light rounded-circle d-inline-flex p-4 mb-4">
            <FileText size={48} className="text-muted" />
          </div>
          <h5 className="fw-bold mb-2">No Complaints Found</h5>
          <p className="text-muted small mb-4" style={{ maxWidth: '40ch', margin: '0 auto' }}>
            You haven't submitted any complaints matching your criteria yet. Your active issues will appear here.
          </p>
          <Link to="/create-complaint" className="btn btn-outline-dark rounded-pill mx-auto">
            Submit Your First Complaint
          </Link>
        </motion.div>
      ) : (
        <motion.div 
          className="row g-4"
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
        >
          {complaints.map((c) => (
            <motion.div key={c._id} className="col-md-6 col-lg-4" variants={staggerItem}>
              <div className="card interactive h-100 p-1">
                <div className="card-body d-flex flex-column p-4">
                  <div className="d-flex justify-content-between align-items-start mb-4">
                    <span className="badge bg-light text-secondary border fw-medium px-2 py-1">
                      {c.category}
                    </span>
                    <StatusBadge status={c.status} />
                  </div>
                  
                  <h5 className="card-title fw-bold text-truncate mb-2" title={c.title}>
                    {c.title}
                  </h5>
                  
                  <p className="card-text text-muted small text-clamp-2 mb-4">
                    {c.description}
                  </p>
                  
                  <div className="mt-auto pt-3 border-top d-flex justify-content-between align-items-center">
                    <div className="d-flex align-items-center gap-1 text-muted fs-xs fw-medium">
                      <Calendar size={14} />
                      <span>{new Date(c.createdAt).toLocaleDateString()}</span>
                    </div>
                    <div className="d-flex align-items-center gap-2">
                      {c.status === 'Pending' && (
                        <button
                          className="btn btn-light text-danger btn-sm p-2 rounded-circle hover-shadow"
                          title="Delete Complaint"
                          onClick={() => handleDelete(c._id)}
                        >
                          <Trash2 size={16} />
                        </button>
                      )}
                      {c.status === 'Resolved' && (
                        <button
                          className="btn btn-light text-success btn-sm p-2 rounded-circle hover-shadow"
                          title="View Official Resolution Receipt"
                          onClick={() => setReceiptComplaint(c)}
                        >
                          <FileCheck2 size={16} />
                        </button>
                      )}
                      <Link to={`/complaints/${c._id}`} className="btn btn-primary btn-sm rounded-pill px-3 fw-medium">
                        View
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      )}

      {/* Pagination */}
      {pagination.pages > 1 && (
        <div className="d-flex justify-content-center mt-5">
          <nav>
            <ul className="pagination pagination-sm gap-2">
              <li className={`page-item ${page === 1 ? 'disabled' : ''}`}>
                <button className="page-link rounded-pill border-0 text-dark" onClick={() => setPage(page - 1)}>
                  &larr; Prev
                </button>
              </li>
              {[...Array(pagination.pages)].map((_, idx) => (
                <li key={idx + 1} className="page-item">
                  <button 
                    className={`page-link rounded-circle border-0 ${page === idx + 1 ? 'bg-dark text-white shadow-sm' : 'text-dark bg-light'}`}
                    style={{ width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                    onClick={() => setPage(idx + 1)}
                  >
                    {idx + 1}
                  </button>
                </li>
              ))}
              <li className={`page-item ${page === pagination.pages ? 'disabled' : ''}`}>
                <button className="page-link rounded-pill border-0 text-dark" onClick={() => setPage(page + 1)}>
                  Next &rarr;
                </button>
              </li>
            </ul>
          </nav>
        </div>
      )}

      {/* Receipt Modal */}
      {receiptComplaint && (
        <ResolutionReceiptModal
          complaint={receiptComplaint}
          onClose={() => setReceiptComplaint(null)}
        />
      )}
    </div>
  );
};

export default UserDashboard;
