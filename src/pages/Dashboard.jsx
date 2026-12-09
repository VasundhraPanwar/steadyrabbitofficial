import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

function Dashboard() {
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const [attendance, setAttendance] = useState(null);
  const [holidays, setHolidays] = useState([]);
  const [timer, setTimer] = useState({ hours: '00', minutes: '00', seconds: '00' });
  const [signedIn, setSignedIn] = useState(false);
  const [showSalary, setShowSalary] = useState(false);
  const [requiresRegularization, setRequiresRegularization] = useState(false);
  const [regularizeReason, setRegularizeReason] = useState('');
  const [pendingApprovals, setPendingApprovals] = useState({ leaves: [], regularizations: [], totalCount: 0 });
  const [actionLoading, setActionLoading] = useState(null);
  const [latestPayslip, setLatestPayslip] = useState(null);
  const [payrollSummary, setPayrollSummary] = useState(null);

  const today = new Date();
  const todayLocalStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  const dateStr = today.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  const dayStr = today.toLocaleDateString('en-GB', { weekday: 'long' });

  // Fetch Attendance, Approvals & Holidays
  const fetchApprovals = () => {
    fetch('/api/approvals/pending', { headers: { 'Authorization': `Bearer ${token}` } })
      .then(r => r.json())
      .then(d => setPendingApprovals(d || { leaves: [], regularizations: [], totalCount: 0 }))
      .catch(console.error);
  };

  const fetchAttendance = () => {
    fetch('/api/attendance/today', { headers: { 'Authorization': `Bearer ${token}` } })
      .then(r => r.json())
      .then(d => {
        if (d && d.sign_in) {
          setAttendance(d);
          const isCurrentlyActive = !d.sign_out;
          setSignedIn(isCurrentlyActive);

          if (d.requires_regularization) {
            setRequiresRegularization(true);
            setRegularizeReason(d.regularization_reason || 'Shift exception detected (Later than 7:00 PM or Late In)');
          } else {
            setRequiresRegularization(false);
          }

          if (!isCurrentlyActive && d.total_work_seconds) {
            const h = String(Math.floor(d.total_work_seconds / 3600)).padStart(2, '0');
            const m = String(Math.floor((d.total_work_seconds % 3600) / 60)).padStart(2, '0');
            const s = String(d.total_work_seconds % 60).padStart(2, '0');
            setTimer({ hours: h, minutes: m, seconds: s });
          }
        } else {
          setAttendance(null);
          setSignedIn(false);
          setTimer({ hours: '00', minutes: '00', seconds: '00' });
        }
      })
      .catch(console.error);
  };

  useEffect(() => {
    fetchAttendance();
    fetchApprovals();
    window.addEventListener('approvals-updated', fetchApprovals);

    fetch('/api/holidays', { headers: { 'Authorization': `Bearer ${token}` } })
      .then(r => r.json())
      .then(d => setHolidays(d || []))
      .catch(console.error);

    fetch('/api/salary/docs', { headers: { 'Authorization': `Bearer ${token}` } })
      .then(r => r.json())
      .then(d => {
        const myPayslips = (d?.myDocs || []).filter(doc => doc.doc_type === 'Payslip');
        if (myPayslips.length > 0) setLatestPayslip(myPayslips[0]);
      })
      .catch(console.error);

    fetch('/api/salary/my-summary', { headers: { 'Authorization': `Bearer ${token}` } })
      .then(r => r.json())
      .then(d => setPayrollSummary(d || null))
      .catch(console.error);

    return () => window.removeEventListener('approvals-updated', fetchApprovals);
  }, [token]);

  // Live timer tick
  useEffect(() => {
    if (!signedIn || !attendance?.sign_in) return;

    const interval = setInterval(() => {
      const now = new Date();
      let startTime;

      if (attendance.sign_in_iso) {
        startTime = new Date(attendance.sign_in_iso);
      } else {
        const parts = attendance.sign_in.split(':');
        startTime = new Date();
        startTime.setHours(parseInt(parts[0], 10), parseInt(parts[1], 10), parseInt(parts[2] || 0, 10));
      }

      let diff = Math.max(0, Math.floor((now - startTime) / 1000));
      const hours = String(Math.floor(diff / 3600)).padStart(2, '0');
      const minutes = String(Math.floor((diff % 3600) / 60)).padStart(2, '0');
      const seconds = String(diff % 60).padStart(2, '0');

      setTimer({ hours, minutes, seconds });

      if (now.getHours() >= 19) {
        setRequiresRegularization(true);
        setRegularizeReason('Working past shift end time (07:00 PM)');
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [signedIn, attendance]);

  const handleSignIn = async () => {
    try {
      const res = await fetch('/api/attendance/sign-in', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }
      });
      const data = await res.json();
      if (res.ok && data.record) {
        setAttendance(data.record);
        setSignedIn(true);
        if (data.record.requires_regularization) {
          setRequiresRegularization(true);
          setRegularizeReason(data.record.regularization_reason || 'Late arrival after 10:00 AM');
        }
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleSignOut = async () => {
    try {
      const res = await fetch('/api/attendance/sign-out', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }
      });
      const data = await res.json();
      if (res.ok && data.record) {
        setAttendance(data.record);
        setSignedIn(false);
        if (data.record.requires_regularization) {
          setRequiresRegularization(true);
          setRegularizeReason(data.record.regularization_reason || 'Work ended past 7:00 PM');
        }
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Approval handlers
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

  const handleRejectLeave = async (id) => {
    setActionLoading(`leave-${id}`);
    try {
      const res = await fetch(`/api/approvals/leave/${id}/reject`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason: 'Rejected from Dashboard' })
      });
      if (res.ok) fetchApprovals();
    } finally {
      setActionLoading(null);
    }
  };

  const handleApproveReg = async (regItem) => {
    const idKey = regItem.id;
    setActionLoading(`reg-${idKey}`);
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

  const handleRejectReg = async (regItem) => {
    const idKey = regItem.id;
    setActionLoading(`reg-${idKey}`);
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
            action: 'reject',
            remarks: 'Rejected from Dashboard'
          })
        });
      } else {
        res = await fetch(`/api/approvals/regularization/${regItem.id}/reject`, {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({ reason: 'Rejected from Dashboard' })
        });
      }
      if (res.ok) fetchApprovals();
    } finally {
      setActionLoading(null);
    }
  };

  const upcomingHolidays = holidays
    .filter(h => /^\d{4}-\d{2}-\d{2}$/.test(h.date || '') && h.date >= todayLocalStr)
    .sort((a, b) => a.date.localeCompare(b.date));
  const nextHoliday = upcomingHolidays.length > 0
    ? upcomingHolidays[0]
    : { name: 'Christmas', date: '2026-12-25', day: 'Fri' };

  const liveRow = payrollSummary?.latestStatement;
  const liveStruct = payrollSummary?.structure;
  const payslipDisplay = {
    month: latestPayslip?.month_year || liveRow?.month || 'Dec 2026',
    paidDays: latestPayslip?.paid_days || liveRow?.paid_days || 31,
    grossPay: latestPayslip?.gross_pay || (liveRow ? `₹ ${Number(liveRow.gross_pay).toLocaleString('en-IN')}` : liveStruct ? `₹ ${Number(liveStruct.gross_pay).toLocaleString('en-IN')}` : '--'),
    deduction: latestPayslip?.deduction || (liveRow ? `₹ ${Number(liveRow.total_deduction).toLocaleString('en-IN')}` : liveStruct ? `₹ ${Number(liveStruct.total_deduction).toLocaleString('en-IN')}` : '--'),
    netPay: latestPayslip?.net_pay || (liveRow ? `₹ ${Number(liveRow.net_pay).toLocaleString('en-IN')}` : liveStruct ? `₹ ${Number(liveStruct.net_pay).toLocaleString('en-IN')}` : '--')
  };

  const handleDownloadLatestPayslip = () => {
    if (latestPayslip?.file_data) {
      const a = document.createElement('a');
      a.href = latestPayslip.file_data;
      a.download = latestPayslip.file_name || 'payslip.pdf';
      a.click();
    } else {
      navigate('/salary');
    }
  };

  return (
    <div className="greyt-dashboard">
      {/* Top Inspiration Bar */}
      <div className="greyt-top-quote-bar">
        <span className="quote-body">"Change is the law of life. And those who look only to the past or present are certain to miss the future."</span>
        <span className="quote-by">- John F. Kennedy</span>
      </div>

      {/* Regularization Prompt Alert if condition met */}
      {requiresRegularization && (
        <div className="dashboard-regularization-alert">
          <div className="alert-content">
            <span className="alert-icon">⚠️</span>
            <div>
              <strong>Regularization Required:</strong> {regularizeReason}
              <p>Shift timing is 10:00 AM to 07:00 PM. Deviations require manager approval.</p>
            </div>
          </div>
          <button 
            className="btn-alert-regularize"
            onClick={() => navigate('/attendance/regularization', { state: { date: todayLocalStr } })}
          >
            Apply Regularization
          </button>
        </div>
      )}

      {/* Dashboard Main Grid */}
      <div className="greyt-cards-grid">
        {/* 1. Review Card (Dynamic Pending Approvals for Manager!) */}
        <div className="greyt-card card-review">
          <div className="card-top-title-flex">
            <span>Review</span>
            {pendingApprovals.totalCount > 0 ? (
              <span className="pending-badge-counter">{pendingApprovals.totalCount} Pending</span>
            ) : null}
          </div>

          {pendingApprovals.totalCount === 0 ? (
            <div className="card-center-empty">
              <div className="clipboard-illus">📋</div>
              <p className="hurrah-msg">Hurrah! You've nothing to review.</p>
            </div>
          ) : (
            <div className="review-pending-items" style={{ maxHeight: '290px', overflowY: 'auto' }}>
              {/* Pending Background Verification task for this user */}
              {pendingApprovals.myBgvTask && (
                <div className="mini-approval-item" style={{ background: '#eff6ff', borderColor: '#93c5fd' }}>
                  <div className="item-badge-row">
                    <span className="badge-reg" style={{ background: '#dbeafe', color: '#1d4ed8' }}>BGV Required</span>
                    <span className="item-emp-name">{pendingApprovals.myBgvTask.employee_name}</span>
                  </div>
                  <div className="item-detail-text">{pendingApprovals.myBgvTask.title}</div>
                  <div className="item-action-btns">
                    <button
                      type="button"
                      className="btn-mini-approve"
                      onClick={() => window.dispatchEvent(new Event('open-bgv-modal'))}
                    >
                      Fill &amp; Submit BGV →
                    </button>
                  </div>
                </div>
              )}

              {/* Regularizations awaiting approval */}
              {pendingApprovals.regularizations.map(r => (
                <div key={`reg-${r.id}`} className="mini-approval-item">
                  <div className="item-badge-row">
                    <span className="badge-reg">{r.isException ? 'Needs Regularization' : 'Regularization'}</span>
                    <span className="item-emp-name">{r.employee_name || r.employee_id}</span>
                  </div>
                  <div className="item-detail-text">
                    {r.applied_dates}
                  </div>
                  <div className="item-reason-text">"{r.remarks || r.reason}"</div>
                  <div className="item-action-btns">
                    <button 
                      className="btn-mini-approve"
                      onClick={() => handleApproveReg(r)}
                      disabled={actionLoading === `reg-${r.id}`}
                    >
                      ✓ Approve
                    </button>
                    <button 
                      className="btn-mini-reject"
                      onClick={() => handleRejectReg(r)}
                      disabled={actionLoading === `reg-${r.id}`}
                    >
                      ✕ Reject
                    </button>
                  </div>
                </div>
              ))}

              {/* Leaves awaiting approval */}
              {pendingApprovals.leaves.map(l => (
                <div key={`leave-${l.id}`} className="mini-approval-item">
                  <div className="item-badge-row">
                    <span className="badge-leave">Leave ({l.leave_type_code})</span>
                    <span className="item-emp-name">{l.employee_name || l.employee_id}</span>
                  </div>
                  <div className="item-detail-text">
                    {l.from_date} to {l.to_date} ({l.days} day)
                  </div>
                  <div className="item-reason-text">"{l.reason}"</div>
                  <div className="item-action-btns">
                    <button 
                      className="btn-mini-approve"
                      onClick={() => handleApproveLeave(l.id)}
                      disabled={actionLoading === `leave-${l.id}`}
                    >
                      ✓ Approve
                    </button>
                    <button 
                      className="btn-mini-reject"
                      onClick={() => handleRejectLeave(l.id)}
                      disabled={actionLoading === `leave-${l.id}`}
                    >
                      ✕ Reject
                    </button>
                  </div>
                </div>
              ))}

              <button className="link-view-all-approvals" onClick={() => navigate('/todo')}>
                Go to To Do / All Approvals →
              </button>
            </div>
          )}
        </div>

        {/* 2. Attendance Clock Card */}
        <div className="greyt-card card-attendance">
          <div className="att-card-header">
            <div className="att-date-title">{dateStr}</div>
            <span className={`status-live-dot ${signedIn ? 'active' : 'inactive'}`}></span>
          </div>
          <div className="att-schedule-line">{dayStr} | 10:00 AM To 07:00 PM</div>
          
          <div className="att-digital-clock">
            {timer.hours} : {timer.minutes} : {timer.seconds}
          </div>

          <div className="att-logged-subtext">
            {signedIn ? (
              <span className="text-active-log">● Logged work hours running since {attendance?.sign_in}</span>
            ) : attendance?.sign_out ? (
              <span className="text-completed-log">✓ Shift ended at {attendance.sign_out}</span>
            ) : (
              <span className="text-waiting-log">Ready to start shift (10:00 AM - 7:00 PM)</span>
            )}
          </div>

          <div className="att-card-footer">
            <button className="btn-view-swipes" onClick={() => navigate('/attendance/info')}>View Swipes</button>
            {signedIn ? (
              <button className="btn-greyt-signout" onClick={handleSignOut}>Sign Out</button>
            ) : (
              <button className="btn-greyt-signin" onClick={handleSignIn}>Sign In</button>
            )}
          </div>
        </div>

        {/* 3. Upcoming Holidays */}
        <div className="greyt-card card-holidays" onClick={() => navigate('/holiday-calendar')}>
          <div className="card-top-title-flex">
            <span>Upcoming Holidays</span>
            <span className="arrow-nav">→</span>
          </div>
          <div className="holiday-single-preview">
            <div className="holiday-date-day">
              <strong>{new Date(nextHoliday.date + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</strong>
              <span>{nextHoliday.day}</span>
            </div>
            <div className="holiday-title-name">{nextHoliday.name}</div>
          </div>
          <div className="view-calendar-link">View all holidays →</div>
        </div>

        {/* 4. Payslip Card */}
        <div className="greyt-card card-payslip">
          <div className="card-top-title-flex" onClick={() => navigate('/salary')}>
            <span>Payslip</span>
            <span className="arrow-nav">→</span>
          </div>
          <div className="payslip-top-section">
            <div className="donut-circle-wrap">
              <svg viewBox="0 0 36 36" className="circular-chart">
                <path className="circle-bg" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"/>
                <path className="circle-val" strokeDasharray="80, 100" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"/>
              </svg>
            </div>
            <div className="payslip-month-days">
              <span className="ps-month">{payslipDisplay.month}</span>
              <span className="ps-paid-days">{payslipDisplay.paidDays} Paid Days</span>
            </div>
          </div>

          <div className="payslip-breakdown">
            <div className="ps-line">
              <span className="dot dot-gross"></span> Gross Pay
              <span className="ps-val">{showSalary ? payslipDisplay.grossPay : '•••••'}</span>
            </div>
            <div className="ps-line">
              <span className="dot dot-ded"></span> Deduction
              <span className="ps-val">{showSalary ? payslipDisplay.deduction : '•••••'}</span>
            </div>
            <div className="ps-line">
              <span className="dot dot-net"></span> Net Pay
              <span className="ps-val">{showSalary ? payslipDisplay.netPay : '•••••'}</span>
            </div>
          </div>

          <div className="payslip-footer-actions">
            <button className="link-payslip-action" onClick={handleDownloadLatestPayslip}>
              {latestPayslip ? 'Download' : 'View Salary'}
            </button>
            <button className="link-payslip-action" onClick={() => setShowSalary(!showSalary)}>
              {showSalary ? 'Hide Salary' : 'Show Salary'}
            </button>
          </div>
        </div>

        {/* 5. Quick Access */}
        <div className="greyt-card card-quick-access">
          <div className="card-top-title">Quick Access</div>
          <div className="quick-access-layout">
            <div className="qa-links">
              <div className="qa-item" onClick={() => navigate('/salary')}>Reimbursement Payslip</div>
              <div className="qa-item" onClick={() => navigate('/salary')}>IT Statement</div>
              <div className="qa-item" onClick={() => navigate('/salary')}>YTD Reports</div>
              <div className="qa-item" onClick={() => navigate('/salary')}>Loan Statement</div>
            </div>
            <div className="qa-hint">
              Use quick access to view important salary details.
            </div>
          </div>
        </div>

        {/* 6. POI Card */}
        <div className="greyt-card card-mini-notice">
          <div className="card-top-title">POI</div>
          <div className="mini-notice-content">
            <span className="mini-icon">📝</span>
            <p>Hold on! You can submit your Proof of Investments (POI) once released.</p>
          </div>
        </div>

        {/* 7. IT Declaration */}
        <div className="greyt-card card-mini-notice">
          <div className="card-top-title">IT Declaration</div>
          <div className="mini-notice-content">
            <span className="mini-icon">📂</span>
            <p>Hold on! You can submit your Income Tax (IT) declaration once released.</p>
          </div>
        </div>

        {/* 8. Track Card */}
        <div className="greyt-card card-track">
          <div className="card-top-title">Track</div>
          <div className="track-center">
            <div className="track-graphic">🎯</div>
            <p>All good! You've nothing new to track.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
