import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';

function CandidateOnboardingModal({ isOpen, initialStep = 1, onClose }) {
  const { user, token, updateUser } = useAuth();
  const [step, setStep] = useState(initialStep); // 1: Basic, 2: Position, 3: Background Verification
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const initKeyRef = useRef('');

  const [basic, setBasic] = useState({
    series: 'SR-',
    employeeNo: '',
    name: '',
    dob: '',
    aadhaarNumber: '',
    gender: 'Female',
    status: 'Probation',
    dateOfJoining: '',
    referredBy: '',
    probationPeriod: '90',
    email: '',
    mobileNumber: '',
    emergencyContactName: '',
    emergencyContactNumber: '',
    fatherName: '',
    spouseName: ''
  });

  const [position, setPosition] = useState({
    company: '',
    location: '',
    attendanceScheme: '',
    designation: '',
    department: ''
  });

  const [bgv, setBgv] = useState({
    // Personal details
    aadhaarFront: null,
    aadhaarBack: null,
    panFront: null,
    panBack: null,
    passportPhoto: null,
    residentialAddress: '',
    currentAddress: '',
    state: '',
    pinCode: '',
    tenthMarksheet: null,
    twelfthMarksheet: null,
    graduationMarksheet: null,
    postGraduationMarksheet: null,
    scannedSignature: null,

    // Employment details
    prevCompanyName: '',
    prevEmployeeId: '',
    prevCompanyAddress: '',
    employerPhone: '',
    remuneration: '',
    prevCityStatePostal: '',
    jobTitle: '',
    reasonForLeaving: '',
    supervisorName: '',
    supervisorTitle: '',
    supervisorPhone: '',
    supervisorEmail: '',
    hrName: '',
    hrPhone: '',
    hrEmail: '',
    descriptionOfDuties: '',
    salarySlip1: null,
    salarySlip2: null,
    salarySlip3: null
  });

  useEffect(() => {
    if (!isOpen) {
      initKeyRef.current = '';
      return;
    }
    if (!user) return;
    const key = `${user.employee_id || user.employeeId}-${initialStep}`;
    if (initKeyRef.current === key) return;
    initKeyRef.current = key;

    setStep(initialStep);
    setError('');
    setBasic({
      series: user.onboarding_details?.basic?.series || 'SR-',
      employeeNo: user.employee_id || user.employeeId || '',
      name: user.name || '',
      dob: user.dob || '',
      aadhaarNumber: user.onboarding_details?.basic?.aadhaarNumber || '',
      gender: user.gender || user.onboarding_details?.basic?.gender || 'Female',
      status: user.employment_status || 'Probation',
      dateOfJoining: user.date_of_joining || '',
      referredBy: user.onboarding_details?.basic?.referredBy || '',
      probationPeriod: user.onboarding_details?.basic?.probationPeriod || '90',
      email: user.email || '',
      mobileNumber: user.mobile || '',
      emergencyContactName: user.emergency_contact_name || '',
      emergencyContactNumber: user.emergency_contact || '',
      fatherName: user.father_name || '',
      spouseName: user.spouse_name || ''
    });
    setPosition({
      company: user.company || '',
      location: user.location || '',
      attendanceScheme: user.attendance_scheme || '',
      designation: user.designation || '',
      department: user.department || ''
    });
    if (user.bgv_data) {
      setBgv(prev => ({ ...prev, ...user.bgv_data }));
    }
  }, [user, isOpen, initialStep]);

  if (!isOpen || !user) return null;

  const handleFileChange = (fieldKey, file) => {
    if (!file) return;
    if (file.size > 25 * 1024 * 1024) {
      setError(`File "${file.name}" is ${(file.size / (1024 * 1024)).toFixed(1)} MB. Max 25 MB per document.`);
      return;
    }
    setError('');
    const reader = new FileReader();
    reader.onload = (ev) => {
      setBgv(prev => ({
        ...prev,
        [fieldKey]: {
          fileName: file.name,
          fileType: file.type,
          fileSize: file.size,
          fileData: ev.target?.result
        }
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleStep1Next = () => {
    setError('');
    if (!basic.name.trim()) {
      setError('Full Name is required.');
      return;
    }
    setStep(2);
  };

  const handleStep2Submit = async () => {
    setError('');
    if (!position.company || !position.location || !position.attendanceScheme) {
      setError('Company, Location, and Attendance Scheme are mandatory.');
      return;
    }
    setSaving(true);
    try {
      const res = await fetch('/api/onboarding/save', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...basic,
          ...position,
          completeOnboarding: !user.send_bgv
        })
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to save onboarding details.');
        return;
      }
      updateUser(data.employee);
      if (data.employee?.send_bgv || user.send_bgv) {
        setStep(3);
      } else {
        onClose();
      }
    } catch (err) {
      setError('Server error saving onboarding details.');
    } finally {
      setSaving(false);
    }
  };

  const handleBgvAction = async (action) => {
    setError('');
    if (action === 'submit') {
      if (!bgv.aadhaarFront || !bgv.aadhaarBack || !bgv.panFront || !bgv.panBack || !bgv.passportPhoto || !bgv.residentialAddress.trim() || !bgv.state.trim() || !bgv.pinCode.trim() || !bgv.scannedSignature) {
        setError('Please upload Aadhaar (front & back), PAN (front & back), Passport photo, Residential/Current Address, State & Pin Code, and Scanned Signature.');
        return;
      }
    }

    setSaving(true);
    try {
      // Upload each document individually so combined size never hits proxy/tunnel body limits
      const lightBgv = {};
      for (const [k, v] of Object.entries(bgv)) {
        if (v && typeof v === 'object' && v.fileData) {
          const fRes = await fetch('/api/onboarding/bgv/file', {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
            body: JSON.stringify({ fieldKey: k, fileObj: v })
          });
          if (!fRes.ok) {
            setError(
              fRes.status === 413
                ? `Document "${v.fileName || k}" is too large for upload. Please keep each file under 25 MB.`
                : `Failed uploading "${v.fileName || k}" (HTTP ${fRes.status}).`
            );
            return;
          }
          lightBgv[k] = { fileName: v.fileName, fileType: v.fileType, fileSize: v.fileSize, uploaded: true };
        } else {
          lightBgv[k] = v;
        }
      }

      const res = await fetch('/api/onboarding/bgv', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, bgvData: lightBgv })
      });
      const text = await res.text();
      let data = {};
      try {
        data = JSON.parse(text);
      } catch {
        data = {};
      }
      if (!res.ok) {
        if (res.status === 413) {
          setError('Uploaded files are too large. Please upload smaller files (max 25 MB per file).');
        } else {
          setError(data.error || `Failed to save Background Verification (HTTP ${res.status}).`);
        }
        return;
      }
      updateUser(data.employee);
      window.dispatchEvent(new Event('approvals-updated'));
      onClose();
    } catch (err) {
      setError(`Upload failed: ${err?.message || 'File too large or network error.'}`);
    } finally {
      setSaving(false);
    }
  };

  const renderUploadField = (label, fieldKey, required = false) => {
    const val = bgv[fieldKey];
    return (
      <div className="edit-field">
        <label>{label} {required && <span className="req">*</span>}</label>
        <input
          type="file"
          accept="image/*,.pdf"
          onChange={(e) => handleFileChange(fieldKey, e.target.files?.[0])}
        />
        {val?.fileName && (
          <span style={{ fontSize: '11px', color: '#15803d', marginTop: '2px' }}>
            ✓ Uploaded: {val.fileName}
          </span>
        )}
      </div>
    );
  };

  return (
    <div className="reject-modal-backdrop" style={{ zIndex: 2000 }}>
      <div className="profile-edit-modal" style={{ width: '94vw', maxWidth: '900px', maxHeight: '92vh', overflowY: 'auto', overflowX: 'hidden', boxSizing: 'border-box' }}>
        <div className="profile-modal-header">
          <div>
            <h3>
              {step === 1 && 'Step 1: Basic Information'}
              {step === 2 && 'Step 2: Employee Position'}
              {step === 3 && 'Step 3: Submit Docs'}
            </h3>
            <p className="profile-modal-sub">
              Employee Code: <strong>#{basic.employeeNo}</strong>
              {user.send_bgv && step !== 3 ? ' · Document submission requested by HR' : ''}
            </p>
          </div>
          {!user.onboarding_pending && !(user.send_bgv && user.bgv_status !== 'Submitted') && (
            <button type="button" className="modal-close-x" onClick={onClose}>✕</button>
          )}
        </div>

        {/* Stepper */}
        <div className="wizard-stepper-bar" style={{ marginBottom: '16px' }}>
          <div
            className={`stepper-node ${step === 1 ? 'current' : step > 1 ? 'completed' : ''}`}
            style={{ cursor: step > 1 ? 'pointer' : 'default' }}
            onClick={() => { if (step > 1) setStep(1); }}
          >
            <span className="step-dot">{step > 1 ? '✓' : '1'}</span>
            <span className="step-label">BASIC INFORMATION</span>
          </div>
          <div
            className={`stepper-node ${step === 2 ? 'current' : step > 2 ? 'completed' : ''}`}
            style={{ cursor: step > 2 ? 'pointer' : 'default' }}
            onClick={() => { if (step > 2) setStep(2); }}
          >
            <span className="step-dot">{step > 2 ? '✓' : '2'}</span>
            <span className="step-label">EMPLOYEE POSITION</span>
          </div>
          {user.send_bgv && (
            <div className={`stepper-node ${step === 3 ? 'current' : ''}`}>
              <span className="step-dot">3</span>
              <span className="step-label">SUBMIT DOCS</span>
            </div>
          )}
        </div>

        {error && <div className="login-error-msg" style={{ marginBottom: '14px' }}>{error}</div>}

        {/* STEP 1: BASIC INFORMATION (No Reporting Manager, No Confirmation Date) */}
        {step === 1 && (
          <div>
            <div className="profile-edit-form-grid">
              <div className="edit-field">
                <label>Employee Number Series</label>
                <input type="text" value={basic.series} disabled />
              </div>
              <div className="edit-field">
                <label>Employee No</label>
                <input type="text" value={basic.employeeNo} disabled />
              </div>
              <div className="edit-field">
                <label>Name <span className="req">*</span></label>
                <input type="text" value={basic.name} onChange={e => setBasic({ ...basic, name: e.target.value })} required />
              </div>
              <div className="edit-field">
                <label>Date Of Birth</label>
                <input type="date" value={basic.dob} onChange={e => setBasic({ ...basic, dob: e.target.value })} />
              </div>
              <div className="edit-field">
                <label>Aadhaar Number</label>
                <input type="text" placeholder="12-digit Aadhaar" value={basic.aadhaarNumber} onChange={e => setBasic({ ...basic, aadhaarNumber: e.target.value })} />
              </div>
              <div className="edit-field">
                <label>Gender</label>
                <div style={{ display: 'flex', gap: '14px', paddingTop: '6px' }}>
                  {['Male', 'Female', 'Others'].map(g => (
                    <label key={g} style={{ display: 'flex', alignItems: 'center', gap: '4px', fontWeight: 400 }}>
                      <input type="radio" name="cand_gender" checked={basic.gender === g} onChange={() => setBasic({ ...basic, gender: g })} /> {g}
                    </label>
                  ))}
                </div>
              </div>
              <div className="edit-field">
                <label>Status</label>
                <select value={basic.status} onChange={e => setBasic({ ...basic, status: e.target.value })}>
                  <option value="Probation">Probation</option>
                  <option value="Confirmed">Confirmed</option>
                  <option value="Contract">Contract</option>
                  <option value="Intern">Intern</option>
                </select>
              </div>
              <div className="edit-field">
                <label>Date Of Joining</label>
                <input type="date" value={basic.dateOfJoining} onChange={e => setBasic({ ...basic, dateOfJoining: e.target.value })} />
              </div>
              <div className="edit-field">
                <label>Referred By</label>
                <input type="text" placeholder="Optional referrer name" value={basic.referredBy} onChange={e => setBasic({ ...basic, referredBy: e.target.value })} />
              </div>
              <div className="edit-field">
                <label>Probation Period (Days)</label>
                <input type="number" value={basic.probationPeriod} onChange={e => setBasic({ ...basic, probationPeriod: e.target.value })} />
              </div>
              <div className="edit-field">
                <label>Email</label>
                <input type="email" value={basic.email} onChange={e => setBasic({ ...basic, email: e.target.value })} />
              </div>
              <div className="edit-field">
                <label>Mobile Number</label>
                <input type="text" value={basic.mobileNumber} onChange={e => setBasic({ ...basic, mobileNumber: e.target.value })} />
              </div>
              <div className="edit-field">
                <label>Emergency Contact Name</label>
                <input type="text" value={basic.emergencyContactName} onChange={e => setBasic({ ...basic, emergencyContactName: e.target.value })} />
              </div>
              <div className="edit-field">
                <label>Emergency Contact Number</label>
                <input type="text" value={basic.emergencyContactNumber} onChange={e => setBasic({ ...basic, emergencyContactNumber: e.target.value })} />
              </div>
              <div className="edit-field">
                <label>Father&apos;s Name</label>
                <input type="text" value={basic.fatherName} onChange={e => setBasic({ ...basic, fatherName: e.target.value })} />
              </div>
              <div className="edit-field">
                <label>Spouse Name</label>
                <input type="text" value={basic.spouseName} onChange={e => setBasic({ ...basic, spouseName: e.target.value })} />
              </div>
            </div>
            <div className="profile-modal-actions" style={{ marginTop: '18px' }}>
              <button type="button" className="greythr-blue-btn" onClick={handleStep1Next}>
                Next →
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: EMPLOYEE POSITION (NO Vendor/Client fields) */}
        {step === 2 && (
          <div>
            <p style={{ fontSize: '12.5px', color: '#64748b', marginBottom: '12px' }}>
              Company, Location, and Attendance Scheme are mandatory fields (*).
            </p>
            <div className="profile-edit-form-grid">
              <div className="edit-field">
                <label>Company <span className="req">*</span></label>
                <select value={position.company} onChange={e => setPosition({ ...position, company: e.target.value })} required>
                  <option value="">Select Company</option>
                  <option value="Steady Rabbit">Steady Rabbit</option>
                  <option value="Torno Solution">Torno Solution</option>
                  <option value="NowModernize">NowModernize</option>
                </select>
              </div>
              <div className="edit-field">
                <label>Location <span className="req">*</span></label>
                <select value={position.location} onChange={e => setPosition({ ...position, location: e.target.value })} required>
                  <option value="">Select Location</option>
                  <option value="Delhi">Delhi</option>
                  <option value="Noida">Noida</option>
                  <option value="Ghaziabad">Ghaziabad</option>
                  <option value="Gurgaon">Gurgaon</option>
                  <option value="Bangalore">Bangalore</option>
                  <option value="Hyderabad">Hyderabad</option>
                  <option value="Mumbai">Mumbai</option>
                  <option value="Remote">Remote</option>
                </select>
              </div>
              <div className="edit-field">
                <label>Attendance scheme <span className="req">*</span></label>
                <select value={position.attendanceScheme} onChange={e => setPosition({ ...position, attendanceScheme: e.target.value })} required>
                  <option value="">Select Attendance scheme</option>
                  <option value="10:00 AM to 07:00 PM (GEN1)">10:00 AM to 07:00 PM (GEN1)</option>
                  <option value="09:30 AM to 06:30 PM (Morning)">09:30 AM to 06:30 PM (Morning)</option>
                  <option value="11:00 AM to 08:00 PM (Mid Shift)">11:00 AM to 08:00 PM (Mid Shift)</option>
                  <option value="Flexible / Remote Shift">Flexible / Remote Shift</option>
                </select>
              </div>
              <div className="edit-field">
                <label>Designation</label>
                <input type="text" placeholder="e.g. Software Engineer" value={position.designation} onChange={e => setPosition({ ...position, designation: e.target.value })} />
              </div>
              <div className="edit-field">
                <label>Department</label>
                <select value={position.department} onChange={e => setPosition({ ...position, department: e.target.value })}>
                  <option value="">Select Department</option>
                  <option value="Engineering & Product">Engineering &amp; Product</option>
                  <option value="Human Resources">Human Resources</option>
                  <option value="Finance & Accounts">Finance &amp; Accounts</option>
                  <option value="Operations">Operations</option>
                  <option value="Sales & Marketing">Sales &amp; Marketing</option>
                </select>
              </div>
            </div>
            <div className="profile-modal-actions" style={{ marginTop: '18px', justifyContent: 'space-between' }}>
              <button type="button" className="btn-cancel-reg" onClick={() => setStep(1)}>← Previous</button>
              <button type="button" className="greythr-blue-btn" disabled={saving} onClick={handleStep2Submit}>
                {saving ? 'Saving...' : user.send_bgv ? 'Next: Submit Docs →' : 'Complete Onboarding ✓'}
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: BACKGROUND VERIFICATION (BGV) */}
        {step === 3 && (
          <div>
            <h4 style={{ color: '#1e3a8a', borderBottom: '1px solid #e2e8f0', paddingBottom: '6px', marginBottom: '12px' }}>
              Personal Details &amp; Documents
            </h4>
            <div className="profile-edit-form-grid">
              {renderUploadField('1. Aadhaar Card (Front Photo)', 'aadhaarFront', true)}
              {renderUploadField('1b. Aadhaar Card (Back Photo)', 'aadhaarBack', true)}
              {renderUploadField('2. PAN Card (Front Photo)', 'panFront', true)}
              {renderUploadField('2b. PAN Card (Back Photo)', 'panBack', true)}
              {renderUploadField('3. Passport Size Photo', 'passportPhoto', true)}
              {renderUploadField('9. Scanned Signature', 'scannedSignature', true)}

              <div className="edit-field" style={{ gridColumn: '1 / -1' }}>
                <label>4. Residential Address <span className="req">*</span></label>
                <input type="text" placeholder="Permanent / Residential Address" value={bgv.residentialAddress} onChange={e => setBgv({ ...bgv, residentialAddress: e.target.value })} />
              </div>
              <div className="edit-field" style={{ gridColumn: '1 / -1' }}>
                <label>4b. Current Address</label>
                <input type="text" placeholder="Current Address (if different)" value={bgv.currentAddress} onChange={e => setBgv({ ...bgv, currentAddress: e.target.value })} />
              </div>
              <div className="edit-field">
                <label>5. State <span className="req">*</span></label>
                <input type="text" placeholder="e.g. Delhi / Uttar Pradesh" value={bgv.state} onChange={e => setBgv({ ...bgv, state: e.target.value })} />
              </div>
              <div className="edit-field">
                <label>5b. Pin Code <span className="req">*</span></label>
                <input type="text" placeholder="6-digit Pin Code" value={bgv.pinCode} onChange={e => setBgv({ ...bgv, pinCode: e.target.value })} />
              </div>

              {renderUploadField('6. 10th Mark Sheet', 'tenthMarksheet')}
              {renderUploadField('6b. 12th Mark Sheet', 'twelfthMarksheet')}
              {renderUploadField('7. Graduation Mark Sheet', 'graduationMarksheet')}
              {renderUploadField('8. Post-Graduation Mark Sheet (if pursued)', 'postGraduationMarksheet')}
            </div>

            <h4 style={{ color: '#1e3a8a', borderBottom: '1px solid #e2e8f0', paddingBottom: '6px', marginTop: '20px', marginBottom: '12px' }}>
              Employment Details (Previous Employment)
            </h4>
            <div className="profile-edit-form-grid">
              <div className="edit-field">
                <label>1. Previous Company Name</label>
                <input type="text" value={bgv.prevCompanyName} onChange={e => setBgv({ ...bgv, prevCompanyName: e.target.value })} />
              </div>
              <div className="edit-field">
                <label>2. Your Employee ID (Previous)</label>
                <input type="text" value={bgv.prevEmployeeId} onChange={e => setBgv({ ...bgv, prevEmployeeId: e.target.value })} />
              </div>
              <div className="edit-field" style={{ gridColumn: '1 / -1' }}>
                <label>3. Address of the Company</label>
                <input type="text" value={bgv.prevCompanyAddress} onChange={e => setBgv({ ...bgv, prevCompanyAddress: e.target.value })} />
              </div>
              <div className="edit-field">
                <label>4. Employer&apos;s Phone Number</label>
                <input type="text" value={bgv.employerPhone} onChange={e => setBgv({ ...bgv, employerPhone: e.target.value })} />
              </div>
              <div className="edit-field">
                <label>5. Remuneration</label>
                <input type="text" placeholder="e.g. ₹6,00,000 LPA" value={bgv.remuneration} onChange={e => setBgv({ ...bgv, remuneration: e.target.value })} />
              </div>
              <div className="edit-field">
                <label>6. City, State &amp; Postal Code</label>
                <input type="text" value={bgv.prevCityStatePostal} onChange={e => setBgv({ ...bgv, prevCityStatePostal: e.target.value })} />
              </div>
              <div className="edit-field">
                <label>7. Job Title</label>
                <input type="text" value={bgv.jobTitle} onChange={e => setBgv({ ...bgv, jobTitle: e.target.value })} />
              </div>
              <div className="edit-field" style={{ gridColumn: '1 / -1' }}>
                <label>8. Reason for Leaving</label>
                <input type="text" value={bgv.reasonForLeaving} onChange={e => setBgv({ ...bgv, reasonForLeaving: e.target.value })} />
              </div>

              <div className="edit-field">
                <label>9. Supervisor&apos;s Name</label>
                <input type="text" value={bgv.supervisorName} onChange={e => setBgv({ ...bgv, supervisorName: e.target.value })} />
              </div>
              <div className="edit-field">
                <label>9b. Supervisor&apos;s Title</label>
                <input type="text" value={bgv.supervisorTitle} onChange={e => setBgv({ ...bgv, supervisorTitle: e.target.value })} />
              </div>
              <div className="edit-field">
                <label>9c. Supervisor&apos;s Phone Number</label>
                <input type="text" value={bgv.supervisorPhone} onChange={e => setBgv({ ...bgv, supervisorPhone: e.target.value })} />
              </div>
              <div className="edit-field">
                <label>9d. Supervisor&apos;s Email ID</label>
                <input type="email" value={bgv.supervisorEmail} onChange={e => setBgv({ ...bgv, supervisorEmail: e.target.value })} />
              </div>

              <div className="edit-field">
                <label>10. HR Manager Name</label>
                <input type="text" value={bgv.hrName} onChange={e => setBgv({ ...bgv, hrName: e.target.value })} />
              </div>
              <div className="edit-field">
                <label>10b. HR Manager Phone Number</label>
                <input type="text" value={bgv.hrPhone} onChange={e => setBgv({ ...bgv, hrPhone: e.target.value })} />
              </div>
              <div className="edit-field">
                <label>10c. HR Manager Email ID</label>
                <input type="email" value={bgv.hrEmail} onChange={e => setBgv({ ...bgv, hrEmail: e.target.value })} />
              </div>

              <div className="edit-field" style={{ gridColumn: '1 / -1' }}>
                <label>11. Description of Duties</label>
                <textarea rows={2} value={bgv.descriptionOfDuties} onChange={e => setBgv({ ...bgv, descriptionOfDuties: e.target.value })} className="reg-textarea" />
              </div>

              {renderUploadField('12. Salary Slip (Month 1)', 'salarySlip1')}
              {renderUploadField('12b. Salary Slip (Month 2)', 'salarySlip2')}
              {renderUploadField('12c. Salary Slip (Month 3)', 'salarySlip3')}
            </div>

            <div className="profile-modal-actions" style={{ marginTop: '20px', justifyContent: 'space-between' }}>
              <button type="button" className="btn-cancel-reg" onClick={() => setStep(2)}>← Previous</button>
              <button type="button" className="greythr-blue-btn" disabled={saving} onClick={() => handleBgvAction('submit')}>
                {saving ? 'Submitting...' : 'Submit Docs ✓'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default CandidateOnboardingModal;
