import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { DataProvider } from './context/DataContext';

import Login from './pages/Login';
import Signup from './pages/Signup';
import HostellerDashboard from './pages/HostellerDashboard';
import DayScholarDashboard from './pages/DayScholarDashboard';
import AdminDashboard from './pages/AdminDashboard';
import WatchmanDashboard from './pages/WatchmanDashboard';

// Protected Route Wrapper
const ProtectedRoute = ({ children, role }) => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" />;
  if (role && user.role !== role) return <Navigate to="/" />;
  return children;
};

function App() {
  return (
    <AuthProvider>
      <DataProvider>
        <Router>
          <div className="page-container">
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />

              <Route path="/hosteller" element={
                <ProtectedRoute role="hosteller">
                  <HostellerDashboard />
                </ProtectedRoute>
              } />

              <Route path="/dayscholar" element={
                <ProtectedRoute role="dayscholar">
                  <DayScholarDashboard />
                </ProtectedRoute>
              } />

              <Route path="/admin" element={
                <ProtectedRoute role="admin">
                  <AdminDashboard />
                </ProtectedRoute>
              } />

              <Route path="/watchman" element={
                <ProtectedRoute role="watchman">
                  <WatchmanDashboard />
                </ProtectedRoute>
              } />

              <Route path="/" element={<Navigate to="/login" />} />
            </Routes>
          </div>
        </Router>
      </DataProvider>
    </AuthProvider>
  );
}

export default App;
