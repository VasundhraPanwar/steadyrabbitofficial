import React, { useState, useRef } from 'react';
import { useAuth } from '../context/AuthContext';

function ProfileModal({ isOpen, isFirstTime, onClose }) {
  const { user, token, updateUser } = useAuth();
  const empId = user?.employee_id || user?.employeeId;

  const [form, setForm] = useState({
    name: user?.name || '',
    extension_no: user?.extension_no || '',
    email: user?.email || '',
    location: user?.location || '',
    department: user?.department || '',
    designation: user?.designation || '',
    date_of_joining: user?.date_of_joining || '',
    dob: user?.dob || ''
  });
  const [photo, setPhoto] = useState(user?.photo || null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);

  if (!isOpen || !user) return null;

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please select a valid JPG or PNG image.');
      return;
    }

    const reader = new FileReader();
    reader.onload = async (ev) => {
      const base64 = ev.target?.result;
      setPhoto(base64);
      try {
        await fetch(`/api/employees/${empId}/photo`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ photo: base64 })
        });
        updateUser({ photo: base64 });
      } catch (err) {
        console.error(err);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');

    try {
      const res = await fetch(`/api/employees/${empId}/profile`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(form)
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to save profile details');
        setSaving(false);
        return;
      }

      updateUser({ ...data.employee, photo: photo || data.employee.photo, profile_completed: true });
      onClose();
    } catch (err) {
      setError('Server error saving details.');
    } finally {
      setSaving(false);
    }
  };

  const handleSkip = async () => {
    try {
      await fetch(`/api/employees/${empId}/profile`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({})
      });
      updateUser({ profile_completed: true });
    } catch (err) {
      console.error(err);
    }
    onClose();
  };

  return (
    <div className="reject-modal-backdrop">
      <div className="profile-edit-modal">
        <div className="profile-modal-header">
          <div>
            <h3>{isFirstTime ? `Welcome, ${user.name}! Complete Your Profile` : 'My Profile Details'}</h3>
            <p className="profile-modal-sub">Employee ID: <strong>#{empId}</strong></p>
          </div>
          {!isFirstTime && (
            <button type="button" className="modal-close-x" onClick={onClose}>✕</button>
          )}
        </div>

        <div className="profile-modal-photo-row">
          <div className="modal-photo-preview" onClick={() => fileInputRef.current?.click()}>
            {photo ? (
              <img src={photo} alt={user.name} className="large-photo-img" />
            ) : (
              <span>{user.name?.charAt(0).toUpperCase()}</span>
            )}
          </div>
          <div>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handlePhotoUpload}
              accept="image/*"
              style={{ display: 'none' }}
            />
            <button type="button" className="btn-upload-photo" onClick={() => fileInputRef.current?.click()}>
              📷 Upload / Change Photo
            </button>
            <div style={{ fontSize: '11px', color: '#7a869a', marginTop: '4px' }}>
              Optional: JPG or PNG profile picture
            </div>
          </div>
        </div>

        <form onSubmit={handleSave} className="profile-edit-form-grid">
          <div className="edit-field">
            <label>Full Name</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </div>

          <div className="edit-field">
            <label>Extension No</label>
            <input
              type="text"
              value={form.extension_no}
              onChange={(e) => setForm({ ...form, extension_no: e.target.value })}
              placeholder="e.g. 2447"
            />
          </div>

          <div className="edit-field">
            <label>Official Email</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="name@steadyrabbit.in"
            />
          </div>

          <div className="edit-field">
            <label>Location</label>
            <input
              type="text"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              placeholder="e.g. Delhi / Noida"
            />
          </div>

          <div className="edit-field">
            <label>Department</label>
            <input
              type="text"
              value={form.department}
              onChange={(e) => setForm({ ...form, department: e.target.value })}
              placeholder="e.g. Engineering & Product"
            />
          </div>

          <div className="edit-field">
            <label>Designation</label>
            <input
              type="text"
              value={form.designation}
              onChange={(e) => setForm({ ...form, designation: e.target.value })}
              placeholder="e.g. Software Engineer"
            />
          </div>

          <div className="edit-field">
            <label>Joining Date</label>
            <input
              type="text"
              value={form.date_of_joining}
              onChange={(e) => setForm({ ...form, date_of_joining: e.target.value })}
              placeholder="e.g. 2024-01-15"
            />
          </div>

          <div className="edit-field">
            <label>Date Of Birth</label>
            <input
              type="text"
              value={form.dob}
              onChange={(e) => setForm({ ...form, dob: e.target.value })}
              placeholder="e.g. 17 Nov"
            />
          </div>

          {error && <div className="login-error-msg" style={{ gridColumn: '1 / -1' }}>{error}</div>}

          <div className="profile-modal-actions">
            {isFirstTime ? (
              <button type="button" className="btn-cancel-reg" onClick={handleSkip}>
                Skip for now
              </button>
            ) : (
              <button type="button" className="btn-cancel-reg" onClick={onClose}>
                Cancel
              </button>
            )}
            <button type="submit" className="greythr-blue-btn" disabled={saving}>
              {saving ? 'Saving...' : 'Save Details'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ProfileModal;
