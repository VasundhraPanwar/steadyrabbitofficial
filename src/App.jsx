import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import SetPassword from './pages/SetPassword';
import Dashboard from './pages/Dashboard';
import Engage from './pages/Engage';
import ToDo from './pages/ToDo';
import LeaveApply from './pages/LeaveApply';
import LeaveBalances from './pages/LeaveBalances';
import LeaveHistory from './pages/LeaveHistory';
import LeaveCalendar from './pages/LeaveCalendar';
import HolidayCalendar from './pages/HolidayCalendar';
import AttendanceInfo from './pages/AttendanceInfo';
import Regularization from './pages/Regularization';
import DocumentCenter from './pages/DocumentCenter';
import Salary from './pages/Salary';
import People from './pages/People';
import AdminPortal from './pages/AdminPortal';
import Layout from './components/Layout';

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading-screen"><div className="spinner"></div></div>;
  if (!user) return <Navigate to="/login" />;
  return children;
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/set-password" element={<SetPassword />} />
          <Route path="/admin" element={
            <ProtectedRoute>
              <AdminPortal />
            </ProtectedRoute>
          } />
          <Route path="/" element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }>
            <Route index element={<Dashboard />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="engage" element={<Engage />} />
            <Route path="todo" element={<ToDo />} />
            
            {/* Leave Routes */}
            <Route path="leave/apply" element={<LeaveApply />} />
            <Route path="leave/balances" element={<LeaveBalances />} />
            <Route path="leave/history" element={<LeaveHistory />} />
            <Route path="leave/calendar" element={<LeaveCalendar />} />
            <Route path="holiday-calendar" element={<HolidayCalendar />} />

            {/* Attendance & Regularization Routes */}
            <Route path="attendance/info" element={<AttendanceInfo />} />
            <Route path="attendance/regularization" element={<Regularization />} />

            {/* Document Center & Salary Routes */}
            <Route path="documents" element={<DocumentCenter />} />
            <Route path="salary" element={<Salary />} />

            {/* People Directory Route */}
            <Route path="people" element={<People />} />
          </Route>
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
