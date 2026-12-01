import React, { useState } from 'react';
import { useNavigate, useLocation, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function SetPassword() {
  const location = useLocation();
  const navigate = useNavigate();
  const { login } = useAuth();
  const { employeeId, name } = location.state || {};

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!employeeId) {
    return <Navigate to="/login" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/set-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ employeeId, password }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Failed to set password');
        return;
      }

      login(data.token, data.user);
      navigate('/');
    } catch (err) {
      setError('Server error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="greythr-login-wrapper">
      <div className="login-top-bar">
        <div className="login-logo-pill">
          <img src="/steadyrabbit-logo.png" alt="SteadyRabbit" className="login-brand-logo-img" />
        </div>
      </div>

      <div className="login-main-container">
        <div className="login-left-pane">
          <div className="left-hero-text">
            <h2>First-time Account Activation</h2>
            <p className="left-hero-sub">
              Create your personal password for <strong>SteadyRabbit Official</strong> to access attendance, leaves, and approvals.
            </p>
          </div>
        </div>

        <div className="login-right-pane">
          <div className="login-card-box">
            <h1 className="login-heading">Welcome, {name}!</h1>
            <p className="login-subtext">
              Set up your password for Employee ID <strong>#{employeeId}</strong>
            </p>

            <form onSubmit={handleSubmit} className="login-actual-form">
              <div className="form-field-unit">
                <label>New Password <span className="req">*</span></label>
                <input
                  type="password"
                  placeholder="Min 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
                  className="greythr-input"
                  autoFocus
                />
              </div>

              <div className="form-field-unit" style={{ marginTop: '14px', marginBottom: '18px' }}>
                <label>Confirm Password <span className="req">*</span></label>
                <input
                  type="password"
                  placeholder="Re-enter password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  className="greythr-input"
                />
              </div>

              {error && <div className="login-error-msg">{error}</div>}

              <button type="submit" className="greythr-submit-btn" disabled={loading}>
                {loading ? 'Setting up...' : 'Set Password & Login'}
              </button>

              <div className="login-card-footer">
                <button type="button" className="signup-link" onClick={() => navigate('/login')}>
                  ← Back to Login
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

export default SetPassword;
