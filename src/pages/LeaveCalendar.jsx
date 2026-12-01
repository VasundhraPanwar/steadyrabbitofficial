import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

function LeaveCalendar() {
  const { token, user } = useAuth();
  const [filterType, setFilterType] = useState('Me');
  const [searchEmp, setSearchEmp] = useState('');
  const [leaveRequests, setLeaveRequests] = useState([]);
  const [holidays, setHolidays] = useState([]);

  useEffect(() => {
    fetch('/api/leave/requests?status=Approved', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(r => r.json())
      .then(d => setLeaveRequests(d || []))
      .catch(console.error);

    fetch('/api/holidays?year=2026', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(r => r.json())
      .then(d => setHolidays(d || []))
      .catch(console.error);
  }, [token]);

  // November 2026: 30 days, 1 Nov is Sunday
  const days = [];
  for (let d = 1; d <= 30; d++) {
    const dStr = d < 10 ? `0${d}` : `${d}`;
    const dateFull = `2026-11-${dStr}`;
    const isToday = (d === 23);
    const dayHolidays = holidays.filter(h => h.date === dateFull);
    const hasGeneralHoliday = dayHolidays.some(h => h.type === 'General Holiday' || h.type === 'Festival');
    const hasRestrictedHoliday = dayHolidays.some(h => h.type === 'Restricted Holiday');

    days.push({
      num: dStr,
      isToday,
      hasGeneralHoliday: d === 9 || d === 10 || hasGeneralHoliday,
      hasRestrictedHoliday: hasRestrictedHoliday
    });
  }

  const filteredTransactions = leaveRequests.filter(r => 
    !searchEmp || (r.employee_name && r.employee_name.toLowerCase().includes(searchEmp.toLowerCase()))
  );

  return (
    <div className="leave-calendar-screen">
      {/* Top Filter and Download Action */}
      <div className="leave-cal-top-strip">
        <div className="filter-type-box">
          <label>Filter Type</label>
          <select 
            value={filterType} 
            onChange={(e) => setFilterType(e.target.value)}
            className="cal-filter-select"
          >
            <option value="Me">Me</option>
            <option value="All">All Employees</option>
          </select>
        </div>

        <button className="btn-blue-download" onClick={() => alert('Exporting Leave Calendar report...')}>
          ⬇
        </button>
      </div>

      {/* Main Two-Column View: Left Calendar + Right Leave Transactions */}
      <div className="leave-cal-split-layout">
        {/* Left Calendar Grid */}
        <div className="leave-cal-left-pane">
          <div className="cal-nav-row">
            <span className="cal-nav-arrow">‹ Prev</span>
            <h3 className="cal-month-header">November 2026</h3>
            <span className="cal-nav-arrow">Next ›</span>
          </div>

          <div className="cal-weekday-strip">
            <span>Sun</span>
            <span>Mon</span>
            <span>Tue</span>
            <span>Wed</span>
            <span>Thu</span>
            <span>Fri</span>
            <span>Sat</span>
          </div>

          <div className="cal-matrix-grid">
            {days.map(d => (
              <div key={d.num} className={`cal-cell-unit ${d.isToday ? 'today-active-cell' : ''}`}>
                <div className="cell-num-row">
                  <span className={`day-number ${d.isToday ? 'today-number-badge' : ''}`}>{d.num}</span>
                  <div className="cell-dots">
                    {d.hasGeneralHoliday && <span className="purple-dot-indicator" title="General Holiday"></span>}
                    {d.hasRestrictedHoliday && <span className="yellow-dot-indicator" title="Restricted Holiday"></span>}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Bottom Legends matching Image 1 */}
          <div className="leave-cal-legends">
            <span className="team-counter">Team on Leave <strong>0</strong></span>
            <span className="legend-tag"><span className="legend-dot-yellow"></span> Restricted Holiday</span>
            <span className="legend-tag"><span className="legend-dot-purple"></span> General Holiday</span>
          </div>
        </div>

        {/* Right Side Transactions Panel */}
        <div className="leave-cal-right-pane">
          <div className="search-trans-box">
            <input 
              type="text" 
              placeholder="Search Employee" 
              value={searchEmp}
              onChange={(e) => setSearchEmp(e.target.value)}
              className="trans-search-input"
            />
            <span className="search-icon-btn">🔍</span>
            <span className="filter-icon-btn">🏷️</span>
          </div>

          <div className="transactions-card">
            <div className="trans-card-header">
              <span>Leave Transactions ({filteredTransactions.length})</span>
              <span className="chevron-icon">ˇ</span>
            </div>

            <div className="trans-table-wrap">
              <table className="trans-table">
                <thead>
                  <tr>
                    <th>Employee</th>
                    <th>Number of days</th>
                    <th>From-To</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTransactions.length === 0 ? (
                    <tr>
                      <td colSpan="3" className="empty-trans-cell">
                        <div className="empty-laptop-graphic">💻</div>
                        <p className="no-emp-msg">No Employees are on leave</p>
                      </td>
                    </tr>
                  ) : (
                    filteredTransactions.map(t => (
                      <tr key={t.id}>
                        <td>{t.employee_name || t.employee_id}</td>
                        <td>1 day</td>
                        <td>{t.from_date} to {t.to_date}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LeaveCalendar;
