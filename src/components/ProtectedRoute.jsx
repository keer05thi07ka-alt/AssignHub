import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children, requiredRole }) => {
  const { user, profile, loading } = useAuth();

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner" />
        <p>Loading AssignHub…</p>
      </div>
    );
  }

  if (!user) return <Navigate to="/" replace />;

  if (requiredRole === 'admin' && profile?.role !== 'admin') {
    return <Navigate to="/student/dashboard" replace />;
  }

  if (requiredRole === 'student') {
    if (profile?.role !== 'student') return <Navigate to="/admin/dashboard" replace />;
    if (profile?.status === 'pending') return <Navigate to="/pending" replace />;
    if (profile?.status === 'rejected') return <Navigate to="/rejected" replace />;
  }

  return children;
};

export default ProtectedRoute;
