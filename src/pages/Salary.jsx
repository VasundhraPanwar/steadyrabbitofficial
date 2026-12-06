import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';

function Salary() {
  const { token, user } = useAuth();
  const fileInputRef = useRef(null);

  const [myDocs, setMyDocs] = useState([]);
  const [allDocs, setAllDocs] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [activeTab, setActiveTab] = useState('my-docs'); // 'my-docs' or 'admin-upload'
  const [filterType, setFilterType] = useState('All');
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const [form, setForm] = useState({
    targetEmployeeId: '',
    docType: 'Payslip',
    monthYear: 'Nov 2026',
    paidDays: '22',
    grossPay: '',
    deduction: '',
    netPay: '',
    fileName: '',
    fileType: '',
    fileSize: 0,
    fileData: ''
  });

  const fetchSalaryDocs = () => {
    fetch('/api/salary/docs', { headers: { 'Authorization': `Bearer ${token}` } })
      .then(r => r.json())
      .then(d => {
        setMyDocs(d.myDocs || []);
        setAllDocs(d.allDocs || []);
        const adminFlag = !!d.isAdmin || user?.employee_id === 'TN-0011' || user?.employeeId === 'TN-0011';
        setIsAdmin(adminFlag);
      })
      .catch(console.error);
  };

  useEffect(() => {
    fetchSalaryDocs();
    fetch('/api/employees', { headers: { 'Authorization': `Bearer ${token}` } })
      .then(r => r.json())
      .then(d => {
        setEmployees(d || []);
        if (d?.length > 0 && !form.targetEmployeeId) {
          setForm(prev => ({ ...prev, targetEmployeeId: d[0].employee_id }));
        }
      })
      .catch(console.error);
  }, [token]);

  const handleFilePick = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (ev) => {
      setForm(prev => ({
        ...prev,
        fileName: file.name,
        fileType: file.type,
        fileSize: file.size,
        fileData: ev.target?.result
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleUploadSalaryDoc = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });

    if (!form.targetEmployeeId || !form.fileData) {
      setMessage({ type: 'error', text: 'Please select an employee and choose a salary document file.' });
      return;
    }

    setUploading(true);
    try {
      const res = await fetch('/api/salary/upload', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(form)
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage({ type: 'error', text: data.error || 'Failed to upload salary document.' });
        return;
      }

      setMessage({ type: 'success', text: `${form.docType} for ${data.doc.target_employee_name} (${form.monthYear}) uploaded successfully!` });
      setForm(prev => ({
        ...prev,
        grossPay: '',
        deduction: '',
        netPay: '',
        fileName: '',
        fileType: '',
        fileSize: 0,
        fileData: ''
      }));
      if (fileInputRef.current) fileInputRef.current.value = '';
      fetchSalaryDocs();
    } catch (err) {
      setMessage({ type: 'error', text: 'Server error uploading salary document.' });
    } finally {
      setUploading(false);
    }
  };

  const handleDownload = (doc) => {
    const a = document.createElement('a');
    a.href = doc.file_data;
    a.download = doc.file_name || `${doc.doc_type}_${doc.month_year}.pdf`;
    a.click();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this salary document?')) return;
    const res = await fetch(`/api/salary/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (res.ok) fetchSalaryDocs();
  };

  const docTypes = ['All', 'Payslip', 'Reimbursement Payslip', 'IT Statement', 'YTD Reports', 'Loan Statement', 'Form 16'];
  const visibleMyDocs = filterType === 'All' ? myDocs : myDocs.filter(d => d.doc_type === filterType);

  return (
    <div className="salary-page-wrap">
      {/* Top Strip */}
      <div className="reg-top-bar">
        <div className="reg-title-tag">
          <span className="turquoise-badge-square"></span>
          <h2>Salary &amp; Payslips</h2>
          {isAdmin && <span className="admin-role-pill">Admin Access (Navya)</span>}
        </div>

        <div className="reg-tab-pills">
          <button
            className={`pill-btn ${activeTab === 'my-docs' ? 'active-pill' : ''}`}
            onClick={() => setActiveTab('my-docs')}
          >
            My Salary Docs ({myDocs.length})
          </button>
          {isAdmin && (
            <button
              className={`pill-btn ${activeTab === 'admin-upload' ? 'active-pill' : ''}`}
              onClick={() => setActiveTab('admin-upload')}
            >
              📤 Admin: Upload Salary Docs ({allDocs.length})
            </button>
          )}
        </div>
      </div>

      {message.text && (
        <div className={`status-alert-box ${message.type}`} style={{ marginBottom: '16px', maxWidth: '100%' }}>
          {message.text}
        </div>
      )}

      {activeTab === 'my-docs' && (
        <div>
          <div className="todo-tabs-row" style={{ marginBottom: '16px' }}>
            {docTypes.map(dt => (
              <button
                key={dt}
                className={`todo-tab-btn ${filterType === dt ? 'active' : ''}`}
                onClick={() => setFilterType(dt)}
              >
                {dt}
              </button>
            ))}
          </div>

          {visibleMyDocs.length === 0 ? (
            <div className="empty-leave-box">
              <span className="empty-icon">💳</span>
              <p>No salary documents uploaded for your account yet.</p>
              {isAdmin && (
                <button
                  className="greythr-blue-btn"
                  style={{ marginTop: '12px' }}
                  onClick={() => setActiveTab('admin-upload')}
                >
                  Upload Salary Document
                </button>
              )}
            </div>
          ) : (
            <table className="leave-data-table">
              <thead>
                <tr>
                  <th>Document Type</th>
                  <th>Month / Period</th>
                  <th>Paid Days</th>
                  <th>Gross / Deduction / Net</th>
                  <th>File</th>
                  <th>Uploaded By</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {visibleMyDocs.map(doc => (
                  <tr key={doc.id}>
                    <td><span className="type-badge-pill">{doc.doc_type}</span></td>
                    <td><strong>{doc.month_year}</strong></td>
                    <td>{doc.paid_days || '--'}</td>
                    <td>
                      {doc.net_pay
                        ? `Gross: ${doc.gross_pay || '--'} | Ded: ${doc.deduction || '--'} | Net: ${doc.net_pay}`
                        : '--'}
                    </td>
                    <td>{doc.file_name}</td>
                    <td>{doc.uploaded_by_name}</td>
                    <td>
                      <button className="btn-mini-approve" onClick={() => handleDownload(doc)}>
                        ⬇ Download
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {activeTab === 'admin-upload' && isAdmin && (
        <div className="salary-admin-layout">
          <div className="reg-card-pane">
            <h3 className="pane-subheading">Upload Salary Document for Employee (Admin: Navya Rastogi)</h3>
            <p className="pane-desc">
              Upload Payslips, Reimbursement Payslips, IT Statements, YTD Reports, Loan Statements, or Form 16 directly to an employee&apos;s Salary tab.
            </p>

            <form onSubmit={handleUploadSalaryDoc} className="profile-edit-form-grid" style={{ maxWidth: '760px' }}>
              <div className="edit-field">
                <label>Select Employee <span className="req">*</span></label>
                <select
                  value={form.targetEmployeeId}
                  onChange={(e) => setForm({ ...form, targetEmployeeId: e.target.value })}
                  className="reg-select"
                  required
                >
                  {employees.map(emp => (
                    <option key={emp.employee_id} value={emp.employee_id}>
                      {emp.name} (#{emp.employee_id})
                    </option>
                  ))}
                </select>
              </div>

              <div className="edit-field">
                <label>Document Type <span className="req">*</span></label>
                <select
                  value={form.docType}
                  onChange={(e) => setForm({ ...form, docType: e.target.value })}
                  className="reg-select"
                >
                  <option value="Payslip">Payslip</option>
                  <option value="Reimbursement Payslip">Reimbursement Payslip</option>
                  <option value="IT Statement">IT Statement</option>
                  <option value="YTD Reports">YTD Reports</option>
                  <option value="Loan Statement">Loan Statement</option>
                  <option value="Form 16">Form 16</option>
                </select>
              </div>

              <div className="edit-field">
                <label>Month / Period <span className="req">*</span></label>
                <input
                  type="text"
                  value={form.monthYear}
                  onChange={(e) => setForm({ ...form, monthYear: e.target.value })}
                  placeholder="e.g. Nov 2026"
                  required
                />
              </div>

              <div className="edit-field">
                <label>Paid Days</label>
                <input
                  type="number"
                  value={form.paidDays}
                  onChange={(e) => setForm({ ...form, paidDays: e.target.value })}
                  placeholder="22"
                />
              </div>

              <div className="edit-field">
                <label>Gross Pay (Optional)</label>
                <input
                  type="text"
                  value={form.grossPay}
                  onChange={(e) => setForm({ ...form, grossPay: e.target.value })}
                  placeholder="e.g. ₹ 85,000"
                />
              </div>

              <div className="edit-field">
                <label>Deduction (Optional)</label>
                <input
                  type="text"
                  value={form.deduction}
                  onChange={(e) => setForm({ ...form, deduction: e.target.value })}
                  placeholder="e.g. ₹ 5,200"
                />
              </div>

              <div className="edit-field">
                <label>Net Pay (Optional)</label>
                <input
                  type="text"
                  value={form.netPay}
                  onChange={(e) => setForm({ ...form, netPay: e.target.value })}
                  placeholder="e.g. ₹ 79,800"
                />
              </div>

              <div className="edit-field">
                <label>Salary Document File (PDF / Image / Excel) <span className="req">*</span></label>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFilePick}
                  accept=".pdf,.png,.jpg,.jpeg,.xls,.xlsx,.doc,.docx"
                  required
                />
              </div>

              <div style={{ gridColumn: '1 / -1', marginTop: '6px' }}>
                <button type="submit" className="greythr-blue-btn" disabled={uploading}>
                  {uploading ? 'Uploading...' : '📤 Upload Salary Document'}
                </button>
              </div>
            </form>
          </div>

          <div className="reg-card-pane">
            <h3 className="pane-subheading">All Uploaded Salary Documents ({allDocs.length})</h3>
            {allDocs.length === 0 ? (
              <p className="pane-desc">No salary documents uploaded yet.</p>
            ) : (
              <table className="leave-data-table" style={{ marginTop: '10px' }}>
                <thead>
                  <tr>
                    <th>Employee</th>
                    <th>Doc Type</th>
                    <th>Period</th>
                    <th>File</th>
                    <th>Uploaded On</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {allDocs.map(doc => (
                    <tr key={doc.id}>
                      <td>
                        <strong>{doc.target_employee_name}</strong>
                        <div style={{ fontSize: '11px', color: '#7a869a' }}>#{doc.target_employee_id}</div>
                      </td>
                      <td><span className="type-badge-pill">{doc.doc_type}</span></td>
                      <td>{doc.month_year}</td>
                      <td>{doc.file_name}</td>
                      <td>{new Date(doc.uploaded_on).toLocaleDateString('en-GB')}</td>
                      <td>
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <button className="btn-mini-approve" onClick={() => handleDownload(doc)}>⬇ Download</button>
                          <button className="btn-mini-reject" onClick={() => handleDelete(doc.id)}>🗑 Delete</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default Salary;
