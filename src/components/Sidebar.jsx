import React, { useState, useEffect } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Sidebar({ onOpenProfile }) {
  const { user, token } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [leaveOpen, setLeaveOpen] = useState(
    location.pathname.startsWith('/leave') || location.pathname === '/holiday-calendar'
  );
  const [attendanceOpen, setAttendanceOpen] = useState(
    location.pathname.startsWith('/attendance')
  );
  const [salaryOpen, setSalaryOpen] = useState(
    location.pathname.startsWith('/salary')
  );
  const [pendingCount, setPendingCount] = useState(0);
  const [engageCount, setEngageCount] = useState(0);

  const firstName = user?.name ? user.name.split(' ')[0] : 'Employee';
  const avatarLetter = firstName.charAt(0).toUpperCase();

  useEffect(() => {
    if (token) {
      fetch('/api/approvals/pending', { headers: { 'Authorization': `Bearer ${token}` } })
        .then(r => r.json())
        .then(d => setPendingCount(d?.totalCount || 0))
        .catch(() => setPendingCount(0));

      fetch('/api/engage', { headers: { 'Authorization': `Bearer ${token}` } })
        .then(r => r.json())
        .then(d => setEngageCount(d?.todayCount || 0))
        .catch(() => setEngageCount(0));
    }
  }, [token, location]);

  return (
    <aside className="greyt-sidebar">
      {/* Brand logo matching SteadyRabbit */}
      <div className="sidebar-brand-box">
        <img
          src="/steadyrabbit-logo.png"
          alt="SteadyRabbit"
          className="sidebar-brand-logo-img"
        />
      </div>

      {/* User Info Bar matching greytHR */}
      <div className="sidebar-user-strip">
        <div className="user-profile-thumb">
          {user?.photo ? (
            <img src={user.photo} alt={firstName} className="sidebar-user-img" />
          ) : (
            avatarLetter
          )}
        </div>
        <div className="user-profile-details">
          <div className="user-greeting">Hi {firstName}</div>
          <button 
            className="user-view-info-btn" 
            onClick={onOpenProfile}
          >
            View My Info
          </button>
        </div>
        <div className="user-gear-icon" onClick={onOpenProfile} title="Edit My Info">⚙</div>
      </div>

      {/* Navigation Tree */}
      <nav className="sidebar-menu-tree">
        <NavLink to="/" end className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
          <span className="menu-icon">🏠</span>
          <span className="menu-label">Home</span>
        </NavLink>

        <NavLink to="/engage" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
          <span className="menu-icon">📢</span>
          <span className="menu-label">Engage</span>
          {engageCount > 0 && (
            <span className="engage-sidebar-badge">🎉 {engageCount}</span>
          )}
        </NavLink>

        {/* To Do with dynamic Manager Approvals Count Badge */}
        <NavLink to="/todo" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
          <span className="menu-icon">📋</span>
          <span className="menu-label">To do</span>
          {pendingCount > 0 && (
            <span className="todo-sidebar-badge">{pendingCount}</span>
          )}
        </NavLink>

        <div className={`sidebar-link ${location.pathname.startsWith('/salary') ? 'parent-active' : ''}`} onClick={() => setSalaryOpen(!salaryOpen)}>
          <span className="menu-icon">💳</span>
          <span className="menu-label">Salary</span>
          <span className="menu-arrow">{salaryOpen ? '▾' : '▸'}</span>
        </div>
        {salaryOpen && (
          <div className="sidebar-submenu">
            <NavLink to="/salary" className={({ isActive }) => `sublink ${isActive ? 'sub-active' : ''}`}>
              Payslips &amp; Salary Docs
            </NavLink>
            <NavLink to="/salary" className="sublink">
              YTD Reports
            </NavLink>
            <NavLink to="/salary" className="sublink">
              IT Statement
            </NavLink>
            <NavLink to="/salary" className="sublink">
              Loan Statement
            </NavLink>
          </div>
        )}

        {/* Leave Menu */}
        <div className={`sidebar-link ${leaveOpen ? 'parent-active' : ''}`} onClick={() => setLeaveOpen(!leaveOpen)}>
          <span className="menu-icon">📅</span>
          <span className="menu-label">Leave</span>
          <span className="menu-arrow">{leaveOpen ? '▾' : '▸'}</span>
        </div>
        {leaveOpen && (
          <div className="sidebar-submenu">
            <NavLink to="/leave/apply" className={({ isActive }) => `sublink ${isActive ? 'sub-active' : ''}`}>
              Leave Apply
            </NavLink>
            <NavLink to="/leave/balances" className={({ isActive }) => `sublink ${isActive ? 'sub-active' : ''}`}>
              Leave Balances
            </NavLink>
            <NavLink to="/leave/calendar" className={({ isActive }) => `sublink ${isActive ? 'sub-active' : ''}`}>
              Leave Calendar
            </NavLink>
            <NavLink to="/holiday-calendar" className={({ isActive }) => `sublink ${isActive ? 'sub-active' : ''}`}>
              Holiday Calendar
            </NavLink>
          </div>
        )}

        {/* Attendance Menu */}
        <div className={`sidebar-link ${attendanceOpen ? 'parent-active' : ''}`} onClick={() => setAttendanceOpen(!attendanceOpen)}>
          <span className="menu-icon">⏱</span>
          <span className="menu-label">Attendance</span>
          <span className="menu-arrow">{attendanceOpen ? '▾' : '▸'}</span>
        </div>
        {attendanceOpen && (
          <div className="sidebar-submenu">
            <NavLink to="/attendance/info" className={({ isActive }) => `sublink ${isActive ? 'sub-active' : ''}`}>
              Attendance Info
            </NavLink>
            <NavLink to="/attendance/regularization" className={({ isActive }) => `sublink ${isActive ? 'sub-active' : ''}`}>
              Regularization & Permission
            </NavLink>
          </div>
        )}

        {/* Document Center */}
        <NavLink to="/documents" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
          <span className="menu-icon">📁</span>
          <span className="menu-label">Document Center</span>
        </NavLink>

        {/* People directory with all 46 employees */}
        <NavLink to="/people" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
          <span className="menu-icon">👥</span>
          <span className="menu-label">People</span>
        </NavLink>

        <div className="sidebar-link disabled-link">
          <span className="menu-icon">ℹ</span>
          <span className="menu-label">Helpdesk</span>
        </div>

        <div className="sidebar-link disabled-link">
          <span className="menu-icon">📑</span>
          <span className="menu-label">Request Hub</span>
        </div>

        <div className="sidebar-link disabled-link">
          <span className="menu-icon">🔄</span>
          <span className="menu-label">Workflow Delegates</span>
        </div>

        {(user?.isAdmin || ['TN-0011', 'SR-0047'].includes(String(user?.employee_id || user?.employeeId || '').toUpperCase())) && (
          <NavLink to="/admin" className={({ isActive }) => `sidebar-link admin-sidebar-link ${isActive ? 'active' : ''}`}>
            <span className="menu-icon">🛡️</span>
            <span className="menu-label">Admin Portal</span>
          </NavLink>
        )}
      </nav>
    </aside>
  );
}

export default Sidebar;
