import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../services/api';
import StatusBadge from '../components/StatusBadge';
import { toast } from 'react-toastify';
import {
  Users,
  UserCheck,
  FileText,
  Clock,
  Star,
  UserPlus,
  Eye,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

const COLORS = ['#0d6efd', '#ffc107', '#198754', '#dc3545', '#6c757d', '#0dcaf0'];

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [agents, setAgents] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('analytics');

  // Modal / Assignment state
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [selectedAgentId, setSelectedAgentId] = useState('');

  const loadAdminData = async () => {
    try {
      const [analyticsRes, usersRes, agentsRes, complaintsRes] = await Promise.all([
        API.get('/admin/analytics'),
        API.get('/admin/users'),
        API.get('/admin/agents'),
        API.get('/complaints?limit=100'),
      ]);
      setStats(analyticsRes.data.data);
      setUsers(usersRes.data.data);
      setAgents(agentsRes.data.data);
      setComplaints(complaintsRes.data.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load admin data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const handleAssignAgent = async (e) => {
    e.preventDefault();
    if (!selectedComplaint || !selectedAgentId) return;

    try {
      await API.put(`/admin/complaints/${selectedComplaint._id}/assign`, {
        agentId: selectedAgentId,
      });
      toast.success('Agent assigned successfully!');
      setSelectedComplaint(null);
      loadAdminData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Assignment failed');
    }
  };

  const handleRoleChange = async (userId, newRole) => {
    const department = newRole === 'AGENT' ? prompt('Enter agent department:', 'Technical') || 'General' : undefined;
    try {
      await API.put(`/admin/users/${userId}/role`, { role: newRole, department });
      toast.success('User role updated');
      loadAdminData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update role');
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

  const counts = stats?.counts || {};
  const statusPieData = [
    { name: 'Pending', value: counts.pending || 0 },
    { name: 'In Progress', value: counts.inProgress || 0 },
    { name: 'Resolved', value: counts.resolved || 0 },
    { name: 'Rejected', value: counts.rejected || 0 },
  ];

  return (
    <div className="py-5">
      {/* Header */}
      <div className="d-flex justify-content-between align-items-center mb-5">
        <div>
          <h2 className="display-6 fw-bold mb-1 tracking-tight">System Admin</h2>
          <p className="text-muted mb-0">System metrics, user management, and agent workload</p>
        </div>
      </div>

      {/* Analytics Metric Cards */}
      <div className="row g-4 mb-5">
        <div className="col-md-2 col-6">
          <div className="card border-0 shadow-subtle p-3 rounded-4 text-center bg-white interactive">
            <Users size={24} className="text-primary mx-auto mb-2" />
            <small className="text-muted text-uppercase fs-xs fw-bold">Users</small>
            <h4 className="fw-bold mb-0 mt-1">{counts.users}</h4>
          </div>
        </div>
        <div className="col-md-2 col-6">
          <div className="card border-0 shadow-subtle p-3 rounded-4 text-center bg-white interactive">
            <UserCheck size={24} className="text-info mx-auto mb-2" />
            <small className="text-muted text-uppercase fs-xs fw-bold">Agents</small>
            <h4 className="fw-bold mb-0 mt-1">{counts.agents}</h4>
          </div>
        </div>
        <div className="col-md-2 col-6">
          <div className="card border-0 shadow-subtle p-3 rounded-4 text-center bg-white interactive">
            <FileText size={24} className="text-secondary mx-auto mb-2" />
            <small className="text-muted text-uppercase fs-xs fw-bold">Complaints</small>
            <h4 className="fw-bold mb-0 mt-1">{counts.complaints}</h4>
          </div>
        </div>
        <div className="col-md-2 col-6">
          <div className="card border-0 shadow-subtle p-3 rounded-4 text-center bg-white interactive">
            <Clock size={24} className="text-warning mx-auto mb-2" />
            <small className="text-muted text-uppercase fs-xs fw-bold">Avg Res (h)</small>
            <h4 className="fw-bold mb-0 mt-1">{stats?.avgResolutionHours || 0}</h4>
          </div>
        </div>
        <div className="col-md-2 col-6">
          <div className="card border-0 shadow-subtle p-3 rounded-4 text-center bg-white interactive">
            <Star size={24} className="text-success mx-auto mb-2" />
            <small className="text-muted text-uppercase fs-xs fw-bold">Avg Rating</small>
            <h4 className="fw-bold mb-0 mt-1">{stats?.averageRating || 0} / 5</h4>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <ul className="nav nav-tabs mb-4">
        <li className="nav-item">
          <button
            className={`nav-link ${activeTab === 'analytics' ? 'active fw-bold' : ''}`}
            onClick={() => setActiveTab('analytics')}
          >
            Analytics & Charts
          </button>
        </li>
        <li className="nav-item">
          <button
            className={`nav-link ${activeTab === 'complaints' ? 'active fw-bold' : ''}`}
            onClick={() => setActiveTab('complaints')}
          >
            Complaint Assignments ({complaints.length})
          </button>
        </li>
        <li className="nav-item">
          <button
            className={`nav-link ${activeTab === 'users' ? 'active fw-bold' : ''}`}
            onClick={() => setActiveTab('users')}
          >
            User & Agent Management
          </button>
        </li>
      </ul>

      {/* TAB 1: ANALYTICS */}
      {activeTab === 'analytics' && (
        <div className="row g-4">
          <div className="col-md-6">
            <div className="card border-0 shadow-subtle p-4 rounded-4 h-100 bg-white">
              <h5 className="fw-bold mb-4">Status Breakdown</h5>
              <div style={{ width: '100%', height: 260 }}>
                <ResponsiveContainer>
                  <PieChart>
                    <Pie
                      data={statusPieData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      label
                    >
                      {statusPieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="col-md-6">
            <div className="card border-0 shadow-subtle p-4 rounded-4 h-100 bg-white">
              <h5 className="fw-bold mb-4">Complaints by Category</h5>
              <div style={{ width: '100%', height: 260 }}>
                <ResponsiveContainer>
                  <BarChart data={stats?.categoryStats || []}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.3} />
                    <XAxis dataKey="category" axisLine={false} tickLine={false} />
                    <YAxis axisLine={false} tickLine={false} />
                    <Tooltip cursor={{fill: 'rgba(0,0,0,0.05)'}} />
                    <Bar dataKey="count" fill="var(--bs-primary)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: COMPLAINT ASSIGNMENT TABLE */}
      {activeTab === 'complaints' && (
        <div className="card border-0 shadow-sm rounded-4 p-4">
          <div className="table-responsive">
            <table className="table table-hover align-middle">
              <thead className="table-light">
                <tr>
                  <th>ID</th>
                  <th>Title</th>
                  <th>Submitted By</th>
                  <th>Category</th>
                  <th>Status</th>
                  <th>Assigned Agent</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {complaints.map((c) => (
                  <tr key={c._id}>
                    <td className="fw-semibold small">#{c._id.slice(-6)}</td>
                    <td className="fw-bold">{c.title}</td>
                    <td>{c.createdBy?.name}</td>
                    <td><span className="badge bg-light text-primary border">{c.category}</span></td>
                    <td><StatusBadge status={c.status} /></td>
                    <td>
                      {c.assignedTo ? (
                        <span className="badge bg-info text-dark">
                          {c.assignedTo.user?.name || 'Agent'} ({c.assignedTo.user?.department})
                        </span>
                      ) : (
                        <span className="badge bg-secondary">Unassigned</span>
                      )}
                    </td>
                    <td>
                      <div className="d-flex gap-2">
                        <Link to={`/complaints/${c._id}`} className="btn btn-outline-primary btn-sm">
                          <Eye size={14} />
                        </Link>
                        <button
                          className="btn btn-primary btn-sm"
                          onClick={() => {
                            setSelectedComplaint(c);
                            setSelectedAgentId(c.assignedTo?._id || '');
                          }}
                        >
                          Assign Agent
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: USER / AGENT MANAGEMENT */}
      {activeTab === 'users' && (
        <div className="row g-4">
          <div className="col-md-6">
            <div className="card border-0 shadow-sm p-4 rounded-4">
              <h5 className="fw-bold mb-3">All Users</h5>
              <div className="table-responsive" style={{ maxHeight: '400px', overflowY: 'auto' }}>
                <table className="table table-sm table-hover align-middle">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Role</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u) => (
                      <tr key={u._id}>
                        <td>{u.name}</td>
                        <td className="small text-muted">{u.email}</td>
                        <td><span className="badge bg-secondary text-uppercase">{u.role}</span></td>
                        <td>
                          {u.role !== 'ADMIN' && (
                            <button
                              className="btn btn-outline-primary btn-xs ms-1 py-0 fs-xs"
                              onClick={() => handleRoleChange(u._id, u.role === 'USER' ? 'AGENT' : 'USER')}
                            >
                              Toggle Agent
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div className="col-md-6">
            <div className="card border-0 shadow-sm p-4 rounded-4">
              <h5 className="fw-bold mb-3">Agents & Workload</h5>
              <div className="table-responsive" style={{ maxHeight: '400px', overflowY: 'auto' }}>
                <table className="table table-sm table-hover align-middle">
                  <thead>
                    <tr>
                      <th>Agent Name</th>
                      <th>Department</th>
                      <th>Active Workload</th>
                      <th>Resolved</th>
                    </tr>
                  </thead>
                  <tbody>
                    {agents.map((a) => (
                      <tr key={a._id}>
                        <td className="fw-bold">{a.user?.name}</td>
                        <td><span className="badge bg-light text-primary border">{a.department}</span></td>
                        <td><span className="badge bg-warning text-dark me-1">{a.activeWorkload} active</span></td>
                        <td><span className="badge bg-success">{a.resolvedTotal} resolved</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ASSIGNMENT MODAL */}
      {selectedComplaint && (
        <div className="modal d-block bg-dark bg-opacity-50" tabIndex="-1">
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content rounded-4 border-0 p-3">
              <div className="modal-header border-0 pb-0">
                <h5 className="modal-title fw-bold">Assign Agent to Ticket #{selectedComplaint._id.slice(-6)}</h5>
                <button type="button" className="btn-close" onClick={() => setSelectedComplaint(null)}></button>
              </div>
              <form onSubmit={handleAssignAgent}>
                <div className="modal-body">
                  <p className="text-muted small">Complaint Title: <strong>{selectedComplaint.title}</strong></p>
                  <div className="mb-3">
                    <label className="form-label fw-semibold">Select Support Agent</label>
                    <select
                      className="form-select bg-light"
                      value={selectedAgentId}
                      onChange={(e) => setSelectedAgentId(e.target.value)}
                      required
                    >
                      <option value="">-- Choose Agent --</option>
                      {agents.map((a) => (
                        <option key={a._id} value={a._id}>
                          {a.user?.name} ({a.department} Dept) — {a.activeWorkload} active tasks
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="modal-footer border-0 pt-0">
                  <button type="button" className="btn btn-light" onClick={() => setSelectedComplaint(null)}>Cancel</button>
                  <button type="submit" className="btn btn-primary">Confirm Assignment</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
