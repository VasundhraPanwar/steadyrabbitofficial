import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLocation } from 'react-router-dom';

function Regularization() {
  const { token, user } = useAuth();
  const location = useLocation();
  const [activeTab, setActiveTab] = useState('history');
  const [regularizations, setRegularizations] = useState([]);
  const [pendingApprovals, setPendingApprovals] = useState([]);
  const [expandedIds, setExpandedIds] = useState([1]);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [actionLoading, setActionLoading] = useState(null);

  const getLocalToday = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };

  const managerOptions = Array.from(new Set([
    user?.reporting_manager_label || 'Navya Rastogi (#TN-0011) - HR Manager',
    'Sachin Bansal (#SR-0032) - Engineering Manager'
  ].filter(Boolean)));
  const defaultMgrId = managerOptions[0].match(/\(#([^)]+)\)/)?.[1] || 'TN-0011';

  // Form state
  const [formData, setFormData] = useState({
    date: location.state?.date || getLocalToday(),
    fromTime: location.state?.fromTime || '10:00',
    toTime: location.state?.toTime || '19:30',
    totalDays: 1,
    reason: location.state?.reason || 'Work extended beyond 7:00 PM (Shift Overtime / Releases)',
    remarks: '',
    reviewer: managerOptions[0],
    manager_id: defaultMgrId
  });

  const fetchRegularizations = () => {
    fetch('/api/attendance/regularizations', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(r => r.json())
      .then(d => setRegularizations(d || []))
      .catch(console.error);

    fetch('/api/approvals/pending', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(r => r.json())
      .then(d => setPendingApprovals(d?.regularizations || []))
      .catch(console.error);
  };

  useEffect(() => {
    fetchRegularizations();
    if (location.state?.date) {
      setActiveTab('apply');
      setFormData(prev => ({
        ...prev,
        date: location.state.date,
        fromTime: location.state.fromTime || prev.fromTime,
        toTime: location.state.toTime || prev.toTime,
        reason: location.state.reason || prev.reason
      }));
    }
  }, [token, location]);

  const toggleExpand = (id) => {
    if (expandedIds.includes(id)) {
      setExpandedIds(expandedIds.filter(item => item !== id));
    } else {
      setExpandedIds([...expandedIds, id]);
    }
  };

  const handleApply = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });

    let managerId = 'TN-0011';
    if (formData.reviewer.includes('SR-0032') || formData.reviewer.toLowerCase().includes('sachin')) managerId = 'SR-0032';
    if (formData.reviewer.includes('SR-0047') || formData.reviewer.toLowerCase().includes('vasundhra')) managerId = 'SR-0047';

    try {
      const res = await fetch('/api/attendance/regularizations', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          date: formData.date,
          appliedDates: `${formData.date} (${formData.fromTime} - ${formData.toTime})`,
          totalDays: Number(formData.totalDays),
          totalHours: '09:30 hrs',
          reason: formData.reason,
          remarks: formData.remarks || formData.reason,
          reviewer: formData.reviewer,
          manager_id: managerId
        })
      });

      const data = await res.json();
      if (!res.ok) {
        setMessage({ type: 'error', text: data.error || 'Failed to submit regularization' });
        return;
      }

      setMessage({ type: 'success', text: `Regularization request submitted to ${formData.reviewer} for approval!` });
      fetchRegularizations();
      setActiveTab('history');
    } catch (err) {
      setMessage({ type: 'error', text: 'Server error while submitting request.' });
    }
  };

  const handleApprove = async (id) => {
    setActionLoading(id);
    try {
      const res = await fetch(`/api/approvals/regularization/${id}/approve`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        fetchRegularizations();
        setMessage({ type: 'success', text: 'Regularization successfully approved!' });
      }
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async (id) => {
    const reason = prompt('Please enter a reason for rejection:', 'Does not meet overtime policy');
    if (!reason) return;

    setActionLoading(id);
    try {
      const res = await fetch(`/api/approvals/regularization/${id}/reject`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason })
      });
      if (res.ok) {
        fetchRegularizations();
        setMessage({ type: 'error', text: 'Regularization request has been rejected.' });
      }
    } finally {
      setActionLoading(null);
    }
  };

  const pendingList = regularizations.filter(r => r.status === 'Pending');
  const historyList = regularizations;

  return (
    <div className="regularization-page">
      {/* Top Header & Tabs */}
      <div className="reg-top-bar">
        <div className="reg-title-tag">
          <span className="purple-indicator-square"></span>
          <h2>Regularization & Permission</h2>
        </div>

        <div className="reg-tab-pills">
          <button 
            className={`pill-btn ${activeTab === 'apply' ? 'active-pill' : ''}`}
            onClick={() => setActiveTab('apply')}
          >
            Apply
          </button>
          <button 
            className={`pill-btn ${activeTab === 'pending' ? 'active-pill' : ''}`}
            onClick={() => setActiveTab('pending')}
          >
            My Requests ({pendingList.length})
          </button>
          <button 
            className={`pill-btn ${activeTab === 'approvals' ? 'active-pill' : ''}`}
            onClick={() => setActiveTab('approvals')}
          >
            Approvals ({pendingApprovals.length})
          </button>
          <button 
            className={`pill-btn ${activeTab === 'history' ? 'active-pill' : ''}`}
            onClick={() => setActiveTab('history')}
          >
            History
          </button>
        </div>
      </div>

      {message.text && (
        <div className={`status-alert-box ${message.type}`} style={{ marginBottom: '16px' }}>
          {message.text}
        </div>
      )}

      {/* Apply Tab */}
      {activeTab === 'apply' && (
        <div className="reg-card-pane">
          <h3 className="pane-subheading">Apply for Regularization</h3>
          <p className="pane-desc">
            Work time is from 10:00 AM to 07:00 PM. Sign-ins after 10:00 AM or sign-outs after 7:00 PM require manager authorization.
          </p>

          <form onSubmit={handleApply} className="reg-form-grid">
            <div className="reg-form-row">
              <label>Date for Regularization <span className="req">*</span></label>
              <input 
                type="date" 
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                required
                className="reg-input"
              />
            </div>

            <div className="reg-form-row two-cols">
              <div>
                <label>Shift Start Time</label>
                <input 
                  type="time" 
                  value={formData.fromTime}
                  onChange={(e) => setFormData({ ...formData, fromTime: e.target.value })}
                  className="reg-input"
                />
              </div>
              <div>
                <label>Actual Sign-Out Time</label>
                <input 
                  type="time" 
                  value={formData.toTime}
                  onChange={(e) => setFormData({ ...formData, toTime: e.target.value })}
                  className="reg-input"
                />
              </div>
            </div>

            <div className="reg-form-row">
              <label>Reason for Exception / Late Hours <span className="req">*</span></label>
              <select 
                value={formData.reason} 
                onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                className="reg-select"
                required
              >
                <option>Work extended beyond 7:00 PM (Shift Overtime / Releases)</option>
                <option>Late swipe-in (Traffic / Commute Delay)</option>
                <option>Absent - Forgot to Swipe In / Out (Not Signed In)</option>
                <option>On Duty / Client Visit / Outdoor Work</option>
                <option>Forgot to Swipe In / Out</option>
                <option>Technical / Biometric / System Issue</option>
                <option>Other approved business requirement</option>
              </select>
            </div>

            <div className="reg-form-row">
              <label>Remarks & Detailed Explanation</label>
              <textarea 
                value={formData.remarks}
                onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
                placeholder="Explain the work completed or reason for deviation so the manager can approve..."
                rows={3}
                className="reg-textarea"
              />
            </div>

            <div className="reg-form-row">
              <label>Approving Manager / Reviewer <span className="req">*</span></label>
              <select 
                value={formData.reviewer}
                onChange={(e) => {
                  const val = e.target.value;
                  const mId = val.match(/\(#([^)]+)\)/)?.[1] || 'TN-0011';
                  setFormData({ ...formData, reviewer: val, manager_id: mId });
                }}
                className="reg-select"
              >
                {managerOptions.map(opt => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>

            <div className="reg-actions-row">
              <button type="submit" className="btn-submit-reg">Submit for Approval</button>
              <button type="button" className="btn-cancel-reg" onClick={() => setActiveTab('history')}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* Approvals Tab (Manager Review View!) */}
      {activeTab === 'approvals' && (
        <div className="reg-items-list">
          <h3 className="section-heading" style={{ marginBottom: '12px' }}>
            Pending Regularizations Assigned to You for Approval ({pendingApprovals.length})
          </h3>

          {pendingApprovals.length === 0 ? (
            <div className="empty-reg-box">
              <span>✅</span>
              <p>You have no pending regularization requests to review right now.</p>
            </div>
          ) : (
            pendingApprovals.map(item => (
              <div key={item.id} className="reg-summary-card approval-highlight-card">
                <div className="reg-summary-header">
                  <div className="reg-meta-column">
                    <span className="meta-label">Employee</span>
                    <strong className="meta-value">{item.employee_name || item.employee_id}</strong>
                  </div>

                  <div className="reg-meta-column">
                    <span className="meta-label">Timing</span>
                    <strong className="meta-value">{item.applied_dates}</strong>
                  </div>

                  <div className="reg-meta-column">
                    <span className="meta-label">Reason</span>
                    <strong className="meta-value">{item.remarks || item.reason}</strong>
                  </div>

                  <div className="reg-meta-column status-col">
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button 
                        className="btn-mini-approve"
                        onClick={() => handleApprove(item.id)}
                        disabled={actionLoading === item.id}
                      >
                        ✓ Approve
                      </button>
                      <button 
                        className="btn-mini-reject"
                        onClick={() => handleReject(item.id)}
                        disabled={actionLoading === item.id}
                      >
                        ✕ Reject
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Pending & History Tabs */}
      {(activeTab === 'pending' || activeTab === 'history') && (
        <div className="reg-items-list">
          {((activeTab === 'pending' ? pendingList : historyList)).length === 0 ? (
            <div className="empty-reg-box">
              <span>📋</span>
              <p>No {activeTab} regularization requests found.</p>
            </div>
          ) : (
            ((activeTab === 'pending' ? pendingList : historyList)).map(item => {
              const isExpanded = expandedIds.includes(item.id);
              const isApproved = item.status === 'Approved';

              return (
                <div key={item.id} className="reg-summary-card">
                  {/* Top Bar matching Screenshot 4 */}
                  <div className="reg-summary-header" onClick={() => toggleExpand(item.id)}>
                    <div className="reg-meta-column">
                      <span className="meta-label">Reviewer</span>
                      <strong className="meta-value">{item.reviewer}</strong>
                    </div>

                    <div className="reg-meta-column">
                      <span className="meta-label">Total Day(s)</span>
                      <strong className="meta-value">{item.total_days < 10 ? `0${item.total_days}` : item.total_days}</strong>
                    </div>

                    <div className="reg-meta-column">
                      <span className="meta-label">Permission Type</span>
                      <strong className="meta-value">{item.permission_type}</strong>
                    </div>

                    <div className="reg-meta-column status-col">
                      <span className={`status-pill-badge ${isApproved ? 'badge-approved' : 'badge-pending'}`}>
                        {item.status}
                      </span>
                    </div>

                    <div className="reg-expand-arrow">
                      {isExpanded ? '▲' : '▼'}
                    </div>
                  </div>

                  {/* Expanded Body matching Screenshot 4 */}
                  {isExpanded && (
                    <div className="reg-expanded-body">
                      <div className="reg-body-row">
                        <span className="row-title">Applied Date(s):</span>
                        <span className="row-desc">{item.applied_dates}</span>
                      </div>

                      <div className="reg-body-row">
                        <span className="row-title">Total Hour(s):</span>
                        <span className="row-desc">{item.total_hours}</span>
                      </div>

                      <div className="reg-body-row">
                        <span className="row-title">Remarks:</span>
                        <span className="row-desc">{item.remarks}</span>
                      </div>

                      <div className="reg-body-footer">
                        <div className="applied-on-date">
                          Applied on: <strong>{item.applied_on}</strong>
                        </div>
                        <button className="link-view-details" onClick={() => alert(`Regularization #${item.id}\nStatus: ${item.status}\nReviewer: ${item.reviewer}\nHours: ${item.total_hours}\nRemarks: ${item.remarks}`)}>
                          View Details
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}

export default Regularization;
