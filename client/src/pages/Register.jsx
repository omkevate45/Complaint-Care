import React, { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { toast } from 'react-toastify';
import { UserPlus, User, Mail, Lock, Phone, Building } from 'lucide-react';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    role: 'USER',
    department: 'General',
  });

  const { register, loading } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.password) {
      toast.error('Please fill in all required fields');
      return;
    }

    const res = await register(formData);
    if (res.success) {
      toast.success('Registration successful!');
      if (res.user.role === 'ADMIN') navigate('/admin');
      else if (res.user.role === 'AGENT') navigate('/agent');
      else navigate('/dashboard');
    } else {
      toast.error(res.error);
    }
  };

  return (
    <div className="row justify-content-center align-items-center min-vh-75 py-5">
      <div className="col-md-7 col-lg-6">
        <div className="card border-0 shadow-sm p-4 rounded-4">
          <div className="text-center mb-4">
            <div className="bg-primary bg-opacity-10 text-primary rounded-circle mx-auto p-3 mb-2" style={{ width: '56px', height: '56px' }}>
              <UserPlus size={28} />
            </div>
            <h4 className="fw-bold">Create an Account</h4>
            <p className="text-muted small">Register to submit complaints or join as a support agent</p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label fw-semibold">Full Name *</label>
              <div className="input-group">
                <span className="input-group-text bg-light border-end-0">
                  <User size={18} className="text-muted" />
                </span>
                <input
                  type="text"
                  name="name"
                  className="form-control border-start-0 bg-light"
                  placeholder="John Doe"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="mb-3">
              <label className="form-label fw-semibold">Email Address *</label>
              <div className="input-group">
                <span className="input-group-text bg-light border-end-0">
                  <Mail size={18} className="text-muted" />
                </span>
                <input
                  type="email"
                  name="email"
                  className="form-control border-start-0 bg-light"
                  placeholder="name@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="row">
              <div className="col-md-6 mb-3">
                <label className="form-label fw-semibold">Password *</label>
                <div className="input-group">
                  <span className="input-group-text bg-light border-end-0">
                    <Lock size={18} className="text-muted" />
                  </span>
                  <input
                    type="password"
                    name="password"
                    className="form-control border-start-0 bg-light"
                    placeholder="At least 6 chars"
                    value={formData.password}
                    onChange={handleChange}
                    minLength={6}
                    required
                  />
                </div>
              </div>
              <div className="col-md-6 mb-3">
                <label className="form-label fw-semibold">Phone Number</label>
                <div className="input-group">
                  <span className="input-group-text bg-light border-end-0">
                    <Phone size={18} className="text-muted" />
                  </span>
                  <input
                    type="text"
                    name="phone"
                    className="form-control border-start-0 bg-light"
                    placeholder="1234567890"
                    value={formData.phone}
                    onChange={handleChange}
                  />
                </div>
              </div>
            </div>

            <div className="row">
              <div className="col-md-6 mb-3">
                <label className="form-label fw-semibold">Role</label>
                <select name="role" className="form-select bg-light" value={formData.role} onChange={handleChange}>
                  <option value="USER">User (Customer)</option>
                  <option value="AGENT">Support Agent</option>
                </select>
              </div>

              {formData.role === 'AGENT' && (
                <div className="col-md-6 mb-3">
                  <label className="form-label fw-semibold">Department *</label>
                  <div className="input-group">
                    <span className="input-group-text bg-light border-end-0">
                      <Building size={18} className="text-muted" />
                    </span>
                    <select
                      name="department"
                      className="form-select border-start-0 bg-light"
                      value={formData.department}
                      onChange={handleChange}
                    >
                      <option value="Technical">Technical</option>
                      <option value="Billing">Billing</option>
                      <option value="Service">Service</option>
                      <option value="General">General</option>
                    </select>
                  </div>
                </div>
              )}
            </div>

            <button type="submit" className="btn btn-primary w-100 py-2 fw-semibold mt-2" disabled={loading}>
              {loading ? (
                <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
              ) : null}
              Complete Registration
            </button>
          </form>

          <div className="text-center mt-4">
            <p className="text-muted small mb-0">
              Already have an account? <Link to="/login" className="fw-semibold text-primary">Sign In</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
