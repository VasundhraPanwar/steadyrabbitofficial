import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

function LeaveBalances() {
  const { token } = useAuth();
  const [balances, setBalances] = useState([]);

  useEffect(() => {
    fetch('/api/leave/balances', { headers: { 'Authorization': `Bearer ${token}` } })
      .then(r => r.json())
      .then(d => setBalances(d));
  }, [token]);

  return (
    <div className="leave-page">
      <div className="page-header">
        <span className="material-icons-outlined page-icon">account_balance</span>
        <h2>Leave Balances</h2>
      </div>

      <div className="balance-grid">
        {balances.map(b => {
          const available = Math.max(0, Number((b.total - b.used - b.pending).toFixed(2)));
          const usedPercent = b.total > 0 ? Math.round((b.used / b.total) * 100) : 0;
          
          return (
            <div key={b.id} className="balance-card">
              <div className="balance-header">
                <span className="balance-code">{b.leave_type_code}</span>
                <span className="balance-name">{b.leave_type_name}</span>
              </div>
              <div className="balance-chart">
                <svg viewBox="0 0 36 36" className="donut-chart small">
                  <path className="donut-ring" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="#e8e8e8" strokeWidth="4"/>
                  <path className="donut-segment" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke={usedPercent > 75 ? '#e74c3c' : usedPercent > 50 ? '#f39c12' : '#27ae60'} strokeWidth="4" strokeDasharray={`${usedPercent}, 100`}/>
                </svg>
                <span className="balance-available">{available}</span>
              </div>
              <div className="balance-details">
                <div className="balance-row">
                  <span>Total</span>
                  <span className="balance-val">{b.total}</span>
                </div>
                <div className="balance-row">
                  <span>Used</span>
                  <span className="balance-val used">{b.used}</span>
                </div>
                <div className="balance-row">
                  <span>Pending</span>
                  <span className="balance-val pending">{b.pending}</span>
                </div>
                <div className="balance-row">
                  <span>Available</span>
                  <span className="balance-val available">{available}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default LeaveBalances;
