import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

function AttendanceInfo() {
  const { token } = useAuth();
  const navigate = useNavigate();

  const now = new Date();
  const initialMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const [selectedMonth, setSelectedMonth] = useState(initialMonth);
  const [summary, setSummary] = useState(null);
  const [selectedDayNum, setSelectedDayNum] = useState(now.getDate());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/attendance/summary?month=${selectedMonth}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(r => r.json())
      .then(d => {
        setSummary(d);
        if (d?.days?.length) {
          const todayMatch = d.days.find(day => day.isToday);
          if (todayMatch) {
            setSelectedDayNum(todayMatch.dateNum);
          } else {
            const firstException = d.days.find(day => day.needsRegularization);
            setSelectedDayNum(firstException ? firstException.dateNum : 1);
          }
        }
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, [token, selectedMonth]);

  const changeMonth = (delta) => {
    const [y, m] = selectedMonth.split('-').map(Number);
    const nextDate = new Date(y, m - 1 + delta, 1);
    const nextMonthStr = `${nextDate.getFullYear()}-${String(nextDate.getMonth() + 1).padStart(2, '0')}`;
    setSelectedMonth(nextMonthStr);
  };

  const formatMonthLabel = (ym) => {
    const [y, m] = ym.split('-').map(Number);
    return new Date(y, m - 1, 1).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
  };

  const days = summary?.days || [];
  const stats = summary?.stats || { avgWorkHrs: '00:00', absentCount: 0, lateInCount: 0, exceptionCount: 0, presentCount: 0 };
  const activeDayObj = days.find(d => d.dateNum === selectedDayNum) || days[0];

  const exceptionDays = days.filter(d => d.needsRegularization);

  const handleRegularizeDay = (dayObj) => {
    const target = dayObj || activeDayObj;
    if (!target) return;

    const presetReason = target.isAbsent
      ? 'Absent - Forgot to Swipe In / Out (Not Signed In)'
      : target.isLateIn
        ? 'Late swipe-in (Traffic / Commute Delay)'
        : 'Work extended beyond 7:00 PM (Shift Overtime / Releases)';

    navigate('/attendance/regularization', {
      state: {
        date: target.date,
        reason: presetReason,
        fromTime: target.record?.sign_in ? target.record.sign_in.slice(0, 5) : '10:00',
        toTime: target.record?.sign_out ? target.record.sign_out.slice(0, 5) : '19:00'
      }
    });
  };

  const formatWorkDuration = (secs) => {
    if (!secs || secs <= 0) return '--';
    const h = String(Math.floor(secs / 3600)).padStart(2, '0');
    const m = String(Math.floor((secs % 3600) / 60)).padStart(2, '0');
    const s = String(secs % 60).padStart(2, '0');
    return `${h}:${m}:${s}`;
  };

  const leadingEmptyCells = Array.from({ length: summary?.firstDayOfWeek || 0 });

  return (
    <div className="attendance-info-page">
      {/* Top Banner Notice */}
      <div className="att-info-alerts-row">
        <div className={`exception-badge-pill ${stats.exceptionCount === 0 ? 'all-clear-pill' : ''}`}>
          <span className="ex-icon">{stats.exceptionCount > 0 ? '⚠️' : '✅'}</span>
          {stats.exceptionCount > 0
            ? `${stats.absentCount} absent day(s) & ${stats.lateInCount} late-in day(s) — ${stats.exceptionCount} require regularization`
            : '0 pending exception day(s)'}
        </div>
        <div className="access-card-alert">
          <span className="info-circle-icon">ℹ️</span> Shift: 10:00 AM to 07:00 PM (Days without sign-in & leave are marked Absent)
        </div>
      </div>

      {/* 4 Metric Cards */}
      <div className="att-metrics-grid">
        <div className="metric-box">
          <div className="metric-title">AVG. WORK HRS</div>
          <div className="metric-value">{stats.avgWorkHrs}</div>
          <div className="metric-sub text-muted">{stats.presentCount} present day(s)</div>
        </div>

        <div className="metric-box metric-absent-box">
          <div className="metric-title">DAYS ABSENT</div>
          <div className={`metric-value ${stats.absentCount > 0 ? 'text-danger' : ''}`}>{stats.absentCount}</div>
          <div className="metric-sub negative">Not signed in &amp; no leave</div>
        </div>

        <div className="metric-box">
          <div className="metric-title">LATE IN DAYS</div>
          <div className={`metric-value ${stats.lateInCount > 0 ? 'text-warn' : ''}`}>{stats.lateInCount}</div>
          <div className="metric-sub text-muted">Signed in after 10:00 AM</div>
        </div>

        <div className="metric-box">
          <div className="metric-title">REGULARIZATION NEEDED</div>
          <div className={`metric-value ${stats.exceptionCount > 0 ? 'text-danger' : ''}`}>{stats.exceptionCount}</div>
          <div className="metric-sub text-blue">Pending action</div>
        </div>
      </div>

      {/* Main Two-Column View: Calendar + Details Pane */}
      <div className="att-calendar-split-pane">
        {/* Left Calendar Grid */}
        <div className="att-grid-left">
          <div className="att-month-nav-bar">
            <button type="button" className="cal-month-btn" onClick={() => changeMonth(-1)}>‹ Prev</button>
            <h3 className="att-month-heading">{formatMonthLabel(selectedMonth)}</h3>
            <button type="button" className="cal-month-btn" onClick={() => changeMonth(1)}>Next ›</button>
          </div>

          <div className="att-grid-headers">
            <span>Sun</span>
            <span>Mon</span>
            <span>Tue</span>
            <span>Wed</span>
            <span>Thu</span>
            <span>Fri</span>
            <span>Sat</span>
          </div>

          {loading ? (
            <div style={{ padding: '40px', textAlign: 'center', color: '#7a869a' }}>Loading attendance...</div>
          ) : (
            <div className="att-days-grid">
              {leadingEmptyCells.map((_, idx) => (
                <div key={`empty-${idx}`} className="att-day-cell empty-cell"></div>
              ))}

              {days.map(d => (
                <div 
                  key={d.date}
                  className={`att-day-cell ${d.isToday ? 'current-selected-day' : ''} ${selectedDayNum === d.dateNum ? 'user-active-day' : ''} ${d.isWeekend ? 'off-day-cell' : 'work-day-cell'} ${d.isAbsent ? 'absent-day-cell' : ''} ${d.isLateIn ? 'late-day-cell' : ''}`}
                  onClick={() => setSelectedDayNum(d.dateNum)}
                >
                  <div className="day-cell-top">
                    <span className="date-number">{d.dateNum < 10 ? `0${d.dateNum}` : d.dateNum}</span>
                    {d.isWeekend && <span className="weekend-marker">🗕</span>}
                    {!d.isWeekend && d.needsRegularization && (
                      <span className="exception-mini-dot" title={d.label}>!</span>
                    )}
                  </div>
                  
                  <div className="day-cell-status">
                    {d.statusType !== '-' ? (
                      <span className={`status-badge-letter ${d.statusType.toLowerCase()} ${d.isLateIn ? 'late-badge' : ''}`}>
                        {d.statusType}
                      </span>
                    ) : (
                      <span className="status-upcoming-dash">-</span>
                    )}
                  </div>

                  <div className="day-cell-bottom-row">
                    {d.regStatus === 'Pending' && <span className="mini-reg-tag pending">REG..</span>}
                    {d.regStatus === 'Approved' && <span className="mini-reg-tag approved">REG✓</span>}
                    {d.isLateIn && !d.regStatus && <span className="mini-late-tag">LATE</span>}
                    {d.shift && <span className="day-cell-shift">{d.shift}</span>}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Legends */}
          <div className="att-legends-strip">
            <span className="leg-label">Legends:</span>
            <span><span className="leg-dot p-dot"></span> P Present</span>
            <span><span className="leg-dot a-dot"></span> A Absent</span>
            <span><span className="leg-dot o-dot"></span> O Off Day</span>
            <span><span className="leg-dot h-dot"></span> H Holiday</span>
            <span><span className="leg-dot l-dot"></span> L Leave</span>
            <span><span className="leg-dot late-dot"></span> ! Late / Regularize</span>
          </div>
        </div>

        {/* Right Details Panel */}
        <div className="att-details-right">
          {activeDayObj && (
            <>
              <div className="day-shift-banner">
                <div className="day-date-big">{activeDayObj.dateNum}</div>
                <div className="day-shift-meta">
                  <div className="shift-name-title">
                    {activeDayObj.isWeekend ? 'Weekly Off Day' : '10:00 Am To 07:00 Pm (GEN1)'}
                  </div>
                  <div className="shift-sub-info">
                    {activeDayObj.date} | Shift : 10:00 to 19:00 Attendance Scheme
                  </div>
                </div>
              </div>

              <div className="processed-on-section">
                <div className="processed-title">Attendance Log for {activeDayObj.date}</div>
                <div className="table-responsive">
                  <table className="processed-table">
                    <thead>
                      <tr>
                        <th>First In</th>
                        <th>Last Out</th>
                        <th>Late In</th>
                        <th>Early Out</th>
                        <th>Total Work Hrs</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td>{activeDayObj.record?.sign_in || '--'}</td>
                        <td>{activeDayObj.record?.sign_out || '--'}</td>
                        <td className={activeDayObj.isLateIn ? 'text-danger-bold' : ''}>
                          {activeDayObj.lateInStr}
                        </td>
                        <td>{activeDayObj.earlyOutStr}</td>
                        <td>
                          {activeDayObj.record?.total_work_seconds
                            ? formatWorkDuration(activeDayObj.record.total_work_seconds)
                            : '--'}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="status-details-section">
                <div className="details-header">Status Details</div>
                <div className="status-kv-row">
                  <span className="kv-label">Status:</span>
                  <span className={`kv-val ${activeDayObj.isAbsent ? 'text-danger-bold' : ''}`}>
                    {activeDayObj.label}
                  </span>
                </div>
                <div className="status-kv-row">
                  <span className="kv-label">Remarks:</span>
                  <span className="kv-val">
                    {activeDayObj.record?.regularization_reason ||
                      (activeDayObj.isAbsent
                        ? 'No sign-in recorded and no leave applied'
                        : 'Normal attendance')}
                  </span>
                </div>
                {activeDayObj.regStatus && (
                  <div className="status-kv-row">
                    <span className="kv-label">Regularization:</span>
                    <span className="kv-val"><strong>{activeDayObj.regStatus}</strong></span>
                  </div>
                )}
                <div className="status-kv-row">
                  <span className="kv-label">Work Policy:</span>
                  <span className="kv-val">
                    Standard Shift (10:00 AM - 07:00 PM). Absent days, late-in after 10:00 AM, or late hours require regularization.
                  </span>
                </div>

                <div className="regularize-action-box">
                  {activeDayObj.regStatus === 'Pending' ? (
                    <span className="status-pill-badge badge-pending">
                      Regularization Pending Manager Approval
                    </span>
                  ) : activeDayObj.regStatus === 'Approved' ? (
                    <span className="status-pill-badge badge-approved">
                      Regularization Approved
                    </span>
                  ) : !activeDayObj.isWeekend && !activeDayObj.isFuture && activeDayObj.statusType !== 'H' && activeDayObj.statusType !== 'L' ? (
                    <button className="btn-apply-regularize" onClick={() => handleRegularizeDay(activeDayObj)}>
                      {activeDayObj.isAbsent
                        ? `Regularize Absent Day (${activeDayObj.date})`
                        : activeDayObj.isLateIn
                          ? `Regularize Late In (${activeDayObj.date})`
                          : `Request Regularization for ${activeDayObj.date}`}
                    </button>
                  ) : null}
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Quick Regularization List for All Absent & Late-In Days */}
      {exceptionDays.length > 0 && (
        <div className="absent-regularize-panel">
          <div className="panel-header-row">
            <h3>Days Absent &amp; Late-In Requiring Regularization ({exceptionDays.length})</h3>
            <span className="panel-sub-note">Select a day below to submit a regularization reason to your manager</span>
          </div>
          <div className="exception-days-table-wrap">
            <table className="leave-data-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Status</th>
                  <th>First In</th>
                  <th>Issue / Reason</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {exceptionDays.map(d => (
                  <tr key={d.date}>
                    <td><strong>{d.date}</strong></td>
                    <td>
                      <span className={`status-chip ${d.isAbsent ? 'rejected' : 'pending'}`}>
                        {d.isAbsent ? 'Absent (A)' : 'Late In (P)'}
                      </span>
                    </td>
                    <td>{d.record?.sign_in || 'Not Signed In'}</td>
                    <td>{d.label}</td>
                    <td>
                      <button
                        className="btn-apply-regularize btn-sm-reg"
                        onClick={() => handleRegularizeDay(d)}
                      >
                        Apply Regularization
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export default AttendanceInfo;
