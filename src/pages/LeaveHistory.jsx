import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

function LeaveHistory() {
  const { token } = useAuth();
  const [requests, setRequests] = useState([]);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    const url = filter === 'all' ? '/api/leave/requests' : `/api/leave/requests?status=${filter}`;
    fetch(url, { headers: { 'Authorization': `Bearer ${token}` } })
      .then(r => r.json())
      .then(d => setRequests(d));
  }, [token, filter]);

  const getStatusClass = (status) => {
    switch (status) {
      case 'Approved': return 'status-approved';
      case 'Rejected': return 'status-rejected';
      case 'Pending': return 'status-pending';
      default: return '';
    }
  };

  return (
    <div className="leave-page">
      <div className="page-header">
        <span className="material-icons-outlined page-icon">history</span>
        <h2>Leave History</h2>
      </div>

      <div className="filter-tabs">
        <button className={`tab ${filter === 'all' ? 'active' : ''}`} onClick={() => setFilter('all')}>All</button>
        <button className={`tab ${filter === 'Pending' ? 'active' : ''}`} onClick={() => setFilter('Pending')}>Pending</button>
        <button className={`tab ${filter === 'Approved' ? 'active' : ''}`} onClick={() => setFilter('Approved')}>Approved</button>
        <button className={`tab ${filter === 'Rejected' ? 'active' : ''}`} onClick={() => setFilter('Rejected')}>Rejected</button>
      </div>

      {requests.length === 0 ? (
        <div className="empty-state">
          <span className="material-icons-outlined empty-icon">event_busy</span>
          <p>No leave requests found.</p>
        </div>
      ) : (
        <div className="history-table-container">
          <table className="history-table">
            <thead>
              <tr>
                <th>Leave Type</th>
                <th>From</th>
                <th>To</th>
                <th>Reason</th>
                <th>Applied On</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {requests.map(r => (
                <tr key={r.id}>
                  <td>
                    <span className="leave-type-badge">{r.leave_type_code}</span>
                    {r.leave_type_name}
                  </td>
                  <td>{new Date(r.from_date).toLocaleDateString('en-IN')} ({r.from_session})</td>
                  <td>{new Date(r.to_date).toLocaleDateString('en-IN')} ({r.to_session})</td>
                  <td>{r.reason || '-'}</td>
                  <td>{new Date(r.applied_on).toLocaleDateString('en-IN')}</td>
                  <td><span className={`status-badge ${getStatusClass(r.status)}`}>{r.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default LeaveHistory;
