import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import { isFirebaseConfigured } from './firebase/config';

// Firebase Setup Warning Page
import FirebaseSetupWarning from './pages/FirebaseSetupWarning';

// Open / Auth Pages
import LandingPage from './pages/LandingPage';
import InitialSetup from './pages/InitialSetup';
import AdminLogin from './pages/auth/AdminLogin';
import StudentLogin from './pages/auth/StudentLogin';
import StudentRegister from './pages/auth/StudentRegister';
import PendingApproval from './pages/auth/PendingApproval';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import PendingApprovals from './pages/admin/PendingApprovals';
import UploadAssignment from './pages/admin/UploadAssignment';
import AssignmentList from './pages/admin/AssignmentList';
import SubmissionTracker from './pages/admin/SubmissionTracker';
import StudentManagement from './pages/admin/StudentManagement';

// Student Pages
import StudentDashboard from './pages/student/StudentDashboard';
import AssignmentDetail from './pages/student/AssignmentDetail';
import StudentNotifications from './pages/student/StudentNotifications';

function App() {
  // If Firebase environment credentials are missing, render the Setup Wizard page
  if (!isFirebaseConfigured) {
    return (
      <>
        <FirebaseSetupWarning />
        <ToastContainer
          position="top-right"
          autoClose={5000}
          hideProgressBar={false}
          newestOnTop
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
          theme="light"
        />
      </>
    );
  }

  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/setup" element={<InitialSetup />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/student/login" element={<StudentLogin />} />
          <Route path="/student/register" element={<StudentRegister />} />
          
          {/* Pending Approval / Blocked state routes */}
          <Route path="/pending" element={
            <ProtectedRoute requiredRole="student">
              <PendingApproval />
            </ProtectedRoute>
          } />
          <Route path="/rejected" element={
            <ProtectedRoute requiredRole="student">
              <PendingApproval />
            </ProtectedRoute>
          } />

          {/* Admin Protected Routes */}
          <Route path="/admin/dashboard" element={
            <ProtectedRoute requiredRole="admin">
              <AdminDashboard />
            </ProtectedRoute>
          } />
          <Route path="/admin/approvals" element={
            <ProtectedRoute requiredRole="admin">
              <PendingApprovals />
            </ProtectedRoute>
          } />
          <Route path="/admin/upload" element={
            <ProtectedRoute requiredRole="admin">
              <UploadAssignment />
            </ProtectedRoute>
          } />
          <Route path="/admin/assignments" element={
            <ProtectedRoute requiredRole="admin">
              <AssignmentList />
            </ProtectedRoute>
          } />
          <Route path="/admin/tracker" element={
            <ProtectedRoute requiredRole="admin">
              <SubmissionTracker />
            </ProtectedRoute>
          } />
          <Route path="/admin/students" element={
            <ProtectedRoute requiredRole="admin">
              <StudentManagement />
            </ProtectedRoute>
          } />

          {/* Student Protected Routes */}
          <Route path="/student/dashboard" element={
            <ProtectedRoute requiredRole="student">
              <StudentDashboard />
            </ProtectedRoute>
          } />
          <Route path="/student/assignment/:id" element={
            <ProtectedRoute requiredRole="student">
              <AssignmentDetail />
            </ProtectedRoute>
          } />
          <Route path="/student/notifications" element={
            <ProtectedRoute requiredRole="student">
              <StudentNotifications />
            </ProtectedRoute>
          } />

          {/* Fallback redirect */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        
        {/* Real-time alert notifications */}
        <ToastContainer
          position="top-right"
          autoClose={4000}
          hideProgressBar={false}
          newestOnTop
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
          theme="light"
        />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
