import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { AuthProvider } from './context/AuthContext';
import { ComplaintProvider } from './context/ComplaintContext';

import Navbar from './components/Navbar';
import Footer from './components/Footer';
import PrivateRoute from './components/PrivateRoute';
import RoleRoute from './components/RoleRoute';

import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import UserDashboard from './pages/UserDashboard';
import CreateComplaint from './pages/CreateComplaint';
import ComplaintDetails from './pages/ComplaintDetails';
import AgentDashboard from './pages/AgentDashboard';
import AdminDashboard from './pages/AdminDashboard';
import FeedbackPage from './pages/FeedbackPage';
import PrivacyPolicy from './pages/PrivacyPolicy';

function App() {
  return (
    <AuthProvider>
      <ComplaintProvider>
        <Router>
          <div className="d-flex flex-column min-vh-100 bg-light">
            <Navbar />
            <main className="container flex-grow-1">
              <Routes>
                {/* Public Routes */}
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/privacy" element={<PrivacyPolicy />} />

                {/* User Scoped Routes */}
                <Route
                  path="/dashboard"
                  element={
                    <RoleRoute allowedRoles={['USER']}>
                      <UserDashboard />
                    </RoleRoute>
                  }
                />
                <Route
                  path="/create-complaint"
                  element={
                    <RoleRoute allowedRoles={['USER']}>
                      <CreateComplaint />
                    </RoleRoute>
                  }
                />
                <Route
                  path="/feedback/:complaintId"
                  element={
                    <RoleRoute allowedRoles={['USER']}>
                      <FeedbackPage />
                    </RoleRoute>
                  }
                />

                {/* Shared Details View Route */}
                <Route
                  path="/complaints/:id"
                  element={
                    <PrivateRoute>
                      <ComplaintDetails />
                    </PrivateRoute>
                  }
                />

                {/* Agent Scoped Routes */}
                <Route
                  path="/agent"
                  element={
                    <RoleRoute allowedRoles={['AGENT']}>
                      <AgentDashboard />
                    </RoleRoute>
                  }
                />

                {/* Admin Scoped Routes */}
                <Route
                  path="/admin"
                  element={
                    <RoleRoute allowedRoles={['ADMIN']}>
                      <AdminDashboard />
                    </RoleRoute>
                  }
                />
              </Routes>
            </main>
            <Footer />
            <ToastContainer position="top-right" autoClose={3000} />
          </div>
        </Router>
      </ComplaintProvider>
    </AuthProvider>
  );
}

export default App;
