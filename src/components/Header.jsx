import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';

function Header() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [showNotifs, setShowNotifs] = useState(false);
  const [engageEvents, setEngageEvents] = useState([]);
  const [pendingCount, setPendingCount] = useState(0);

  useEffect(() => {
    if (!token) return;
    fetch('/api/engage', { headers: { 'Authorization': `Bearer ${token}` } })
      .then(r => r.json())
      .then(d => setEngageEvents(d?.today || []))
      .catch(() => setEngageEvents([]));

    fetch('/api/approvals/pending', { headers: { 'Authorization': `Bearer ${token}` } })
      .then(r => r.json())
      .then(d => setPendingCount(d?.totalCount || 0))
      .catch(() => setPendingCount(0));
  }, [token, location.pathname]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getPageTitle = () => {
    const p = location.pathname;
    if (p === '/' || p === '/dashboard') return 'Home';
    if (p.startsWith('/engage')) return 'Engage';
    if (p.startsWith('/todo')) return 'To do';
    if (p.startsWith('/salary')) return 'Salary';
    if (p.startsWith('/leave/apply')) return 'Leave Apply';
    if (p.startsWith('/leave/balances')) return 'Leave Balances';
    if (p.startsWith('/leave/calendar')) return 'Leave Calendar';
    if (p.startsWith('/holiday-calendar')) return 'Holiday Calendar';
    if (p.startsWith('/attendance/info')) return 'Attendance Info';
    if (p.startsWith('/attendance/regularization')) return 'Regularization & Permission';
    if (p.startsWith('/documents')) return 'Document Center';
    if (p.startsWith('/people')) return 'People';
    return 'Home';
  };

  const totalAlerts = engageEvents.length + pendingCount;

  return (
    <header className="app-header">
      <div className="header-left">
        <span className="material-icons-outlined header-icon">home</span>
        <span className="header-title">{getPageTitle()}</span>
      </div>
      <div className="header-right">
        <span className="header-link" onClick={() => navigate('/leave/apply')}>Quick Links ▾</span>

        <div className="notif-bell-wrapper">
          <button
            type="button"
            className="notif-bell-btn"
            title="Notifications"
            onClick={() => setShowNotifs(!showNotifs)}
          >
            <span className="material-icons-outlined header-icon">notifications_none</span>
            {totalAlerts > 0 && <span className="notif-count-dot">{totalAlerts}</span>}
          </button>

          {showNotifs && (
            <div className="notif-dropdown-panel">
              <div className="notif-panel-header">
                <strong>Notifications ({totalAlerts})</strong>
                <button type="button" onClick={() => setShowNotifs(false)}>✕</button>
              </div>
              <div className="notif-panel-body">
                {totalAlerts === 0 ? (
                  <div className="notif-empty">No new notifications today.</div>
                ) : (
                  <>
                    {engageEvents.map(ev => (
                      <div
                        key={ev.event_id}
                        className="notif-item"
                        onClick={() => { setShowNotifs(false); navigate('/engage'); }}
                      >
                        <span className="notif-emoji">{ev.type === 'birthday' ? '🎂' : '🏆'}</span>
                        <div>
                          <div className="notif-item-title">{ev.title}</div>
                          <div className="notif-item-sub">{ev.description}</div>
                        </div>
                      </div>
                    ))}
                    {pendingCount > 0 && (
                      <div
                        className="notif-item"
                        onClick={() => { setShowNotifs(false); navigate('/todo'); }}
                      >
                        <span className="notif-emoji">📋</span>
                        <div>
                          <div className="notif-item-title">{pendingCount} Pending Approval(s)</div>
                          <div className="notif-item-sub">Click to review pending leaves &amp; regularizations</div>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          )}
        </div>

        <span
          className="material-icons-outlined header-icon"
          title="Logout"
          onClick={handleLogout}
          style={{ cursor: 'pointer' }}
        >
          power_settings_new
        </span>
      </div>
    </header>
  );
}

export default Header;
