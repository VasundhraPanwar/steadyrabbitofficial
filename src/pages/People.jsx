import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';

function People() {
  const { token, user, updateUser } = useAuth();
  const [employees, setEmployees] = useState([]);
  const [viewMode, setViewMode] = useState('directory'); // 'directory' or 'orgchart'
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState('everyone'); // 'starred' or 'everyone'
  const [selectedEmp, setSelectedEmp] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({});
  const [savingEdit, setSavingEdit] = useState(false);
  const fileInputRef = useRef(null);

  // Org chart expand/collapse states
  const [showTier2, setShowTier2] = useState(true);
  const [showJayaTeam, setShowJayaTeam] = useState(true);
  const [showManaliTeam, setShowManaliTeam] = useState(false);
  const [showNavyaTeam, setShowNavyaTeam] = useState(false);

  const fetchEmployees = () => {
    fetch('/api/employees', { headers: { 'Authorization': `Bearer ${token}` } })
      .then(r => r.json())
      .then(d => {
        setEmployees(d || []);
        if (d && d.length > 0 && !selectedEmp) {
          const myEmp = d.find(e => e.employee_id === user?.employee_id);
          setSelectedEmp(myEmp || d[0]);
        }
      })
      .catch(console.error);
  };

  useEffect(() => {
    fetchEmployees();
  }, [token]);

  const filteredEmployees = employees.filter(e => {
    const matchesSearch = e.name.toLowerCase().includes(search.toLowerCase()) ||
                          e.employee_id.toLowerCase().includes(search.toLowerCase());
    if (activeTab === 'starred') {
      return matchesSearch && e.starred;
    }
    return matchesSearch;
  });

  const getInitials = (name) => {
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  };

  const getAvatarColor = (name) => {
    const colors = ['#2b3a4a', '#3f51b5', '#009688', '#673ab7', '#e91e63', '#d32f2f', '#455a64', '#0288d1'];
    let hash = 0;
    for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
    return colors[Math.abs(hash) % colors.length];
  };

  const handleToggleStar = async (empId, e) => {
    if (e) e.stopPropagation();
    try {
      const res = await fetch(`/api/employees/${empId}/star`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setEmployees(employees.map(emp => emp.employee_id === empId ? { ...emp, starred: data.starred } : emp));
        if (selectedEmp?.employee_id === empId) {
          setSelectedEmp({ ...selectedEmp, starred: data.starred });
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handlePhotoClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file || !selectedEmp) return;

    if (!file.type.startsWith('image/')) {
      alert('Please upload a valid image file (JPG, PNG).');
      return;
    }

    setUploading(true);
    const reader = new FileReader();
    reader.onload = async (event) => {
      const base64Photo = event.target?.result;
      try {
        const res = await fetch(`/api/employees/${selectedEmp.employee_id}/photo`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ photo: base64Photo })
        });
        const data = await res.json();
        if (data.success) {
          const updatedEmp = { ...selectedEmp, photo: base64Photo };
          setSelectedEmp(updatedEmp);
          setEmployees(employees.map(emp => emp.employee_id === selectedEmp.employee_id ? updatedEmp : emp));
          if (selectedEmp.employee_id === (user?.employee_id || user?.employeeId)) {
            updateUser({ photo: base64Photo });
          }
        } else {
          alert(data.error || 'Failed to update photo');
        }
      } catch (err) {
        alert('Server error uploading photo.');
      } finally {
        setUploading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const startEdit = () => {
    if (!selectedEmp) return;
    setEditForm({
      name: selectedEmp.name || '',
      extension_no: selectedEmp.extension_no || '',
      email: selectedEmp.email || '',
      location: selectedEmp.location || '',
      department: selectedEmp.department || '',
      designation: selectedEmp.designation || '',
      date_of_joining: selectedEmp.date_of_joining || '',
      dob: selectedEmp.dob || '',
      mobile: selectedEmp.mobile || '',
      gender: selectedEmp.gender || '',
      blood_group: selectedEmp.blood_group || '',
      emergency_contact_name: selectedEmp.emergency_contact_name || '',
      emergency_contact: selectedEmp.emergency_contact || '',
      father_name: selectedEmp.father_name || '',
      spouse_name: selectedEmp.spouse_name || '',
      address: selectedEmp.address || ''
    });
    setIsEditing(true);
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!selectedEmp) return;
    setSavingEdit(true);
    try {
      const res = await fetch(`/api/employees/${selectedEmp.employee_id}/profile`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(editForm)
      });
      const data = await res.json();
      if (res.ok && data.employee) {
        setSelectedEmp(data.employee);
        setEmployees(employees.map(emp => emp.employee_id === selectedEmp.employee_id ? data.employee : emp));
        if (selectedEmp.employee_id === (user?.employee_id || user?.employeeId)) {
          updateUser(data.employee);
        }
        setIsEditing(false);
      } else {
        alert(data.error || 'Failed to update profile');
      }
    } catch (err) {
      alert('Error updating profile details');
    } finally {
      setSavingEdit(false);
    }
  };

  // Org Chart Hierarchy Mapping (Exact match: Top 3 Execs -> Navya + Shiv -> Everyone else under Navya)
  const findEmp = (id) => employees.find(e => e.employee_id === id);

  const topExecIds = ['SR-0032', 'SR-0132', 'NM-0001']; // Sachin (CEO), Mudit (COO), Sonal (CTO)
  const deptHeadIds = ['TN-0011', 'SR-0030']; // Navya (HR Head), Shiv (Accounts Head)

  const assignedIds = new Set([...topExecIds, ...deptHeadIds]);

  const topExecs = topExecIds.map(findEmp).filter(Boolean);
  const navyaNode = findEmp('TN-0011');
  const shivNode = findEmp('SR-0030');
  const navyaDirects = employees.filter(e => !assignedIds.has(e.employee_id));

  const openEmpInDirectory = (emp) => {
    setSelectedEmp(emp);
    setViewMode('directory');
  };

  const renderOrgNode = (emp, themeClass, fallbackTitle) => {
    if (!emp) return null;
    return (
      <div
        key={emp.employee_id}
        className={`org-node-card ${themeClass}`}
        onClick={() => openEmpInDirectory(emp)}
        title={`Click to view ${emp.name}'s profile`}
      >
        <div className="org-node-avatar" style={{ backgroundColor: getAvatarColor(emp.name) }}>
          {emp.photo ? (
            <img src={emp.photo} alt={emp.name} className="thumb-img" />
          ) : (
            getInitials(emp.name)
          )}
        </div>
        <div className="org-node-info">
          <div className="org-node-name">{emp.name}</div>
          <div className="org-node-title">{emp.designation || fallbackTitle}</div>
          <div className="org-node-id">Emp ID - {emp.employee_id}</div>
        </div>
      </div>
    );
  };

  const isAdmin = Boolean(
    user?.isAdmin ||
    ['TN-0011', 'SR-0047', 'SR-0030'].includes(String(user?.employee_id || user?.employeeId || '').toUpperCase())
  );

  return (
    <div className="people-directory-screen">
      {/* Top Header Buttons */}
      <div className="people-top-controls">
        <h2 className="people-main-title">People</h2>

        <div className="directory-orgchart-toggle">
          <button
            className={`dir-btn ${viewMode === 'directory' || !isAdmin ? 'active-dir' : ''}`}
            onClick={() => setViewMode('directory')}
          >
            Directory
          </button>
          {isAdmin && (
            <button
              className={`dir-btn ${viewMode === 'orgchart' ? 'active-dir' : ''}`}
              onClick={() => setViewMode('orgchart')}
            >
              Org Chart
            </button>
          )}
        </div>
      </div>

      {(viewMode === 'directory' || !isAdmin) ? (
        /* Main Split Layout: Left vertical list + Right detail pane */
        <div className="people-split-workspace">
          {/* Left Column: Vertical employee list */}
          <div className="people-left-column">
            <div className="people-subtabs-row">
              <button 
                className={`subtab-btn ${activeTab === 'starred' ? 'active-subtab' : ''}`}
                onClick={() => setActiveTab('starred')}
              >
                Starred
              </button>
              <button 
                className={`subtab-btn ${activeTab === 'everyone' ? 'active-subtab' : ''}`}
                onClick={() => setActiveTab('everyone')}
              >
                Everyone
              </button>
            </div>

            <div className="people-vertical-search-box">
              <input 
                type="text"
                placeholder="Enter Emp. Name or ID"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="emp-search-input"
              />
              <span className="search-mag-icon">🔍</span>
              <span className="search-filter-icon">🏷️</span>
            </div>

            <div className="vertical-employee-list">
              {filteredEmployees.map(emp => {
                const isSelected = selectedEmp?.employee_id === emp.employee_id;
                return (
                  <div 
                    key={emp.employee_id}
                    className={`vertical-emp-item ${isSelected ? 'selected-emp-item' : ''}`}
                    onClick={() => { setSelectedEmp(emp); setIsEditing(false); }}
                  >
                    <div className="emp-thumb-circle" style={{ backgroundColor: getAvatarColor(emp.name) }}>
                      {emp.photo ? (
                        <img src={emp.photo} alt={emp.name} className="thumb-img" />
                      ) : (
                        getInitials(emp.name)
                      )}
                    </div>
                    <div className="emp-item-text">
                      <span className="emp-item-name">{emp.name}</span>
                      <span className="emp-item-id">(#{emp.employee_id})</span>
                    </div>
                    {emp.starred && <span className="starred-mini-icon">⭐</span>}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column: Selected Employee Detailed View */}
          {selectedEmp && (() => {
            const isOwnProfile = String(selectedEmp.employee_id || '').toUpperCase() === String(user?.employeeId || user?.employee_id || '').toUpperCase();
            return (
            <div className="people-right-column">
              <div className="profile-detail-card">
                <div className="profile-avatar-block">
                  <div 
                    className="profile-large-circle" 
                    style={{ backgroundColor: getAvatarColor(selectedEmp.name), cursor: isOwnProfile ? 'pointer' : 'default' }}
                    onClick={isOwnProfile ? handlePhotoClick : undefined}
                    title={isOwnProfile ? 'Click to Upload / Change Photo' : selectedEmp.name}
                  >
                    {selectedEmp.photo ? (
                      <img src={selectedEmp.photo} alt={selectedEmp.name} className="large-photo-img" />
                    ) : (
                      <span className="large-initials">{getInitials(selectedEmp.name)}</span>
                    )}
                    {isOwnProfile && (
                      <div className="photo-hover-overlay">
                        <span>📷 Change</span>
                      </div>
                    )}
                  </div>

                  {isOwnProfile && (
                    <>
                      <input 
                        type="file" 
                        ref={fileInputRef} 
                        onChange={handleFileChange} 
                        accept="image/*" 
                        style={{ display: 'none' }} 
                      />

                      <button className="btn-upload-photo" onClick={handlePhotoClick} disabled={uploading}>
                        {uploading ? 'Uploading...' : '📷 Upload / Change Photo'}
                      </button>
                    </>
                  )}
                  {!isEditing && (
                    <button className="btn-upload-photo" onClick={startEdit}>
                      ✏️ Edit Details
                    </button>
                  )}
                </div>

                {!isEditing ? (
                  <>
                    <div className="profile-identity-header">
                      <div className="profile-name-row">
                        <h1 className="profile-full-name">{selectedEmp.name}</h1>
                        <button 
                          className="star-toggle-btn" 
                          onClick={() => handleToggleStar(selectedEmp.employee_id)}
                          title={selectedEmp.starred ? 'Unstar' : 'Star employee'}
                        >
                          {selectedEmp.starred ? '⭐' : '☆'}
                        </button>
                      </div>
                      <div className="profile-id-code">#{selectedEmp.employee_id}</div>
                    </div>

                    <div className="profile-section-divider">
                      <span className="section-title-line">CONTACT DETAILS</span>
                      <div className="section-kv-grid">
                        <div className="kv-item">
                          <span className="kv-label">Mobile Number</span>
                          <span className="kv-val">{selectedEmp.mobile || selectedEmp.extension_no || '--'}</span>
                        </div>
                        <div className="kv-item">
                          <span className="kv-label">Email</span>
                          <span className="kv-val text-link">{selectedEmp.email}</span>
                        </div>
                      </div>
                    </div>

                    <div className="profile-section-divider">
                      <span className="section-title-line">CATEGORY</span>
                      <div className="section-kv-grid">
                        <div className="kv-item">
                          <span className="kv-label">Location</span>
                          <span className="kv-val">{selectedEmp.location || 'Ghaziabad'}</span>
                        </div>
                        <div className="kv-item">
                          <span className="kv-label">Department</span>
                          <span className="kv-val">{selectedEmp.department}</span>
                        </div>
                        <div className="kv-item">
                          <span className="kv-label">Designation</span>
                          <span className="kv-val">{selectedEmp.designation}</span>
                        </div>
                      </div>
                    </div>

                    <div className="profile-section-divider">
                      <span className="section-title-line">PERSONAL &amp; OTHER INFORMATION</span>
                      <div className="section-kv-grid">
                        <div className="kv-item">
                          <span className="kv-label">Joining Date</span>
                          <span className="kv-val">{selectedEmp.date_of_joining || '02 Jan, 2024'}</span>
                        </div>
                        <div className="kv-item">
                          <span className="kv-label">Date Of Birth</span>
                          <span className="kv-val">{selectedEmp.dob || '24 Jun'}</span>
                        </div>
                        <div className="kv-item">
                          <span className="kv-label">Gender</span>
                          <span className="kv-val">{selectedEmp.gender || '--'}</span>
                        </div>
                        <div className="kv-item">
                          <span className="kv-label">Blood Group</span>
                          <span className="kv-val">{selectedEmp.blood_group || '--'}</span>
                        </div>
                        <div className="kv-item">
                          <span className="kv-label">Emergency Contact</span>
                          <span className="kv-val">
                            {selectedEmp.emergency_contact_name
                              ? `${selectedEmp.emergency_contact_name} (${selectedEmp.emergency_contact || ''})`
                              : (selectedEmp.emergency_contact || '--')}
                          </span>
                        </div>
                        <div className="kv-item">
                          <span className="kv-label">Father&apos;s Name</span>
                          <span className="kv-val">{selectedEmp.father_name || '--'}</span>
                        </div>
                        <div className="kv-item">
                          <span className="kv-label">Spouse Name</span>
                          <span className="kv-val">{selectedEmp.spouse_name || '--'}</span>
                        </div>
                        <div className="kv-item" style={{ gridColumn: '1 / -1' }}>
                          <span className="kv-label">Address</span>
                          <span className="kv-val">{selectedEmp.address || '--'}</span>
                        </div>
                      </div>
                    </div>
                  </>
                ) : (
                  <form onSubmit={handleSaveProfile} className="inline-profile-edit-form">
                    <div className="profile-identity-header">
                      <h2 style={{ fontSize: '18px', color: '#172b4d' }}>Edit Profile — #{selectedEmp.employee_id}</h2>
                    </div>

                    <div className="profile-edit-form-grid">
                      <div className="edit-field">
                        <label>Full Name</label>
                        <input type="text" value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} required />
                      </div>
                      <div className="edit-field">
                        <label>Mobile Number</label>
                        <input
                          type="text"
                          value={editForm.mobile || editForm.extension_no}
                          onChange={(e) => setEditForm({ ...editForm, mobile: e.target.value, extension_no: e.target.value })}
                        />
                      </div>
                      <div className="edit-field">
                        <label>Email</label>
                        <input type="email" value={editForm.email} onChange={(e) => setEditForm({ ...editForm, email: e.target.value })} />
                      </div>
                      <div className="edit-field">
                        <label>Location</label>
                        <input type="text" value={editForm.location} onChange={(e) => setEditForm({ ...editForm, location: e.target.value })} />
                      </div>
                      <div className="edit-field">
                        <label>Department</label>
                        <input type="text" value={editForm.department} onChange={(e) => setEditForm({ ...editForm, department: e.target.value })} />
                      </div>
                      <div className="edit-field">
                        <label>Designation</label>
                        <input type="text" value={editForm.designation} onChange={(e) => setEditForm({ ...editForm, designation: e.target.value })} />
                      </div>
                      <div className="edit-field">
                        <label>Joining Date</label>
                        <input type="text" value={editForm.date_of_joining} onChange={(e) => setEditForm({ ...editForm, date_of_joining: e.target.value })} />
                      </div>
                      <div className="edit-field">
                        <label>Date Of Birth</label>
                        <input type="text" value={editForm.dob} onChange={(e) => setEditForm({ ...editForm, dob: e.target.value })} />
                      </div>
                      <div className="edit-field">
                        <label>Gender</label>
                        <select value={editForm.gender} onChange={(e) => setEditForm({ ...editForm, gender: e.target.value })} style={{ padding: '8px', borderRadius: '6px', border: '1px solid #dfe1e6' }}>
                          <option value="">-- Select --</option>
                          <option value="Female">Female</option>
                          <option value="Male">Male</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>
                      <div className="edit-field">
                        <label>Blood Group</label>
                        <input type="text" value={editForm.blood_group} onChange={(e) => setEditForm({ ...editForm, blood_group: e.target.value })} />
                      </div>
                      <div className="edit-field">
                        <label>Emergency Contact Name</label>
                        <input type="text" value={editForm.emergency_contact_name} onChange={(e) => setEditForm({ ...editForm, emergency_contact_name: e.target.value })} />
                      </div>
                      <div className="edit-field">
                        <label>Emergency Contact Number</label>
                        <input type="text" value={editForm.emergency_contact} onChange={(e) => setEditForm({ ...editForm, emergency_contact: e.target.value })} />
                      </div>
                      <div className="edit-field">
                        <label>Father&apos;s Name</label>
                        <input type="text" value={editForm.father_name} onChange={(e) => setEditForm({ ...editForm, father_name: e.target.value })} />
                      </div>
                      <div className="edit-field">
                        <label>Spouse Name</label>
                        <input type="text" value={editForm.spouse_name} onChange={(e) => setEditForm({ ...editForm, spouse_name: e.target.value })} />
                      </div>
                      <div className="edit-field" style={{ gridColumn: '1 / -1' }}>
                        <label>Residential Address</label>
                        <input type="text" value={editForm.address} onChange={(e) => setEditForm({ ...editForm, address: e.target.value })} />
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
                      <button type="submit" className="greythr-blue-btn" disabled={savingEdit}>
                        {savingEdit ? 'Saving...' : 'Save Changes'}
                      </button>
                      <button type="button" className="btn-cancel-reg" onClick={() => setIsEditing(false)}>
                        Cancel
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
            );
          })()}
        </div>
      ) : (
        /* ORG CHART VIEW */
        <div className="orgchart-canvas">
          <div className="orgchart-hint">
            Click any employee card to view/edit their profile, or click a count badge (e.g. <strong>{navyaDirects.length}</strong> under Navya Rastogi) to expand/collapse teams.
          </div>

          <div className="org-tree-container">
            {/* Level 1: Executive Leadership */}
            <div className="org-level org-level-1">
              <div className="org-nodes-row">
                {topExecs.map(emp => renderOrgNode(emp, 'node-blue', 'Executive'))}
              </div>
              <div className="org-connector-down">
                <div className="v-line"></div>
                <button
                  type="button"
                  className="org-toggle-badge"
                  onClick={() => setShowTier2(!showTier2)}
                  title={showTier2 ? 'Collapse' : 'Expand'}
                >
                  {showTier2 ? '−' : '3'}
                </button>
              </div>
            </div>

            {/* Level 2: Navya Rastogi & Shiv Kumar */}
            {showTier2 && (
              <div className="org-level org-level-2">
                <div className="org-branch-horizontal-bar tier2-bar-two"></div>
                <div className="org-nodes-row tier2-row" style={{ gap: '32px' }}>
                  {/* Branch A: Navya Rastogi */}
                  <div className="org-branch-col">
                    <div className="v-line-short"></div>
                    {renderOrgNode(navyaNode, 'node-teal', 'HR Head')}
                    <div className="org-connector-down">
                      <div className="v-line"></div>
                      <button
                        type="button"
                        className={`org-toggle-badge ${showNavyaTeam ? 'active-badge' : ''}`}
                        onClick={() => setShowNavyaTeam(!showNavyaTeam)}
                        title="Expand / Collapse all employees under Navya Rastogi"
                      >
                        {showNavyaTeam ? '−' : navyaDirects.length}
                      </button>
                    </div>
                  </div>

                  {/* Branch B: Shiv Kumar */}
                  <div className="org-branch-col">
                    <div className="v-line-short"></div>
                    {renderOrgNode(shivNode, 'node-teal', 'Accounts Head')}
                  </div>
                </div>
              </div>
            )}

            {/* Level 3: Everyone else under Navya Rastogi */}
            {showTier2 && showNavyaTeam && (
              <div className="org-level org-level-navya">
                <div className="org-section-label">
                  Reporting to Navya Rastogi (#TN-0011 — {navyaDirects.length} Employees)
                </div>
                <div className="org-nodes-row wrap-row">
                  {navyaDirects.map(emp => renderOrgNode(emp, 'node-teal', emp.designation || 'Associate'))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default People;
