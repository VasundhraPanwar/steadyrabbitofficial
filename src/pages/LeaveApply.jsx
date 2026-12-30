import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

function LeaveApply() {
  const { token, user } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('apply');
  const [hideBanner, setHideBanner] = useState(false);
  const [leaveTypes, setLeaveTypes] = useState([]);
  const [balances, setBalances] = useState([]);
  const [requests, setRequests] = useState([]);
  const [pendingApprovals, setPendingApprovals] = useState([]);
  const managerOptions = Array.from(new Set([
    user?.reporting_manager_label || 'Navya Rastogi (#TN-0011) - HR Manager',
    'Sachin Bansal (#SR-0032) - Engineering Manager'
  ].filter(Boolean)));
  const [applyingTo, setApplyingTo] = useState(managerOptions[0]);
  const [ccList, setCcList] = useState([]);
  const [showCcInput, setShowCcInput] = useState(false);
  const [ccInput, setCcInput] = useState('');
  const [actionLoading, setActionLoading] = useState(null);
  
  const [form, setForm] = useState({
    leaveTypeId: '',
    fromDate: '',
    toDate: '',
    fromSession: 'Session 1',
    toSession: 'Session 2',
    contactDetails: '',
    reason: '',
  });

  const [message, setMessage] = useState({ type: '', text: '' });
  const [submitting, setSubmitting] = useState(false);

  const fetchLeaveData = () => {
    fetch('/api/leave/types', { headers: { 'Authorization': `Bearer ${token}` } })
      .then(r => r.json())
      .then(d => setLeaveTypes(d))
      .catch(console.error);

    fetch('/api/leave/balances', { headers: { 'Authorization': `Bearer ${token}` } })
      .then(r => r.json())
      .then(d => setBalances(d))
      .catch(console.error);

    fetch('/api/leave/requests', { headers: { 'Authorization': `Bearer ${token}` } })
      .then(r => r.json())
      .then(d => setRequests(d))
      .catch(console.error);

    fetch('/api/approvals/pending', { headers: { 'Authorization': `Bearer ${token}` } })
      .then(r => r.json())
      .then(d => setPendingApprovals(d?.leaves || []))
      .catch(console.error);
  };

  useEffect(() => {
    fetchLeaveData();
  }, [token]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleApply = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });

    if (!form.leaveTypeId || !form.fromDate || !form.toDate) {
      setMessage({ type: 'error', text: 'Please fill in Leave type, From date, and To date.' });
      return;
    }

    let managerId = 'TN-0011';
    if (applyingTo.includes('SR-0032') || applyingTo.toLowerCase().includes('sachin')) managerId = 'SR-0032';
    if (applyingTo.includes('SR-0047') || applyingTo.toLowerCase().includes('vasundhra')) managerId = 'SR-0047';

    setSubmitting(true);
    try {
      const res = await fetch('/api/leave/apply', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...form,
          applyingTo,
          manager_id: managerId
        })
      });
      const data = await res.json();

      if (!res.ok) {
        setMessage({ type: 'error', text: data.error || 'Failed to apply leave' });
        return;
      }

      setMessage({ type: 'success', text: `Leave successfully submitted to ${applyingTo} for approval (${data.days} days)!` });
      setForm({
        leaveTypeId: '',
        fromDate: '',
        toDate: '',
        fromSession: 'Session 1',
        toSession: 'Session 2',
        contactDetails: '',
        reason: '',
      });

      fetchLeaveData();
      setActiveTab('history');
    } catch (err) {
      setMessage({ type: 'error', text: 'Network or server error while submitting leave.' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleApproveLeave = async (id) => {
    setActionLoading(id);
    try {
      const res = await fetch(`/api/approvals/leave/${id}/approve`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        fetchLeaveData();
        setMessage({ type: 'success', text: 'Leave application approved successfully!' });
      }
    } finally {
      setActionLoading(null);
    }
  };

  const handleRejectLeave = async (id) => {
    const reason = prompt('Please enter rejection reason:', 'Business exigency during sprint release');
    if (!reason) return;

    setActionLoading(id);
    try {
      const res = await fetch(`/api/approvals/leave/${id}/reject`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason })
      });
      if (res.ok) {
        fetchLeaveData();
        setMessage({ type: 'error', text: 'Leave application rejected.' });
      }
    } finally {
      setActionLoading(null);
    }
  };

  const selectedBalance = form.leaveTypeId 
    ? balances.find(b => b.leave_type_id === Number(form.leaveTypeId))
    : null;

  const calculateDays = () => {
    if (!form.fromDate || !form.toDate) return 0;
    const start = new Date(form.fromDate);
    const end = new Date(form.toDate);
    let days = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;
    if (isNaN(days) || days < 1) return 0;
    if (form.fromSession === 'Session 2') days -= 0.5;
    if (form.toSession === 'Session 1') days -= 0.5;
    return days > 0 ? days : 0.5;
  };

  const addCc = () => {
    if (ccInput.trim()) {
      setCcList([...ccList, ccInput.trim()]);
      setCcInput('');
      setShowCcInput(false);
    }
  };

  return (
    <div className="greythr-leave-container">
      {/* Top Title & Action Tabs */}
      <div className="leave-top-strip">
        <div className="leave-title-tag">
          <span className="leave-indicator-dot"></span>
          <h2>Leave Apply</h2>
        </div>

        <div className="leave-action-tabs">
          <button 
            className={`tab-btn-pill ${activeTab === 'apply' ? 'active-pill' : ''}`}
            onClick={() => setActiveTab('apply')}
          >
            Apply
          </button>
          <button 
            className={`tab-btn-pill ${activeTab === 'pending' ? 'active-pill' : ''}`}
            onClick={() => setActiveTab('pending')}
          >
            My Pending ({requests.filter(r => r.status === 'Pending').length})
          </button>
          <button 
            className={`tab-btn-pill ${activeTab === 'approvals' ? 'active-pill' : ''}`}
            onClick={() => setActiveTab('approvals')}
          >
            Approvals ({pendingApprovals.length})
          </button>
          <button 
            className={`tab-btn-pill ${activeTab === 'history' ? 'active-pill' : ''}`}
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

      {activeTab === 'apply' && (
        <>
          {!hideBanner && (
            <div className="greythr-policy-banner">
              <span className="policy-text">
                Leave is earned by an employee and granted by the employer to take time off work. The employee is free to avail this leave in accordance with the company policy.
              </span>
              <button className="banner-hide-link" onClick={() => setHideBanner(true)}>Hide</button>
            </div>
          )}

          <div className="leave-split-layout">
            {/* Left Sub-nav */}
            <div className="leave-subnav-sidebar">
              <div className="subnav-title">Leave</div>
              <ul className="subnav-items">
                <li className="subnav-item active-sub">Leave</li>
                <li className="subnav-item" onClick={() => navigate('/holiday-calendar')}>Restricted Holiday</li>
                <li className="subnav-item" onClick={() => setActiveTab('history')}>Leave Cancel</li>
                <li className="subnav-item">Comp Off Grant</li>
              </ul>
            </div>

            {/* Right Main Form */}
            <div className="leave-form-pane">
              <h3 className="section-heading">Applying for Leave</h3>

              <form onSubmit={handleApply} className="actual-leave-form">
                {/* Leave Type */}
                <div className="form-row-line">
                  <div className="input-block width-300">
                    <label>Leave type <span className="req">*</span></label>
                    <select 
                      name="leaveTypeId" 
                      value={form.leaveTypeId} 
                      onChange={handleChange}
                      className="greythr-select"
                      required
                    >
                      <option value="">Select type</option>
                      {leaveTypes.map(lt => (
                        <option key={lt.id} value={lt.id}>
                          {lt.name} ({lt.code})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* From Date & Session */}
                <div className="form-row-line flex-row">
                  <div className="input-block width-240">
                    <label>From date <span className="req">*</span></label>
                    <input 
                      type="date" 
                      name="fromDate"
                      value={form.fromDate}
                      onChange={handleChange}
                      className="greythr-date-input"
                      required
                    />
                  </div>
                  <div className="input-block width-200">
                    <label>Session</label>
                    <select 
                      name="fromSession"
                      value={form.fromSession}
                      onChange={handleChange}
                      className="greythr-select"
                    >
                      <option>Session 1</option>
                      <option>Session 2</option>
                    </select>
                  </div>

                  {/* Leave balance info on right */}
                  <div className="balance-info-preview">
                    <div className="bal-line">
                      Leave Balance: <strong>{selectedBalance ? (selectedBalance.total - selectedBalance.used - selectedBalance.pending) : '--'}</strong>
                    </div>
                    <div className="bal-line">
                      Applying For: <strong>{calculateDays()} day(s)</strong>
                    </div>
                  </div>
                </div>

                {/* To Date & Session */}
                <div className="form-row-line flex-row">
                  <div className="input-block width-240">
                    <label>To date <span className="req">*</span></label>
                    <input 
                      type="date" 
                      name="toDate"
                      value={form.toDate}
                      onChange={handleChange}
                      className="greythr-date-input"
                      required
                    />
                  </div>
                  <div className="input-block width-200">
                    <label>Session</label>
                    <select 
                      name="toSession"
                      value={form.toSession}
                      onChange={handleChange}
                      className="greythr-select"
                    >
                      <option>Session 1</option>
                      <option>Session 2</option>
                    </select>
                  </div>
                </div>

                {/* Applying To */}
                <div className="form-row-line">
                  <div className="applying-to-unit">
                    <span className="avatar-icon-pill">👤</span>
                    <span className="applying-label">Applying to:</span>
                    <select 
                      value={applyingTo} 
                      onChange={(e) => setApplyingTo(e.target.value)}
                      className="applying-dropdown"
                    >
                      {managerOptions.map(opt => (
                        <option key={opt} value={opt}>{opt}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* CC to */}
                <div className="form-row-line">
                  <div className="cc-section">
                    <span className="cc-label">CC to</span>
                    <div className="cc-tags">
                      {ccList.map((cc, i) => (
                        <span key={i} className="cc-pill">
                          {cc}
                          <button type="button" onClick={() => setCcList(ccList.filter((_, idx) => idx !== i))}>×</button>
                        </span>
                      ))}
                      {!showCcInput ? (
                        <button type="button" className="btn-add-cc" onClick={() => setShowCcInput(true)}>
                          <span className="plus-sign">⊕</span> Add
                        </button>
                      ) : (
                        <div className="cc-input-box">
                          <input 
                            type="text" 
                            placeholder="Enter email or employee ID" 
                            value={ccInput} 
                            onChange={(e) => setCcInput(e.target.value)}
                            className="greythr-small-input"
                          />
                          <button type="button" onClick={addCc} className="btn-cc-ok">OK</button>
                          <button type="button" onClick={() => setShowCcInput(false)} className="btn-cc-cancel">✕</button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Contact details */}
                <div className="form-row-line">
                  <div className="input-block width-300">
                    <label>Contact details</label>
                    <input 
                      type="text" 
                      name="contactDetails"
                      value={form.contactDetails}
                      onChange={handleChange}
                      placeholder="e.g. Phone number while on leave"
                      className="greythr-text-input"
                    />
                  </div>
                </div>

                {/* Reason */}
                <div className="form-row-line">
                  <div className="input-block full-width">
                    <label>Reason</label>
                    <textarea 
                      name="reason"
                      value={form.reason}
                      onChange={handleChange}
                      placeholder="Enter a reason"
                      rows={2}
                      className="greythr-textarea"
                    />
                  </div>
                </div>

                {/* File Attachment Info */}
                <div className="form-row-line">
                  <div className="attach-note">
                    <span className="paperclip-icon">📎</span> 
                    <strong>Attach File</strong> 
                    <span className="allowed-types">File Types: pdf, xls, xlsx, doc, docx, txt, ppt, pptx, gif, jpg, jpeg, png</span>
                  </div>
                </div>

                {/* Form Buttons */}
                <div className="form-bottom-actions">
                  <button type="submit" className="greythr-blue-btn" disabled={submitting}>
                    {submitting ? 'Applying...' : 'Apply'}
                  </button>
                  <button 
                    type="button" 
                    className="greythr-cancel-btn"
                    onClick={() => setForm({
                      leaveTypeId: '',
                      fromDate: '',
                      toDate: '',
                      fromSession: 'Session 1',
                      toSession: 'Session 2',
                      contactDetails: '',
                      reason: '',
                    })}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        </>
      )}

      {/* Approvals Tab (Leaves assigned to this manager) */}
      {activeTab === 'approvals' && (
        <div className="tab-pane-content">
          <h3 className="section-heading">Leave Applications Assigned to You for Approval ({pendingApprovals.length})</h3>
          {pendingApprovals.length === 0 ? (
            <div className="empty-leave-box">
              <span className="empty-icon">✅</span>
              <p>You have no pending leave applications to approve right now.</p>
            </div>
          ) : (
            <table className="leave-data-table">
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Leave Type</th>
                  <th>Duration</th>
                  <th>Days</th>
                  <th>Reason</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {pendingApprovals.map(l => (
                  <tr key={l.id}>
                    <td>
                      <strong>{l.employee_name || l.employee_id}</strong>
                      <div style={{ fontSize: '11px', color: '#7a869a' }}>#{l.employee_id}</div>
                    </td>
                    <td>
                      <span className="type-badge-pill">{l.leave_type_code}</span> {l.leave_type_name}
                    </td>
                    <td>{l.from_date} ({l.from_session}) to {l.to_date} ({l.to_session})</td>
                    <td><strong>{l.days} day(s)</strong></td>
                    <td>"{l.reason}"</td>
                    <td>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button 
                          className="btn-mini-approve"
                          onClick={() => handleApproveLeave(l.id)}
                          disabled={actionLoading === l.id}
                        >
                          ✓ Approve
                        </button>
                        <button 
                          className="btn-mini-reject"
                          onClick={() => handleRejectLeave(l.id)}
                          disabled={actionLoading === l.id}
                        >
                          ✕ Reject
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {activeTab === 'pending' && (
        <div className="tab-pane-content">
          <h3 className="section-heading">My Pending Leave Applications</h3>
          {requests.filter(r => r.status === 'Pending').length === 0 ? (
            <div className="empty-leave-box">
              <span className="empty-icon">📂</span>
              <p>No pending leave applications.</p>
            </div>
          ) : (
            <table className="leave-data-table">
              <thead>
                <tr>
                  <th>Type</th>
                  <th>From</th>
                  <th>To</th>
                  <th>Reason</th>
                  <th>Approver</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {requests.filter(r => r.status === 'Pending').map(r => (
                  <tr key={r.id}>
                    <td><span className="type-badge-pill">{r.leave_type_code}</span> {r.leave_type_name}</td>
                    <td>{r.from_date} ({r.from_session})</td>
                    <td>{r.to_date} ({r.to_session})</td>
                    <td>{r.reason || '-'}</td>
                    <td>{r.manager_name || 'Manager'}</td>
                    <td><span className="status-chip pending">Pending Approval</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {activeTab === 'history' && (
        <div className="tab-pane-content">
          <h3 className="section-heading">Leave Application History</h3>
          {requests.length === 0 ? (
            <div className="empty-leave-box">
              <span className="empty-icon">📂</span>
              <p>No past leave applications.</p>
            </div>
          ) : (
            <table className="leave-data-table">
              <thead>
                <tr>
                  <th>Type</th>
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
                    <td><span className="type-badge-pill">{r.leave_type_code}</span> {r.leave_type_name}</td>
                    <td>{r.from_date} ({r.from_session})</td>
                    <td>{r.to_date} ({r.to_session})</td>
                    <td>{r.reason || '-'}</td>
                    <td>{new Date(r.applied_on).toLocaleDateString()}</td>
                    <td><span className={`status-chip ${r.status.toLowerCase()}`}>{r.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}

export default LeaveApply;
