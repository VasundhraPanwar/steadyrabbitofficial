import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

function DocumentCenter() {
  const { token, user } = useAuth();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [docs, setDocs] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const [form, setForm] = useState({
    title: '',
    category: 'Documents',
    targetEmployeeId: 'ALL',
    fileName: '',
    fileType: '',
    fileSize: 0,
    fileData: ''
  });

  const fetchDocs = () => {
    fetch('/api/documents', { headers: { 'Authorization': `Bearer ${token}` } })
      .then(r => r.json())
      .then(d => {
        setDocs(d.documents || []);
        setIsAdmin(!!d.isAdmin || ['TN-0011', 'SR-0047', 'SR-0030'].includes(String(user?.employee_id || user?.employeeId || '').toUpperCase()));
      })
      .catch(console.error);
  };

  useEffect(() => {
    fetchDocs();
    fetch('/api/employees', { headers: { 'Authorization': `Bearer ${token}` } })
      .then(r => r.json())
      .then(d => setEmployees(d || []))
      .catch(console.error);
  }, [token]);

  const handleFilePick = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (ev) => {
      setForm(prev => ({
        ...prev,
        title: prev.title || file.name.replace(/\.[^/.]+$/, ''),
        fileName: file.name,
        fileType: file.type,
        fileSize: file.size,
        fileData: ev.target?.result
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });

    if (!form.title.trim() || !form.fileData) {
      setMessage({ type: 'error', text: 'Please provide a document title and choose a file.' });
      return;
    }

    setUploading(true);
    try {
      const res = await fetch('/api/documents', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(form)
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage({ type: 'error', text: data.error || 'Failed to upload document' });
        return;
      }

      setMessage({ type: 'success', text: `Document "${data.doc.title}" uploaded successfully!` });
      setForm({
        title: '',
        category: 'Documents',
        targetEmployeeId: 'ALL',
        fileName: '',
        fileType: '',
        fileSize: 0,
        fileData: ''
      });
      if (fileInputRef.current) fileInputRef.current.value = '';
      setShowUploadModal(false);
      fetchDocs();
    } catch (err) {
      setMessage({ type: 'error', text: 'Server error uploading document.' });
    } finally {
      setUploading(false);
    }
  };

  const handleDownload = (doc) => {
    const a = document.createElement('a');
    a.href = doc.file_data;
    a.download = doc.file_name || `${doc.title}`;
    a.click();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this document?')) return;
    const res = await fetch(`/api/documents/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (res.ok) fetchDocs();
  };

  const countByCat = (cat) => docs.filter(d => d.category === cat).length;

  const categories = [
    { title: 'Documents', icon: '📄', desc: `${countByCat('Documents')} File(s)` },
    { title: 'Payslips', icon: '💳', desc: 'Go to Salary Tab', isSalaryLink: true },
    { title: 'Form 16', icon: '📑', desc: `${countByCat('Form 16')} File(s)` },
    { title: 'Company Policies', icon: '📋', desc: `${countByCat('Company Policies')} File(s)` },
    { title: 'Forms', icon: '📝', desc: `${countByCat('Forms')} File(s)` },
  ];

  const filteredDocs = selectedCategory === 'All'
    ? docs
    : docs.filter(d => d.category === selectedCategory);

  const formatBytes = (bytes) => {
    if (!bytes) return '--';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div className="document-center-page">
      {/* Top Banner matching Image 5 */}
      <div className="doc-top-hero-banner">
        <div className="hero-text-content">
          <h2 className="hero-title">We've got it sorted for you!</h2>
          <p className="hero-subtext">All Documents are now in one place..</p>
          <p className="hero-subtext">
            {isAdmin
              ? 'As Admin (Navya), you can upload documents for all employees or specific team members.'
              : 'Upload your personal documents or view company policies shared by HR Admin.'}
          </p>
          <div style={{ marginTop: '14px' }}>
            <button className="greythr-blue-btn" onClick={() => setShowUploadModal(true)}>
              📤 Upload Document
            </button>
          </div>
        </div>
        <div className="hero-illustration">
          <div className="illus-avatar">👨‍💼</div>
          <div className="illus-easel">📊</div>
        </div>
      </div>

      {message.text && (
        <div className={`status-alert-box ${message.type}`} style={{ marginBottom: '16px', maxWidth: '100%' }}>
          {message.text}
        </div>
      )}

      {/* Documents Category Cards */}
      <div className="doc-category-section">
        <div className="doc-section-title-row">
          <h3 className="section-label-title" style={{ marginBottom: 0 }}>Documents</h3>
          {selectedCategory !== 'All' && (
            <button className="link-view-all" onClick={() => setSelectedCategory('All')}>
              Show All Categories
            </button>
          )}
        </div>
        <div className="doc-cards-row" style={{ marginTop: '12px' }}>
          {categories.map((cat, idx) => (
            <div
              key={idx}
              className={`doc-feature-card ${selectedCategory === cat.title ? 'active-doc-cat' : ''}`}
              onClick={() => cat.isSalaryLink ? navigate('/salary') : setSelectedCategory(cat.title)}
              style={{ cursor: 'pointer' }}
            >
              <div className="doc-card-top">
                <span className="doc-category-icon">{cat.icon}</span>
                <span className="doc-card-name">{cat.title}</span>
              </div>
              <div className="doc-card-meta">{cat.desc}</div>
              <div className="doc-card-action">
                <button
                  className="link-view-all"
                  onClick={(e) => {
                    e.stopPropagation();
                    cat.isSalaryLink ? navigate('/salary') : setSelectedCategory(cat.title);
                  }}
                >
                  {cat.isSalaryLink ? 'Open Salary' : 'View All'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Request / Letters Card */}
      <div className="doc-category-section">
        <h3 className="section-label-title">Request</h3>
        <div className="doc-cards-row">
          <div
            className={`doc-feature-card request-card ${selectedCategory === 'Letters' ? 'active-doc-cat' : ''}`}
            onClick={() => setSelectedCategory('Letters')}
            style={{ cursor: 'pointer' }}
          >
            <div className="doc-card-top">
              <span className="doc-category-icon">✉️</span>
              <span className="doc-card-name">Letters</span>
            </div>
            <div className="request-stats-line">
              <span>Uploaded: <strong>{countByCat('Letters')}</strong></span>
              <span className="divider-bar">|</span>
              <span>Closed: <strong>0</strong></span>
            </div>
            <div className="doc-card-action">
              <button className="link-view-all">View All</button>
            </div>
          </div>
        </div>
      </div>

      {/* Uploaded Documents List */}
      <div className="doc-category-section">
        <div className="doc-section-title-row">
          <h3 className="section-label-title" style={{ marginBottom: 0 }}>
            {selectedCategory === 'All' ? 'All Uploaded Documents' : `${selectedCategory}`} ({filteredDocs.length})
          </h3>
          <button className="btn-upload-photo" onClick={() => setShowUploadModal(true)}>
            + Upload New
          </button>
        </div>

        <div style={{ marginTop: '12px' }}>
          {filteredDocs.length === 0 ? (
            <div className="empty-leave-box">
              <span className="empty-icon">📂</span>
              <p>No documents uploaded in this section yet. Click "Upload Document" to add one.</p>
            </div>
          ) : (
            <table className="leave-data-table">
              <thead>
                <tr>
                  <th>Document Title</th>
                  <th>Category</th>
                  <th>File Name &amp; Size</th>
                  <th>Uploaded By</th>
                  <th>Shared With</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredDocs.map(doc => (
                  <tr key={doc.id}>
                    <td><strong>{doc.title}</strong></td>
                    <td><span className="type-badge-pill">{doc.category}</span></td>
                    <td>
                      {doc.file_name}
                      <div style={{ fontSize: '11px', color: '#7a869a' }}>{formatBytes(doc.file_size)}</div>
                    </td>
                    <td>{doc.uploaded_by_name}</td>
                    <td>{doc.target_employee_name}</td>
                    <td>{new Date(doc.uploaded_on).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</td>
                    <td>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button className="btn-mini-approve" onClick={() => handleDownload(doc)}>
                          ⬇ Download
                        </button>
                        {(isAdmin || doc.uploaded_by_id === (user?.employee_id || user?.employeeId)) && (
                          <button className="btn-mini-reject" onClick={() => handleDelete(doc.id)}>
                            🗑 Delete
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Upload Document Modal */}
      {showUploadModal && (
        <div className="reject-modal-backdrop">
          <div className="profile-edit-modal">
            <div className="profile-modal-header">
              <div>
                <h3>📤 Upload Document</h3>
                <p className="profile-modal-sub">
                  {isAdmin ? 'Admin Mode: Upload for yourself, a specific employee, or All Employees' : 'Upload to your SteadyRabbit Document Center'}
                </p>
              </div>
              <button type="button" className="modal-close-x" onClick={() => setShowUploadModal(false)}>✕</button>
            </div>

            <form onSubmit={handleUpload} className="reg-form-grid">
              <div className="reg-form-row">
                <label>Document Title <span className="req">*</span></label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. Leave Policy 2026, Aadhaar Card, Offer Letter"
                  className="reg-input"
                  required
                />
              </div>

              <div className="reg-form-row">
                <label>Category <span className="req">*</span></label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="reg-select"
                >
                  <option value="Documents">Documents</option>
                  <option value="Form 16">Form 16</option>
                  <option value="Forms">Forms</option>
                  <option value="Letters">Letters</option>
                  {isAdmin && <option value="Company Policies">Company Policies</option>}
                </select>
              </div>

              {isAdmin && (
                <div className="reg-form-row">
                  <label>Share With (Admin Option)</label>
                  <select
                    value={form.targetEmployeeId}
                    onChange={(e) => setForm({ ...form, targetEmployeeId: e.target.value })}
                    className="reg-select"
                  >
                    <option value="ALL">All Employees (Company-Wide)</option>
                    {employees.map(emp => (
                      <option key={emp.employee_id} value={emp.employee_id}>
                        {emp.name} (#{emp.employee_id})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="reg-form-row">
                <label>Choose File <span className="req">*</span></label>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFilePick}
                  accept=".pdf,.png,.jpg,.jpeg,.doc,.docx,.xls,.xlsx,.txt"
                  className="reg-input"
                  required
                />
                {form.fileName && (
                  <div style={{ fontSize: '11.5px', color: '#2e7d32', marginTop: '4px' }}>
                    Selected: <strong>{form.fileName}</strong> ({formatBytes(form.fileSize)})
                  </div>
                )}
              </div>

              <div className="profile-modal-actions" style={{ marginTop: '12px' }}>
                <button type="button" className="btn-cancel-reg" onClick={() => setShowUploadModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="greythr-blue-btn" disabled={uploading}>
                  {uploading ? 'Uploading...' : 'Upload Document'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default DocumentCenter;
