import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { ShieldAlert, LogOut, User, LayoutDashboard, PlusCircle } from 'lucide-react';
import { motion } from 'motion/react';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getDashboardPath = () => {
    if (!user) return '/login';
    if (user.role === 'ADMIN') return '/admin';
    if (user.role === 'AGENT') return '/agent';
    return '/dashboard';
  };

  return (
    <nav className="navbar navbar-expand-lg bg-white border-bottom shadow-subtle py-3 sticky-top z-3">
      <div className="container">
        <Link className="navbar-brand d-flex align-items-center gap-2 fw-bold text-dark fs-5 tracking-tight" to="/">
          <div className="bg-dark text-white p-2 rounded-3 d-flex align-items-center justify-content-center">
            <ShieldAlert size={20} strokeWidth={2.5} />
          </div>
          <span>ComplaintCare</span>
        </Link>
        
        <button
          className="navbar-toggler border-0 shadow-none"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarNav"
        >
          <span className="navbar-toggler-icon"></span>
        </button>
        
        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav ms-auto align-items-center gap-3">
            <li className="nav-item">
              <Link className="nav-link fw-medium text-secondary hover-text-dark" to="/">Home</Link>
            </li>
            
            {user ? (
              <>
                <li className="nav-item">
                  <Link className="nav-link fw-medium text-secondary d-flex align-items-center gap-1 hover-text-dark" to={getDashboardPath()}>
                    <LayoutDashboard size={16} />
                    <span>Dashboard</span>
                  </Link>
                </li>
                {user.role === 'USER' && (
                  <li className="nav-item ms-lg-2">
                    <Link className="btn btn-dark btn-sm rounded-pill px-3 d-flex align-items-center gap-2" to="/create-complaint">
                      <PlusCircle size={16} />
                      <span>New Complaint</span>
                    </Link>
                  </li>
                )}
                
                <div className="d-none d-lg-block vr mx-2 text-muted"></div>
                
                <li className="nav-item d-flex align-items-center gap-2 px-3 py-1 bg-light rounded-pill border">
                  <User size={16} className="text-secondary" />
                  <span className="fw-semibold small">{user.name}</span>
                  <span className="badge bg-primary bg-opacity-10 text-primary text-uppercase fs-xs">{user.role}</span>
                </li>
                
                <li className="nav-item ms-lg-2">
                  <motion.button 
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="btn btn-light border btn-sm rounded-pill p-2 text-danger d-flex align-items-center justify-content-center" 
                    onClick={handleLogout}
                    title="Logout"
                  >
                    <LogOut size={16} />
                  </motion.button>
                </li>
              </>
            ) : (
              <div className="d-flex align-items-center gap-2 ms-lg-3">
                <li className="nav-item">
                  <Link className="btn btn-light border rounded-pill px-4 fw-medium" to="/login">Sign In</Link>
                </li>
                <li className="nav-item">
                  <Link className="btn btn-dark rounded-pill px-4 fw-medium" to="/register">Register</Link>
                </li>
              </div>
            )}
          </ul>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
