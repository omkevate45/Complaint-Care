import React, { useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { ShieldCheck, MessageSquare, Clock, CheckCircle2, ArrowRight, LayoutDashboard, Zap } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';

const Home = () => {
  const { user } = useContext(AuthContext);
  const reduce = useReducedMotion();

  const getDashboardPath = () => {
    if (!user) return '/login';
    if (user.role === 'ADMIN') return '/admin';
    if (user.role === 'AGENT') return '/agent';
    return '/dashboard';
  };

  // Stagger animation for the Bento Grid
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.08,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: reduce ? 0 : 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] },
    },
  };

  return (
    <div className="py-5 overflow-hidden">
      {/* Hero Section - Asymmetrical Split */}
      <div className="row align-items-center min-vh-75 pt-5 pb-5">
        <div className="col-lg-6 mb-5 mb-lg-0 pe-lg-5">
          <motion.div 
            initial={{ opacity: 0, x: reduce ? 0 : -30 }} 
            animate={{ opacity: 1, x: 0 }} 
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="d-inline-flex align-items-center gap-2 px-3 py-2 rounded-pill bg-white border shadow-sm mb-4">
              <Zap size={16} className="text-warning" />
              <span className="fs-xs fw-bold text-uppercase tracking-wider">Fast & Transparent</span>
            </div>
            
            <h1 className="display-3 fw-bold mb-4 text-dark" style={{ lineHeight: 1.1 }}>
              Resolve issues faster than ever before.
            </h1>
            
            <p className="lead text-secondary mb-5" style={{ maxWidth: '32ch' }}>
              Register complaints, track real-time resolution status, and chat directly with dedicated agents in one clean interface.
            </p>
            
            <div className="d-flex flex-wrap gap-3">
              {user ? (
                <Link to={getDashboardPath()} className="btn btn-primary btn-lg rounded-pill px-4 d-flex align-items-center gap-2 shadow-subtle">
                  <LayoutDashboard size={20} />
                  <span>Enter Dashboard</span>
                </Link>
              ) : (
                <>
                  <Link to="/register" className="btn btn-primary btn-lg rounded-pill px-4 d-flex align-items-center gap-2 shadow-subtle">
                    <span>Get Started</span>
                    <ArrowRight size={18} />
                  </Link>
                  <Link to="/login" className="btn btn-light border btn-lg rounded-pill px-4">
                    Sign In
                  </Link>
                </>
              )}
            </div>
          </motion.div>
        </div>

        {/* Hero Visual - Premium Mockup Style */}
        <div className="col-lg-6">
          <motion.div 
            initial={{ opacity: 0, scale: reduce ? 1 : 0.95 }} 
            animate={{ opacity: 1, scale: 1 }} 
            transition={{ duration: 0.8, delay: 0.1, ease: [0.23, 1, 0.32, 1] }}
            className="position-relative"
          >
            <div className="bg-white p-4 rounded-4 shadow-hover border position-relative z-1">
              <div className="d-flex align-items-center justify-content-between mb-4 pb-3 border-bottom">
                <div>
                  <h5 className="fw-bold mb-1">Active Ticket #892</h5>
                  <span className="badge bg-success bg-opacity-10 text-success">In Progress</span>
                </div>
                <div className="text-end">
                  <small className="text-muted d-block">Assigned to</small>
                  <span className="fw-semibold">Tech Support</span>
                </div>
              </div>
              
              <div className="d-flex flex-column gap-3">
                <div className="bg-light p-3 rounded-3 ms-auto" style={{ maxWidth: '80%' }}>
                  <p className="mb-0 small text-secondary">My server is throwing a 500 error when I try to upload a file.</p>
                </div>
                <div className="bg-primary bg-opacity-10 p-3 rounded-3 me-auto" style={{ maxWidth: '80%' }}>
                  <p className="mb-0 small text-primary fw-medium">We're looking into this immediately. Can you share the file size?</p>
                </div>
              </div>
            </div>
            
            {/* Decorative background element */}
            <div className="position-absolute bg-primary bg-opacity-10 rounded-circle w-100 h-100 top-0 start-50 translate-middle-x z-0" style={{ filter: 'blur(40px)', transform: 'scale(1.2)' }}></div>
          </motion.div>
        </div>
      </div>

      {/* Bento Grid Section */}
      <div className="py-5 mt-4">
        <div className="mb-5">
          <h2 className="display-6 fw-bold">How it works</h2>
        </div>
        
        <motion.div 
          className="row g-4"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
        >
          {/* Large Cell */}
          <motion.div className="col-lg-8" variants={itemVariants}>
            <div className="bento-card">
              <div>
                <div className="bento-icon-wrapper bg-primary bg-opacity-10 text-primary">
                  <ShieldCheck size={24} />
                </div>
                <h4 className="fw-bold mb-3">1. Secure Submission</h4>
                <p className="text-secondary mb-0" style={{ maxWidth: '40ch' }}>
                  Register your issue with full context. Upload screenshots, categorize the problem, and securely transmit it to the correct department instantly.
                </p>
              </div>
            </div>
          </motion.div>

          {/* Small Cell */}
          <motion.div className="col-md-6 col-lg-4" variants={itemVariants}>
            <div className="bento-card bg-light border-0">
              <div>
                <div className="bento-icon-wrapper bg-white text-dark shadow-sm">
                  <Clock size={24} />
                </div>
                <h4 className="fw-bold mb-3">2. Real-time Tracking</h4>
                <p className="text-secondary mb-0">
                  No more guessing. Watch your ticket move from Pending to In Progress.
                </p>
              </div>
            </div>
          </motion.div>

          {/* Small Cell */}
          <motion.div className="col-md-6 col-lg-4" variants={itemVariants}>
            <div className="bento-card bg-dark text-white border-0">
              <div>
                <div className="bento-icon-wrapper bg-white bg-opacity-10 text-white">
                  <MessageSquare size={24} />
                </div>
                <h4 className="fw-bold mb-3 text-white">3. Direct Chat</h4>
                <p className="text-white-50 mb-0">
                  Talk directly to the agent assigned to your case inside the ticket timeline.
                </p>
              </div>
            </div>
          </motion.div>

          {/* Large Cell */}
          <motion.div className="col-lg-8" variants={itemVariants}>
            <div className="bento-card">
              <div>
                <div className="bento-icon-wrapper bg-success bg-opacity-10 text-success">
                  <CheckCircle2 size={24} />
                </div>
                <h4 className="fw-bold mb-3">4. Resolution & Feedback</h4>
                <p className="text-secondary mb-0" style={{ maxWidth: '40ch' }}>
                  Once resolved, mark it complete and rate your agent. We use this data to constantly improve our resolution times.
                </p>
              </div>
            </div>
          </motion.div>

        </motion.div>
      </div>
    </div>
  );
};

export default Home;

