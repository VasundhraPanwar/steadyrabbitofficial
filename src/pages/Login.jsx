import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Login() {
  const [mode, setMode] = useState('login'); // 'login' or 'signup'
  const [employeeInput, setEmployeeInput] = useState('vasundhra.panwar@steadyrabbit.in');
  const [password, setPassword] = useState('');
  const [signupForm, setSignupForm] = useState({
    name: '',
    employeeId: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [step, setStep] = useState('id'); // 'id' or 'password'
  const [error, setError] = useState('');
  const [infoMsg, setInfoMsg] = useState('');
  const [empData, setEmpData] = useState(null);
  const [isCaptchaChecked, setIsCaptchaChecked] = useState(true);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleEmployeeInputChange = (e) => {
    setEmployeeInput(e.target.value);
    if (step === 'password') {
      setStep('id');
      setPassword('');
      setEmpData(null);
    }
  };

  const handleSearchOrSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfoMsg('');

    if (!isCaptchaChecked) {
      setError('Please verify that you are not a robot.');
      return;
    }

    setLoading(true);
    try {
      if (step === 'id') {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ employeeId: employeeInput, password: '' }),
        });
        const data = await res.json();

        if (data.requiresPasswordSetup) {
          navigate('/set-password', { state: { employeeId: data.employeeId, name: data.name } });
          return;
        }

        if (data.requiresPassword) {
          setEmpData(data);
          setStep('password');
          return;
        }

        if (!res.ok) {
          setError(data.error || 'Employee not found. Please enter a valid ID (e.g. SR-0047) or Email.');
          return;
        }

        login(data.token, data.user);
        navigate('/');
      } else {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ employeeId: employeeInput, password }),
        });
        const data = await res.json();

        if (data.requiresPasswordSetup) {
          navigate('/set-password', { state: { employeeId: data.employeeId, name: data.name } });
          return;
        }

        if (!res.ok) {
          setError(data.error || 'Incorrect password.');
          return;
        }

        login(data.token, data.user);
        navigate('/');
      }
    } catch (err) {
      setError('Unable to reach server. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSignupSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfoMsg('');

    if (!isCaptchaChecked) {
      setError('Please verify that you are not a robot.');
      return;
    }

    if (!signupForm.employeeId.trim() && !signupForm.email.trim()) {
      setError('Please enter your Employee ID or Official Email.');
      return;
    }

    if (signupForm.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    if (signupForm.password !== signupForm.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: signupForm.name,
          employeeId: signupForm.employeeId,
          email: signupForm.email,
          password: signupForm.password
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Sign up failed. Please check your details.');
        return;
      }

      login(data.token, data.user);
      navigate('/');
    } catch (err) {
      setError('Unable to reach server. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const switchMode = (targetMode) => {
    setMode(targetMode);
    setError('');
    setInfoMsg('');
    setStep('id');
    setPassword('');
    setEmpData(null);
  };

  return (
    <div className="greythr-login-wrapper">
      {/* Top Left Logo */}
      <div className="login-top-bar">
        <div className="login-logo-pill">
          <img src="/steadyrabbit-logo.png" alt="SteadyRabbit" className="login-brand-logo-img" />
        </div>
      </div>

      <div className="login-main-container">
        {/* Left Side: Marketing / Attendance feature preview */}
        <div className="login-left-pane">
          <div className="left-hero-text">
            <h2>Worked holidays getting lost in reports?</h2>
            <p className="left-hero-sub">
              Custom labels now make <strong>Worked Holidays</strong>, <strong>Off Days</strong> & <strong>Rest Days</strong> instantly identifiable.
            </p>
          </div>

          <div className="attendance-preview-card">
            <div className="preview-table-header">
              <span className="col-emp">Employee</span>
              <span>19<small>Mon</small></span>
              <span>20<small>Tue</small></span>
              <span>21<small>Wed</small></span>
              <span>22<small>Thu</small></span>
              <span>23<small>Fri</small></span>
              <span>24<small>Sat</small></span>
              <span>25<small>Sun</small></span>
            </div>

            <div className="preview-row">
              <div className="preview-emp-cell">
                <div className="preview-avatar blue-av">V</div>
                <div>
                  <div className="emp-row-name">Vijay</div>
                  <div className="emp-row-id">#1777</div>
                </div>
              </div>
              <span className="badge badge-p">P</span>
              <span className="badge badge-do">DO</span>
              <span className="badge badge-p">P</span>
              <span className="badge badge-p">P</span>
              <span className="badge badge-p">P</span>
              <span className="badge badge-hw">HW</span>
              <span className="badge badge-p">P</span>
            </div>

            <div className="preview-row">
              <div className="preview-emp-cell">
                <div className="preview-avatar purple-av">S</div>
                <div>
                  <div className="emp-row-name">Shreya</div>
                  <div className="emp-row-id">#2107</div>
                </div>
              </div>
              <span className="badge badge-dow">DOW</span>
              <span className="badge badge-rdw">RDW</span>
              <span className="badge badge-p">P</span>
              <span className="badge badge-dow">DOW</span>
              <span className="badge badge-p">P</span>
              <span className="badge badge-w">W</span>
              <span className="badge badge-p">P</span>
            </div>

            <div className="preview-legend">
              <span><span className="dot dot-green"></span> Present</span>
              <span><span className="dot dot-orange"></span> Day Off</span>
              <span><span className="dot dot-purple"></span> Rest Day Worked</span>
              <span><span className="dot dot-cyan"></span> Holiday</span>
              <span><span className="dot dot-red"></span> Day Off Worked</span>
              <span><span className="dot dot-dark"></span> Holiday Worked</span>
            </div>
          </div>

          <p className="preview-footer-note">Every attendance exception, now clearly visible.</p>
          <button
            type="button"
            className="btn-know-how"
            onClick={() => setInfoMsg('Tip: Enter your SteadyRabbit Employee ID (e.g. SR-0047, TN-0011, SR-0032) or Official Email to sign in or set your password.')}
          >
            Know How!
          </button>
        </div>

        {/* Right Side: The GreytHR styled Login / Sign Up Box */}
        <div className="login-right-pane">
          <div className="login-card-box">
            {mode === 'login' ? (
              <>
                <h1 className="login-heading">Login to SteadyRabbit</h1>
                <p className="login-subtext">Find out the portal URL for your company</p>

                <form onSubmit={handleSearchOrSubmit} className="login-actual-form">
                  <div className="form-field-unit">
                    <label>Official Email or Employee ID <span className="req">*</span></label>
                    <input
                      type="text"
                      value={employeeInput}
                      onChange={handleEmployeeInputChange}
                      placeholder="e.g. SR-0047 or vasundhra.panwar@steadyrabbit.in"
                      required
                      className="greythr-input"
                      autoFocus
                    />
                  </div>

                  {step === 'password' && (
                    <div className="form-field-unit" style={{ marginTop: '14px' }}>
                      <label>Password <span className="req">*</span></label>
                      <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter your password"
                        required
                        className="greythr-input"
                        autoFocus
                      />
                      {empData && (
                        <div style={{ fontSize: '12px', color: '#6B4C9A', marginTop: '4px', display: 'flex', justifyContent: 'space-between' }}>
                          <span>Signing in as <strong>{empData.name}</strong></span>
                          <button
                            type="button"
                            className="inline-text-btn"
                            onClick={() => navigate('/set-password', { state: { employeeId: empData.employeeId, name: empData.name } })}
                          >
                            Reset Password
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Recaptcha simulator box matching screenshot */}
                  <div className="recaptcha-box">
                    <div className="captcha-left" onClick={() => setIsCaptchaChecked(!isCaptchaChecked)}>
                      <div className={`captcha-checkbox ${isCaptchaChecked ? 'checked' : ''}`}>
                        {isCaptchaChecked && <span className="captcha-checkmark">✔</span>}
                      </div>
                      <span className="captcha-text">I'm not a robot</span>
                    </div>
                    <div className="captcha-right">
                      <div className="captcha-logo-icon">🔄</div>
                      <span className="captcha-logo-text">reCAPTCHA</span>
                    </div>
                  </div>

                  {infoMsg && <div className="login-info-msg">{infoMsg}</div>}
                  {error && <div className="login-error-msg">{error}</div>}

                  <button type="submit" className="greythr-submit-btn" disabled={loading}>
                    {loading ? 'Please wait...' : (step === 'id' ? 'Search' : 'Sign In')}
                  </button>

                  <div className="login-card-footer">
                    Don't have a SteadyRabbit account?{' '}
                    <button type="button" className="signup-link" onClick={() => switchMode('signup')}>
                      Sign up
                    </button>
                  </div>
                </form>
              </>
            ) : (
              <>
                <h1 className="login-heading">Sign up for SteadyRabbit</h1>
                <p className="login-subtext">Create your employee account or activate your ID</p>

                <form onSubmit={handleSignupSubmit} className="login-actual-form">
                  <div className="form-field-unit">
                    <label>Full Name <span className="req">*</span></label>
                    <input
                      type="text"
                      value={signupForm.name}
                      onChange={(e) => setSignupForm({ ...signupForm, name: e.target.value })}
                      placeholder="e.g. Vasundhra Panwar"
                      required
                      className="greythr-input"
                      autoFocus
                    />
                  </div>

                  <div className="form-field-unit" style={{ marginTop: '12px' }}>
                    <label>Employee ID <span className="req">*</span></label>
                    <input
                      type="text"
                      value={signupForm.employeeId}
                      onChange={(e) => setSignupForm({ ...signupForm, employeeId: e.target.value })}
                      placeholder="e.g. SR-0047"
                      required
                      className="greythr-input"
                    />
                  </div>

                  <div className="form-field-unit" style={{ marginTop: '12px' }}>
                    <label>Official Email</label>
                    <input
                      type="email"
                      value={signupForm.email}
                      onChange={(e) => setSignupForm({ ...signupForm, email: e.target.value })}
                      placeholder="name@steadyrabbit.in"
                      className="greythr-input"
                    />
                  </div>

                  <div className="form-field-unit" style={{ marginTop: '12px' }}>
                    <label>Create Password <span className="req">*</span></label>
                    <input
                      type="password"
                      value={signupForm.password}
                      onChange={(e) => setSignupForm({ ...signupForm, password: e.target.value })}
                      placeholder="Minimum 6 characters"
                      required
                      minLength={6}
                      className="greythr-input"
                    />
                  </div>

                  <div className="form-field-unit" style={{ marginTop: '12px', marginBottom: '16px' }}>
                    <label>Confirm Password <span className="req">*</span></label>
                    <input
                      type="password"
                      value={signupForm.confirmPassword}
                      onChange={(e) => setSignupForm({ ...signupForm, confirmPassword: e.target.value })}
                      placeholder="Re-enter password"
                      required
                      className="greythr-input"
                    />
                  </div>

                  {error && <div className="login-error-msg">{error}</div>}

                  <button type="submit" className="greythr-submit-btn" disabled={loading}>
                    {loading ? 'Creating Account...' : 'Create Account & Login'}
                  </button>

                  <div className="login-card-footer">
                    Already have a SteadyRabbit account?{' '}
                    <button type="button" className="signup-link" onClick={() => switchMode('login')}>
                      Login
                    </button>
                  </div>
                </form>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Floating Chat Icon */}
      <div
        className="floating-chat-bubble"
        title="Help / Support"
        onClick={() => setInfoMsg('Need help? Use your Employee ID (e.g. SR-0047, TN-0011, SR-0032) or click Sign up to create a new account.')}
      >
        💬
      </div>
    </div>
  );
}

export default Login;
