import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

function HolidayCalendar() {
  const { token } = useAuth();
  const navigate = useNavigate();
  const [selectedYear, setSelectedYear] = useState('2026');
  const [holidays, setHolidays] = useState([]);

  useEffect(() => {
    fetch(`/api/holidays?year=${selectedYear}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(r => r.json())
      .then(d => setHolidays(d || []))
      .catch(console.error);
  }, [token, selectedYear]);

  const monthNames = [
    { num: 1, label: `JAN ${selectedYear}` },
    { num: 2, label: `FEB ${selectedYear}` },
    { num: 3, label: `MAR ${selectedYear}` },
    { num: 4, label: `APR ${selectedYear}` },
    { num: 5, label: `MAY ${selectedYear}` },
    { num: 6, label: `JUN ${selectedYear}` },
    { num: 7, label: `JUL ${selectedYear}` },
    { num: 8, label: `AUG ${selectedYear}` },
    { num: 9, label: `SEP ${selectedYear}` },
    { num: 10, label: `OCT ${selectedYear}` },
    { num: 11, label: `NOV ${selectedYear}` },
    { num: 12, label: `DEC ${selectedYear}` }
  ];

  const handleApplyRestricted = (holiday) => {
    navigate('/leave/apply', {
      state: {
        leaveType: 'Restricted Holiday',
        fromDate: holiday.date,
        toDate: holiday.date,
        reason: `Availing Restricted Holiday for ${holiday.name}`
      }
    });
  };

  const isDatedHoliday = (h) => /^\d{4}-\d{2}-\d{2}$/.test(h?.date || '');

  const formatTableDate = (h) => {
    if (h.displayDate) return h.displayDate;
    if (!isDatedHoliday(h)) return h.date || 'To be declared';
    return new Date(`${h.date}T00:00:00`).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    });
  };

  const tbdHolidays = holidays.filter(h => !isDatedHoliday(h));

  return (
    <div className="holiday-calendar-view">
      {/* Top Header Row with Year Dropdown */}
      <div className="holiday-header-strip">
        <div className="holiday-title-box">
          <span className="turquoise-badge-square"></span>
          <h2>Holiday Calendar {selectedYear}</h2>
        </div>

        <div className="holiday-year-select-box">
          <select 
            value={selectedYear} 
            onChange={(e) => setSelectedYear(e.target.value)}
            className="year-dropdown"
          >
            <option value="2026">2026</option>
            <option value="2027">2027</option>
          </select>
        </div>
      </div>

      {/* Official Holiday Schedule Table (matches 2027 calendar & preserves To be declared) */}
      <div className="reg-card-pane" style={{ marginBottom: '20px' }}>
        <h3 style={{ color: '#1e3a6e', marginBottom: '12px', fontSize: '18px' }}>Holiday Calendar {selectedYear}</h3>
        <table className="leave-data-table holiday-official-table">
          <thead>
            <tr>
              <th style={{ width: '56px', background: '#1e3a6e', color: '#ffffff' }}>#</th>
              <th style={{ background: '#1e3a6e', color: '#ffffff' }}>Holiday</th>
              <th style={{ background: '#1e3a6e', color: '#ffffff' }}>Date</th>
            </tr>
          </thead>
          <tbody>
            {holidays.map((h, idx) => (
              <tr key={h.id}>
                <td>{idx + 1}</td>
                <td>{h.name}</td>
                <td>
                  {isDatedHoliday(h) ? (
                    formatTableDate(h)
                  ) : (
                    <span style={{ color: '#475569', fontStyle: 'italic' }}>To be declared</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {tbdHolidays.length > 0 && (
          <p style={{ marginTop: '10px', fontSize: '13px', fontStyle: 'italic', color: '#64748b' }}>
            Dates marked &quot;To be declared&quot; depend on the lunar calendar and will be announced closer to the dates.
          </p>
        )}
      </div>

      {/* 12 Month Cards Grid */}
      <div className="months-holiday-grid">
        {monthNames.map(m => {
          const monthHolidays = holidays.filter(h => {
            if (!isDatedHoliday(h)) return false;
            const hMonth = new Date(`${h.date}T00:00:00`).getMonth() + 1;
            return hMonth === m.num;
          });

          return (
            <div key={m.num} className="month-holiday-card">
              <div className="month-card-title">{m.label}</div>

              {monthHolidays.length === 0 ? (
                <div className="no-holidays-center">No Holidays</div>
              ) : (
                <div className="month-holiday-list">
                  {monthHolidays.map(h => {
                    const dayNum = new Date(`${h.date}T00:00:00`).getDate();
                    const dayFormatted = dayNum < 10 ? `0${dayNum}` : `${dayNum}`;

                    return (
                      <div key={h.id} className="holiday-row-item">
                        <div className="h-date-box">
                          <span className="h-date-num">{dayFormatted}</span>
                          <span className="h-day-name">{h.day}</span>
                        </div>
                        <div className="h-desc-box">
                          <span className="h-festival-name">{h.name}</span>
                        </div>
                        {h.canApply && (
                          <button 
                            className="btn-apply-holiday"
                            onClick={() => handleApplyRestricted(h)}
                          >
                            Apply
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}

        {tbdHolidays.length > 0 && (
          <div className="month-holiday-card">
            <div className="month-card-title">TO BE DECLARED ({selectedYear})</div>
            <div className="month-holiday-list">
              {tbdHolidays.map(h => (
                <div key={h.id} className="holiday-row-item">
                  <div className="h-date-box">
                    <span className="h-date-num" style={{ fontSize: '11px' }}>TBD</span>
                    <span className="h-day-name">Lunar</span>
                  </div>
                  <div className="h-desc-box">
                    <span className="h-festival-name">{h.name}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default HolidayCalendar;
