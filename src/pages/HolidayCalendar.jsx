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

  return (
    <div className="holiday-calendar-view">
      {/* Top Header Row with Year Dropdown */}
      <div className="holiday-header-strip">
        <div className="holiday-title-box">
          <span className="turquoise-badge-square"></span>
          <h2>Holiday Calendar</h2>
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

      {/* 12 Month Cards Grid (matching Image 2) */}
      <div className="months-holiday-grid">
        {monthNames.map(m => {
          const monthHolidays = holidays.filter(h => {
            const hMonth = new Date(h.date).getMonth() + 1;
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
                    const dayNum = new Date(h.date).getDate();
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
      </div>
    </div>
  );
}

export default HolidayCalendar;
