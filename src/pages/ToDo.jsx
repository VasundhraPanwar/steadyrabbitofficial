import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

function ToDo() {
  const { token } = useAuth();
  const [approvals, setApprovals] = useState({
    leaves: [],
    regularizations: [],
    totalCount: 0,
    done: { leaves: [], regularizations: [], totalCount: 0 }
  });
  const [activeTab, setActiveTab] = useState('all'); // 'all' | 'regularization' | 'leave' | 'done'
  const [actionLoading, setActionLoading] = useState(null);
  const [rejectModal, setRejectModal] = useState({ isOpen: false, type: '', id: null, reason: '' });

  const fetchApprovals = () => {
    fetch('/api/approvals/pending', { headers: { 'Authorization': `Bearer ${token}` } })
      .then(r => r.json())
      .then(d => setApprovals(d || { leaves: [], regularizations: [], totalCount: 0, done: { leaves: [], regularizations: [], totalCount: 0 } }))
      .catch(console.error);
  };

  useEffect(() => {
    fetchApprovals();
    window.addEventListener('approvals-updated', fetchApprovals);
    return () => window.removeEventListener('approvals-updated', fetchApprovals);
  }, [token]);

  const handleApproveLeave = async (id) => {
    setActionLoading(`leave-${id}`);
    try {
      const res = await fetch(`/api/approvals/leave/${id}/approve`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) fetchApprovals();
    } finally {
      setActionLoading(null);
    }
  };

  const handleApproveReg = async (regItem) => {
    setActionLoading(`reg-${regItem.id}`);
    try {
      let res;
      if (regItem.isException) {
        res = await fetch('/api/admin/regularize-exception', {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({
            employeeId: regItem.employee_id,
            date: regItem.applied_dates || regItem.date,
            dates: regItem.dates,
            action: 'approve',
            remarks: regItem.remarks
          })
        });
      } else {
        res = await fetch(`/api/approvals/regularization/${regItem.id}/approve`, {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${token}` }
        });
      }
      if (res.ok) fetchApprovals();
    } finally {
      setActionLoading(null);
    }
  };

  const handleConfirmReject = async () => {
    const { type, id, item, reason } = rejectModal;
    if (!reason.trim()) {
      alert('Please enter a rejection reason.');
      return;
    }

    setActionLoading(`${type}-${id}`);
    try {
      let res;
      if (type === 'regularization' && item?.isException) {
        res = await fetch('/api/admin/regularize-exception', {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({
            employeeId: item.employee_id,
            date: item.applied_dates || item.date,
            dates: item.dates,
            action: 'reject',
            remarks: reason
          })
        });
      } else {
        const endpoint = type === 'leave'
          ? `/api/approvals/leave/${id}/reject`
          : `/api/approvals/regularization/${id}/reject`;

        res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({ reason })
        });
      }
      if (res.ok) {
        setRejectModal({ isOpen: false, type: '', id: null, item: null, reason: '' });
        fetchApprovals();
      }
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <div className="todo-page-wrap">
      <div className="todo-header-strip">
        <div className="todo-title-box">
          <span className="purple-indicator-square"></span>
          <h2>To Do / Manager Pending Approvals</h2>
        </div>
        <div className="todo-badge-counter">
          {approvals.totalCount} Pending Task(s)
        </div>
      </div>

      <p className="todo-intro-desc">
        Review and authorize pending leave requests and attendance regularizations submitted by your team members.
      </p>

      {approvals.forgotSignOutReminders?.length > 0 && (
        <div
          style={{
            background: '#fffbeb',
            border: '1px solid #f59e0b',
            borderRadius: '10px',
            padding: '14px 16px',
            marginBottom: '16px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '10px'
          }}
        >
          <div>
            <strong style={{ color: '#92400e', fontSize: '14px' }}>
              ⏰ Reminder: You forgot to Sign Out on {approvals.forgotSignOutReminders.length} day(s)
            </strong>
            <div style={{ fontSize: '12.5px', color: '#78350f', marginTop: '4px' }}>
              {approvals.forgotSignOutReminders.map(r => `${r.date} (Signed in at ${r.sign_in})`).join(' · ')} — please submit a Regularization request.
            </div>
          </div>
          <a href="/regularization" className="greythr-blue-btn" style={{ textDecoration: 'none', fontSize: '12.5px' }}>
            Regularize Now →
          </a>
        </div>
      )}

      {/* Tabs */}
      <div className="todo-tabs-row">
        <button 
          className={`todo-tab-btn ${activeTab === 'all' ? 'active' : ''}`}
          onClick={() => setActiveTab('all')}
        >
          All Pending ({approvals.totalCount})
        </button>
        <button 
          className={`todo-tab-btn ${activeTab === 'regularization' ? 'active' : ''}`}
          onClick={() => setActiveTab('regularization')}
        >
          Regularizations ({approvals.regularizations.length})
        </button>
        <button 
          className={`todo-tab-btn ${activeTab === 'leave' ? 'active' : ''}`}
          onClick={() => setActiveTab('leave')}
        >
          Leave Applications ({approvals.leaves.length})
        </button>
        <button 
          className={`todo-tab-btn ${activeTab === 'done' ? 'active' : ''}`}
          onClick={() => setActiveTab('done')}
        >
          Done / Completed ({approvals.done?.totalCount || 0})
        </button>
      </div>

      {activeTab === 'done' ? (
        (approvals.done?.totalCount || 0) === 0 ? (
          <div className="todo-empty-state">
            <div className="empty-checklist-icon">📋</div>
            <h3>No completed reviews yet.</h3>
            <p>Requests approved or rejected in the Admin Portal or To Do list appear here automatically.</p>
          </div>
        ) : (
          <div className="todo-approval-cards-list">
            {(approvals.done?.regularizations || []).map(r => (
              <div key={`done-reg-${r.id}`} className="todo-approval-card">
                <div className="card-badge-header">
                  <span className="tag-type tag-reg">Regularization Request</span>
                  <span className={`status-chip ${r.status === 'Approved' ? 'approved' : 'rejected'}`}>
                    {r.status}
                  </span>
                </div>
                <div className="card-main-grid">
                  <div className="user-info-section">
                    <div className="emp-avatar-circle">{r.employee_name ? r.employee_name.charAt(0) : 'E'}</div>
                    <div>
                      <h4 className="emp-full-name">{r.employee_name || r.employee_id}</h4>
                      <span className="emp-code">#{r.employee_id}</span>
                    </div>
                  </div>
                  <div className="request-details-section">
                    <div className="detail-line">
                      <span className="line-label">Date &amp; Timing:</span>
                      <strong className="line-val">{r.applied_dates} ({r.total_hours})</strong>
                    </div>
                    <div className="detail-line">
                      <span className="line-label">Remarks:</span>
                      <span className="line-val italic">"{r.remarks || r.reason}"</span>
                    </div>
                    {r.rejection_reason && (
                      <div className="detail-line">
                        <span className="line-label">Rejection Reason:</span>
                        <span className="line-val text-danger">{r.rejection_reason}</span>
                      </div>
                    )}
                    <div className="detail-line">
                      <span className="line-label">Actioned By:</span>
                      <span className="line-val">{r.reviewed_by_name || r.reviewer} {r.reviewed_on ? `on ${new Date(r.reviewed_on).toLocaleString()}` : ''}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {(approvals.done?.leaves || []).map(l => (
              <div key={`done-leave-${l.id}`} className="todo-approval-card">
                <div className="card-badge-header">
                  <span className="tag-type tag-leave">Leave Application ({l.leave_type_code})</span>
                  <span className={`status-chip ${l.status === 'Approved' ? 'approved' : 'rejected'}`}>
                    {l.status}
                  </span>
                </div>
                <div className="card-main-grid">
                  <div className="user-info-section">
                    <div className="emp-avatar-circle blue-theme">{l.employee_name ? l.employee_name.charAt(0) : 'E'}</div>
                    <div>
                      <h4 className="emp-full-name">{l.employee_name || l.employee_id}</h4>
                      <span className="emp-code">#{l.employee_id}</span>
                    </div>
                  </div>
                  <div className="request-details-section">
                    <div className="detail-line">
                      <span className="line-label">Duration:</span>
                      <span className="line-val">{l.from_date} to {l.to_date} — <strong>{l.days} day(s)</strong></span>
                    </div>
                    <div className="detail-line">
                      <span className="line-label">Actioned By:</span>
                      <span className="line-val">{l.reviewed_by_name || l.manager_name} {l.reviewed_on ? `on ${new Date(l.reviewed_on).toLocaleString()}` : ''}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )
      ) : approvals.totalCount === 0 ? (
        <div className="todo-empty-state">
          <div className="empty-checklist-icon">✅</div>
          <h3>Hurrah! All caught up.</h3>
          <p>You have no pending approvals awaiting your action right now.</p>
        </div>
      ) : (
        <div className="todo-approval-cards-list">
          {/* Pending Background Verification Task */}
          {activeTab === 'all' && approvals.myBgvTask && (
            <div className="todo-approval-card" style={{ borderLeft: '4px solid #2563eb' }}>
              <div className="card-badge-header">
                <span className="tag-type tag-reg" style={{ background: '#dbeafe', color: '#1d4ed8' }}>Background Verification (BGV)</span>
                <span className="status-chip pending">Pending Submission</span>
              </div>
              <div className="card-main-grid">
                <div className="user-info-section">
                  <div className="emp-avatar-circle blue-theme">🛡️</div>
                  <div>
                    <h4 className="emp-full-name">{approvals.myBgvTask.employee_name}</h4>
                    <span className="emp-code">#{approvals.myBgvTask.employee_id}</span>
                  </div>
                </div>
                <div className="request-details-section">
                  <div className="detail-line">
                    <span className="line-label">Task:</span>
                    <strong className="line-val">{approvals.myBgvTask.title}</strong>
                  </div>
                  <div className="detail-line">
                    <span className="line-label">Action Needed:</span>
                    <span className="line-val">Upload Aadhaar/PAN, Passport Photo, Marksheets, Signature &amp; Previous Employment / 3-Month Salary Slips.</span>
                  </div>
                </div>
                <div className="card-actions-section">
                  <button
                    type="button"
                    className="btn-action-approve"
                    onClick={() => window.dispatchEvent(new Event('open-bgv-modal'))}
                  >
                    Fill &amp; Submit BGV →
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Regularizations */}
          {(activeTab === 'all' || activeTab === 'regularization') && approvals.regularizations.map(r => (
            <div key={`reg-${r.id}`} className="todo-approval-card">
              <div className="card-badge-header">
                <span className="tag-type tag-reg">Regularization Request</span>
                <span className="applied-time-tag">Applied on {r.applied_on}</span>
              </div>

              <div className="card-main-grid">
                <div className="user-info-section">
                  <div className="emp-avatar-circle">
                    {r.employee_name ? r.employee_name.charAt(0) : 'E'}
                  </div>
                  <div>
                    <h4 className="emp-full-name">{r.employee_name || r.employee_id}</h4>
                    <span className="emp-code">#{r.employee_id}</span>
                  </div>
                </div>

                <div className="request-details-section">
                  <div className="detail-line">
                    <span className="line-label">Date & Timing:</span>
                    <strong className="line-val">{r.applied_dates}</strong>
                  </div>
                  <div className="detail-line">
                    <span className="line-label">Total Hours:</span>
                    <span className="line-val">{r.total_hours}</span>
                  </div>
                  <div className="detail-line">
                    <span className="line-label">Reason / Remarks:</span>
                    <span className="line-val italic">"{r.remarks || r.reason}"</span>
                  </div>
                  <div className="detail-line">
                    <span className="line-label">Assigned Reviewer:</span>
                    <span className="line-val text-reviewer">{r.reviewer}</span>
                  </div>
                </div>

                <div className="card-actions-section">
                  <button 
                    className="btn-action-approve"
                    onClick={() => handleApproveReg(r)}
                    disabled={actionLoading === `reg-${r.id}`}
                  >
                    {actionLoading === `reg-${r.id}` ? 'Approving...' : '✓ Approve'}
                  </button>
                  <button 
                    className="btn-action-reject"
                    onClick={() => setRejectModal({ isOpen: true, type: 'regularization', id: r.id, item: r, reason: '' })}
                    disabled={actionLoading === `reg-${r.id}`}
                  >
                    ✕ Reject
                  </button>
                </div>
              </div>
            </div>
          ))}

          {/* Leaves */}
          {(activeTab === 'all' || activeTab === 'leave') && approvals.leaves.map(l => (
            <div key={`leave-${l.id}`} className="todo-approval-card">
              <div className="card-badge-header">
                <span className="tag-type tag-leave">Leave Application ({l.leave_type_code})</span>
                <span className="applied-time-tag">Applied on {new Date(l.applied_on).toLocaleDateString()}</span>
              </div>

              <div className="card-main-grid">
                <div className="user-info-section">
                  <div className="emp-avatar-circle blue-theme">
                    {l.employee_name ? l.employee_name.charAt(0) : 'E'}
                  </div>
                  <div>
                    <h4 className="emp-full-name">{l.employee_name || l.employee_id}</h4>
                    <span className="emp-code">#{l.employee_id}</span>
                  </div>
                </div>

                <div className="request-details-section">
                  <div className="detail-line">
                    <span className="line-label">Leave Type:</span>
                    <strong className="line-val">{l.leave_type_name} ({l.leave_type_code})</strong>
                  </div>
                  <div className="detail-line">
                    <span className="line-label">Duration:</span>
                    <span className="line-val">{l.from_date} ({l.from_session}) to {l.to_date} ({l.to_session}) — <strong>{l.days} day(s)</strong></span>
                  </div>
                  <div className="detail-line">
                    <span className="line-label">Reason:</span>
                    <span className="line-val italic">"{l.reason}"</span>
                  </div>
                  {l.contact_details && (
                    <div className="detail-line">
                      <span className="line-label">Contact:</span>
                      <span className="line-val">{l.contact_details}</span>
                    </div>
                  )}
                </div>

                <div className="card-actions-section">
                  <button 
                    className="btn-action-approve"
                    onClick={() => handleApproveLeave(l.id)}
                    disabled={actionLoading === `leave-${l.id}`}
                  >
                    {actionLoading === `leave-${l.id}` ? 'Approving...' : '✓ Approve'}
                  </button>
                  <button 
                    className="btn-action-reject"
                    onClick={() => setRejectModal({ isOpen: true, type: 'leave', id: l.id, reason: '' })}
                    disabled={actionLoading === `leave-${l.id}`}
                  >
                    ✕ Reject
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Rejection Reason Modal */}
      {rejectModal.isOpen && (
        <div className="reject-modal-backdrop">
          <div className="reject-modal-content">
            <h3>Reject Request</h3>
            <p>Please provide a reason for rejecting this {rejectModal.type}:</p>
            <textarea 
              rows={3} 
              placeholder="e.g. Incomplete documentation, critical client delivery on requested dates..."
              value={rejectModal.reason}
              onChange={(e) => setRejectModal({ ...rejectModal, reason: e.target.value })}
              className="reject-textarea"
              autoFocus
            />
            <div className="reject-modal-actions">
              <button className="btn-confirm-reject" onClick={handleConfirmReject}>
                Confirm Rejection
              </button>
              <button 
                className="btn-cancel-reject" 
                onClick={() => setRejectModal({ isOpen: false, type: '', id: null, reason: '' })}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ToDo;
