import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';

function formatPayslipMonth(monthStr) {
  if (!monthStr) return '';
  const parts = String(monthStr).split('-');
  if (parts.length !== 2) return monthStr;
  const yr = parts[0];
  const mo = Number(parts[1]);
  const names = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return mo >= 1 && mo <= 12 ? `${names[mo - 1]} ${yr}` : monthStr;
}

function numberToWordsIndian(num) {
  const n = Math.round(Number(num) || 0);
  if (n === 0) return 'Zero';
  const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
    'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
  const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
  const twoDigits = (v) => v < 20 ? ones[v] : `${tens[Math.floor(v / 10)]}${v % 10 ? ' ' + ones[v % 10] : ''}`;
  const threeDigits = (v) => {
    const h = Math.floor(v / 100);
    const rem = v % 100;
    return `${h ? ones[h] + ' Hundred' + (rem ? ' ' : '') : ''}${rem ? twoDigits(rem) : ''}`;
  };
  const crore = Math.floor(n / 10000000);
  const lakh = Math.floor((n % 10000000) / 100000);
  const thousand = Math.floor((n % 100000) / 1000);
  const rest = n % 1000;
  const parts = [];
  if (crore) parts.push(`${twoDigits(crore)} Crore`);
  if (lakh) parts.push(`${twoDigits(lakh)} Lakh`);
  if (thousand) parts.push(`${twoDigits(thousand)} Thousand`);
  if (rest) parts.push(threeDigits(rest));
  return parts.join(' ').trim();
}

function Salary() {
  const { token, user } = useAuth();
  const fileInputRef = useRef(null);
  const payslipPrintRef = useRef(null);
  const [viewingPayslip, setViewingPayslip] = useState(null);

  const [myDocs, setMyDocs] = useState([]);
  const [allDocs, setAllDocs] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [myViewLogs, setMyViewLogs] = useState([]);
  const [allViewLogs, setAllViewLogs] = useState([]);
  const [myPayrollSummary, setMyPayrollSummary] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [activeTab, setActiveTab] = useState('my-docs'); // 'my-docs' | 'view-tracker' | 'admin-upload'
  const [filterType, setFilterType] = useState('All');
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  // Admin Inspect state with view duration tracker
  const [inspectEmpId, setInspectEmpId] = useState('');
  const [inspectDocs, setInspectDocs] = useState([]);
  const [inspectPayrollSummary, setInspectPayrollSummary] = useState(null);
  const [inspectingEmp, setInspectingEmp] = useState(null);
  const activeAuditRef = useRef({ logId: null, startTime: 0 });
  const pingTimerRef = useRef(null);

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
        const adminFlag = !!d.isAdmin || ['TN-0011', 'SR-0047', 'SR-0030'].includes(String(user?.employee_id || user?.employeeId || '').toUpperCase());
        setIsAdmin(adminFlag);
      })
      .catch(console.error);

    fetch('/api/salary/audit', { headers: { 'Authorization': `Bearer ${token}` } })
      .then(r => r.json())
      .then(d => {
        setMyViewLogs(d.myLogs || []);
        setAllViewLogs(d.allLogs || []);
      })
      .catch(console.error);

    fetch('/api/salary/my-summary', { headers: { 'Authorization': `Bearer ${token}` } })
      .then(r => r.json())
      .then(d => setMyPayrollSummary(d || null))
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

    return () => {
      if (pingTimerRef.current) clearInterval(pingTimerRef.current);
      if (activeAuditRef.current.logId) {
        const secs = Math.max(1, Math.round((Date.now() - activeAuditRef.current.startTime) / 1000));
        fetch('/api/salary/audit/ping', {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({ logId: activeAuditRef.current.logId, durationSeconds: secs }),
          keepalive: true
        }).catch(() => {});
      }
    };
  }, [token]);

  const stopInspect = () => {
    if (pingTimerRef.current) {
      clearInterval(pingTimerRef.current);
      pingTimerRef.current = null;
    }
    if (activeAuditRef.current.logId) {
      const secs = Math.max(1, Math.round((Date.now() - activeAuditRef.current.startTime) / 1000));
      fetch('/api/salary/audit/ping', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ logId: activeAuditRef.current.logId, durationSeconds: secs }),
        keepalive: true
      }).catch(() => {});
      activeAuditRef.current = { logId: null, startTime: 0 };
      fetchSalaryDocs();
    }
    setInspectingEmp(null);
    setInspectDocs([]);
    setInspectPayrollSummary(null);
  };

  const handleInspectEmployeeSalary = async (empId) => {
    if (!empId) return;
    stopInspect();

    const empObj = employees.find(e => e.employee_id === empId);
    setInspectingEmp(empObj || { employee_id: empId, name: empId });

    const res = await fetch(`/api/salary/employee/${empId}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const data = await res.json();
    setInspectDocs(data.docs || []);
    setInspectPayrollSummary(data.payrollSummary || null);

    const logRes = await fetch('/api/salary/audit/start', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        targetEmployeeId: empId,
        action: 'Admin Viewed Salary Docs',
        docTitle: 'Salary Tab'
      })
    });
    const logData = await logRes.json();
    if (logData.log?.id) {
      activeAuditRef.current = { logId: logData.log.id, startTime: Date.now() };
      pingTimerRef.current = setInterval(() => {
        const secs = Math.max(1, Math.round((Date.now() - activeAuditRef.current.startTime) / 1000));
        fetch('/api/salary/audit/ping', {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({ logId: activeAuditRef.current.logId, durationSeconds: secs })
        }).catch(() => {});
      }, 3000);
      fetchSalaryDocs();
    }
  };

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
    if (doc.is_generated_payslip && doc.payslip_data) {
      setViewingPayslip(doc.payslip_data);
      return;
    }
    const a = document.createElement('a');
    a.href = doc.file_data;
    a.download = doc.file_name || `${doc.doc_type}_${doc.month_year}.pdf`;
    a.click();
  };

  const handlePrintPayslip = () => {
    if (!payslipPrintRef.current) return;
    const printWin = window.open('', '_blank', 'width=900,height=700');
    if (!printWin) return;
    printWin.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Payslip - ${viewingPayslip?.name || ''} (${formatPayslipMonth(viewingPayslip?.month)})</title>
          <style>
            body { font-family: 'Times New Roman', Times, serif; margin: 24px; color: #000; background: #fff; }
            table { border-collapse: collapse; width: 100%; }
            @media print { body { margin: 12px; } }
          </style>
        </head>
        <body>${payslipPrintRef.current.innerHTML}</body>
      </html>
    `);
    printWin.document.close();
    printWin.focus();
    setTimeout(() => { printWin.print(); }, 250);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this salary document?')) return;
    const res = await fetch(`/api/salary/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (res.ok) fetchSalaryDocs();
  };

  const formatDuration = (secs) => {
    const s = Number(secs) || 0;
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return m > 0 ? `${m}m ${rem}s` : `${rem}s`;
  };

  const docTypes = ['All', 'Payslip', 'Reimbursement Payslip', 'Form 16'];
  const visibleMyDocs = filterType === 'All' ? myDocs : myDocs.filter(d => d.doc_type === filterType);

  return (
    <div className="salary-page-wrap">
      {/* Top Strip */}
      <div className="reg-top-bar">
        <div className="reg-title-tag">
          <span className="turquoise-badge-square"></span>
          <h2>Salary &amp; Payslips</h2>
          {isAdmin && <span className="admin-role-pill">Admin Access (Navya, Vasundhra &amp; Shiv)</span>}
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
              📤 Admin: Upload &amp; Inspect ({allDocs.length})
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
          {myPayrollSummary?.structure && (
            <div className="reg-card-pane" style={{ marginBottom: '20px' }}>
              <div className="ov-card-header">
                <h3 className="pane-subheading" style={{ margin: 0 }}>💼 My Salary Structure &amp; Monthly Statements (Synced with HR Payroll)</h3>
                <span style={{ fontSize: '12px', color: '#64748b' }}>
                  Monthly CTC: <strong>₹{Number(myPayrollSummary.structure.monthly_ctc).toLocaleString('en-IN')}</strong> · Annual CTC: <strong>₹{Number(myPayrollSummary.structure.annual_ctc).toLocaleString('en-IN')}</strong>
                </span>
              </div>

              <div className="att-metrics-grid" style={{ marginTop: '12px', marginBottom: '16px' }}>
                <div className="metric-box">
                  <div className="metric-title">BASIC PAY</div>
                  <div className="metric-value" style={{ fontSize: '18px' }}>₹{Number(myPayrollSummary.structure.basic).toLocaleString('en-IN')}</div>
                </div>
                <div className="metric-box">
                  <div className="metric-title">HRA + SPECIAL ALLOWANCE</div>
                  <div className="metric-value" style={{ fontSize: '18px' }}>
                    ₹{(Number(myPayrollSummary.structure.hra) + Number(myPayrollSummary.structure.special_allowance)).toLocaleString('en-IN')}
                  </div>
                </div>
                <div className="metric-box">
                  <div className="metric-title">GROSS / DEDUCTIONS</div>
                  <div className="metric-value" style={{ fontSize: '16px' }}>
                    ₹{Number(myPayrollSummary.structure.gross_pay).toLocaleString('en-IN')} / <span style={{ color: '#dc2626' }}>-₹{Number(myPayrollSummary.structure.total_deduction).toLocaleString('en-IN')}</span>
                  </div>
                </div>
                <div className="metric-box">
                  <div className="metric-title">MONTHLY NET PAY</div>
                  <div className="metric-value" style={{ fontSize: '20px', color: '#15803d' }}>
                    ₹{Number(myPayrollSummary.structure.net_pay).toLocaleString('en-IN')}
                  </div>
                </div>
              </div>

              <div style={{ fontSize: '12px', color: '#475569', marginBottom: '12px' }}>
                Bank Details: <strong>{myPayrollSummary.structure.bank_name || '--'}</strong> · A/C: <strong>{myPayrollSummary.structure.account_number || '--'}</strong> · IFSC: <strong>{myPayrollSummary.structure.ifsc_code || '--'}</strong>
              </div>

              {myPayrollSummary.statements?.length > 0 && (
                <table className="leave-data-table">
                  <thead>
                    <tr>
                      <th>Month</th>
                      <th>Paid Days</th>
                      <th>Basic</th>
                      <th>HRA</th>
                      <th>Special Allow.</th>
                      <th>Gross Pay</th>
                      <th>PF + TDS</th>
                      <th>Net Pay</th>
                      <th>Payroll Status</th>
                      <th>Payslip</th>
                    </tr>
                  </thead>
                  <tbody>
                    {myPayrollSummary.statements.map(st => (
                      <tr key={st.month}>
                        <td><strong>{st.month}</strong></td>
                        <td>{st.paid_days} / {st.total_days}</td>
                        <td>₹{Number(st.basic).toLocaleString('en-IN')}</td>
                        <td>₹{Number(st.hra).toLocaleString('en-IN')}</td>
                        <td>₹{Number(st.special_allowance).toLocaleString('en-IN')}</td>
                        <td>₹{Number(st.gross_pay).toLocaleString('en-IN')}</td>
                        <td>₹{Number(st.total_deduction).toLocaleString('en-IN')}</td>
                        <td><strong>₹{Number(st.net_pay).toLocaleString('en-IN')}</strong></td>
                        <td><span className={`status-chip ${st.status === 'Processed' ? 'approved' : 'pending'}`}>{st.status}</span></td>
                        <td>
                          {st.status === 'Processed' ? (
                            <button type="button" className="btn-mini-approve" onClick={() => setViewingPayslip(st)}>
                              📄 View Payslip
                            </button>
                          ) : (
                            <span style={{ fontSize: '11px', color: '#94a3b8' }}>Pending</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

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
                        {doc.is_generated_payslip ? '📄 View / Download' : '⬇ Download'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* SALARY VIEW TRACKER TAB (ADMIN ONLY) */}
      {activeTab === 'view-tracker' && isAdmin && (
        <div className="salary-admin-layout">
          {allViewLogs.length > 0 && (
            <div className="reg-card-pane">
              <h3 className="pane-subheading">All Salary Access Audit Logs (Admin View)</h3>
              <table className="leave-data-table" style={{ marginTop: '10px' }}>
                <thead>
                  <tr>
                    <th>Employee</th>
                    <th>Viewed By (Admin)</th>
                    <th>Viewed At</th>
                    <th>Duration</th>
                  </tr>
                </thead>
                <tbody>
                  {allViewLogs.map(log => (
                    <tr key={log.id}>
                      <td><strong>{log.target_employee_name}</strong> (#{log.target_employee_id})</td>
                      <td>{log.viewer_name} (#{log.viewer_id})</td>
                      <td>{new Date(log.viewed_at).toLocaleString('en-IN')}</td>
                      <td><strong>{formatDuration(log.duration_seconds)}</strong></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {activeTab === 'admin-upload' && isAdmin && (
        <div className="salary-admin-layout">
          {/* Inspect Employee Salary (Tracked) */}
          <div className="reg-card-pane">
            <h3 className="pane-subheading">👁️ View Employee Salary Data (Tracked)</h3>
            <p className="pane-desc">
              Viewing an employee&apos;s salary documents logs your Admin name and view duration in their Salary View Tracker.
            </p>
            <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
              <select
                value={inspectEmpId}
                onChange={(e) => setInspectEmpId(e.target.value)}
                className="reg-select"
                style={{ maxWidth: '300px' }}
              >
                <option value="">-- Select Employee --</option>
                {employees.map(emp => (
                  <option key={emp.employee_id} value={emp.employee_id}>
                    {emp.name} (#{emp.employee_id})
                  </option>
                ))}
              </select>
              <button
                type="button"
                className="greythr-blue-btn"
                onClick={() => handleInspectEmployeeSalary(inspectEmpId)}
                disabled={!inspectEmpId}
              >
                View Salary Data
              </button>
              {inspectingEmp && (
                <button type="button" className="btn-mini-reject" onClick={stopInspect}>
                  ✕ Close View
                </button>
              )}
            </div>

            {inspectingEmp && (
              <div className="salary-inspect-box" style={{ marginTop: '14px' }}>
                <div className="inspect-header-bar">
                  <strong>Inspecting: {inspectingEmp.name} (#{inspectingEmp.employee_id})</strong>
                  <span className="status-chip pending">● Duration Tracking Active</span>
                </div>
                {inspectPayrollSummary?.structure && (
                  <div style={{ fontSize: '12.5px', color: '#1e293b', background: '#f8fafc', padding: '10px 12px', borderRadius: '6px', marginTop: '8px', border: '1px solid #e2e8f0' }}>
                    Monthly CTC: <strong>₹{Number(inspectPayrollSummary.structure.monthly_ctc).toLocaleString('en-IN')}</strong> · Basic: <strong>₹{Number(inspectPayrollSummary.structure.basic).toLocaleString('en-IN')}</strong> · HRA: <strong>₹{Number(inspectPayrollSummary.structure.hra).toLocaleString('en-IN')}</strong> · Special: <strong>₹{Number(inspectPayrollSummary.structure.special_allowance).toLocaleString('en-IN')}</strong> · Gross: <strong>₹{Number(inspectPayrollSummary.structure.gross_pay).toLocaleString('en-IN')}</strong> · Deductions: <strong>₹{Number(inspectPayrollSummary.structure.total_deduction).toLocaleString('en-IN')}</strong> · Net Pay: <strong style={{ color: '#15803d' }}>₹{Number(inspectPayrollSummary.structure.net_pay).toLocaleString('en-IN')}</strong>
                  </div>
                )}
                {inspectDocs.length === 0 ? (
                  <p style={{ fontSize: '12px', color: '#7a869a', marginTop: '8px' }}>No salary documents uploaded for this employee.</p>
                ) : (
                  <table className="leave-data-table" style={{ marginTop: '10px' }}>
                    <thead>
                      <tr>
                        <th>Type</th>
                        <th>Period</th>
                        <th>Net Pay</th>
                        <th>File</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {inspectDocs.map(d => (
                        <tr key={d.id}>
                          <td>{d.doc_type}</td>
                          <td>{d.month_year}</td>
                          <td>{d.net_pay || '--'}</td>
                          <td>{d.file_name}</td>
                          <td><button className="btn-mini-approve" onClick={() => handleDownload(d)}>{d.is_generated_payslip ? '📄 View' : '⬇ Download'}</button></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            )}
          </div>

          <div className="reg-card-pane">
            <h3 className="pane-subheading">Upload Salary Document for Employee (Admin)</h3>
            <p className="pane-desc">
              Upload Payslips, Reimbursement Payslips, or Form 16 directly to an employee&apos;s Salary tab.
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
                          <button className="btn-mini-approve" onClick={() => handleDownload(doc)}>{doc.is_generated_payslip ? '📄 View' : '⬇ Download'}</button>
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

      {viewingPayslip && (() => {
        const ps = viewingPayslip;
        const earningRows = [
          ['BASIC', ps.master_basic ?? ps.basic ?? 0, ps.basic ?? 0],
          ['HRA', ps.master_hra ?? ps.hra ?? 0, ps.hra ?? 0],
          ['CONVEYANCE', ps.master_conveyance ?? ps.conveyance_allowance ?? 0, ps.conveyance_allowance ?? 0],
          ...((Number(ps.master_lta || ps.lta || 0) > 0) ? [['LTA', ps.master_lta ?? ps.lta ?? 0, ps.lta ?? 0]] : []),
          ...((Number(ps.master_medical || ps.medical_allowance || 0) > 0) ? [['MEDICAL', ps.master_medical ?? ps.medical_allowance ?? 0, ps.medical_allowance ?? 0]] : []),
          ['SPECIAL ALLOWANCE', ps.master_special ?? ps.special_allowance ?? 0, ps.special_allowance ?? 0],
        ];
        const deductionRows = [];
        if (Number(ps.pf_deduction || 0) > 0) deductionRows.push(['PF', ps.pf_deduction]);
        if (Number(ps.tds_pt || 0) > 0) deductionRows.push(['TDS', ps.tds_pt]);
        const rowCount = Math.max(earningRows.length, deductionRows.length);
        const masterTotal = Number(ps.master_gross) || earningRows.reduce((s, r) => s + Number(r[1] || 0), 0);
        const earnedTotal = Number(ps.gross_pay) || earningRows.reduce((s, r) => s + Number(r[2] || 0), 0);
        const dedTotal = Number(ps.total_deduction || 0);
        const netPayVal = Number(ps.net_pay || 0);

        return (
          <div
            style={{
              position: 'fixed', inset: 0, background: 'rgba(15, 23, 42, 0.65)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999, padding: '20px'
            }}
            onClick={() => setViewingPayslip(null)}
          >
            <div
              style={{
                background: '#fff', borderRadius: '8px', maxWidth: '880px', width: '100%',
                maxHeight: '92vh', overflowY: 'auto', padding: '20px', boxShadow: '0 20px 50px rgba(0,0,0,0.3)'
              }}
              onClick={e => e.stopPropagation()}
            >
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginBottom: '12px' }}>
                <button type="button" className="greythr-blue-btn" onClick={handlePrintPayslip}>
                  🖨 Print / Save as PDF
                </button>
                <button type="button" className="btn-mini-reject" onClick={() => setViewingPayslip(null)}>
                  ✕ Close
                </button>
              </div>

              <div ref={payslipPrintRef} style={{ fontFamily: "'Times New Roman', Times, serif", color: '#000' }}>
                <div style={{ border: '1px solid #000' }}>
                  {/* Header */}
                  <div style={{ display: 'flex', alignItems: 'center', padding: '12px 16px', borderBottom: '1px solid #000' }}>
                    <div style={{ width: '130px' }}>
                      <img src="/steadyrabbit-logo.png" alt="Steady Rabbit" style={{ height: '52px', objectFit: 'contain' }} />
                    </div>
                    <div style={{ flex: 1, textAlign: 'center' }}>
                      <div style={{ fontSize: '18px', fontWeight: 700 }}>
                        {!ps.company || ps.company === 'Steady Rabbit' ? 'Steady Rabbit Technology Pvt Ltd' : ps.company}
                      </div>
                      <div style={{ fontSize: '15px', fontWeight: 700, marginTop: '6px' }}>
                        Payslip for the month of {formatPayslipMonth(ps.month)}
                      </div>
                    </div>
                    <div style={{ width: '130px' }} />
                  </div>

                  {/* Employee Details 2-Column Grid */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', borderBottom: '1px solid #000', fontSize: '13px' }}>
                    <div style={{ padding: '10px 14px', borderRight: '1px solid #000' }}>
                      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <tbody>
                          {[
                            ['Name:', ps.name],
                            ['Joining Date:', ps.date_of_joining || '--'],
                            ['Designation:', ps.designation || '--'],
                            ['Department:', ps.department || '--'],
                            ['Location:', ps.location || '--'],
                            ['DAYS IN MONTH:', ps.total_days],
                            ['LOP:', ps.lop_days ?? 0],
                            ['EMP EFFECTIVE WORKDAYS:', ps.paid_days]
                          ].map(([k, v]) => (
                            <tr key={k}>
                              <td style={{ padding: '2px 4px', width: '52%' }}>{k}</td>
                              <td style={{ padding: '2px 4px' }}>{v}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <div style={{ padding: '10px 14px' }}>
                      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <tbody>
                          {[
                            ['Employee No:', ps.employee_id],
                            ['Bank Name:', ps.bank_name || ''],
                            ['Bank Account No:', ps.account_number || ''],
                            ['PAN Number:', ps.pan_number || ''],
                            ['PF No:', ps.pf_no || ''],
                            ['PF UAN:', ps.pf_uan || ''],
                            ['AL OPENING:', ps.al_opening ?? 0],
                            ['AL GRANTED:', ps.al_granted ?? 10],
                            ['AL AVAILED:', ps.al_availed ?? 0],
                            ['AL CLOSING BALANCE:', ps.al_closing ?? 10]
                          ].map(([k, v]) => (
                            <tr key={k}>
                              <td style={{ padding: '2px 4px', width: '54%' }}>{k}</td>
                              <td style={{ padding: '2px 4px' }}>{v}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Earnings & Deductions Table */}
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', borderBottom: '1px solid #000' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid #000' }}>
                        <th style={{ padding: '6px 10px', textAlign: 'center', width: '24%' }}>Earnings</th>
                        <th style={{ padding: '6px 10px', textAlign: 'right', width: '13%' }}>Master</th>
                        <th style={{ padding: '6px 10px', textAlign: 'right', width: '13%', borderRight: '1px solid #000' }}>Amount</th>
                        <th style={{ padding: '6px 10px', textAlign: 'center', width: '32%' }}>Deductions</th>
                        <th style={{ padding: '6px 10px', textAlign: 'right', width: '18%' }}>Amount</th>
                      </tr>
                    </thead>
                    <tbody>
                      {Array.from({ length: rowCount }).map((_, idx) => {
                        const earn = earningRows[idx];
                        const ded = deductionRows[idx];
                        return (
                          <tr key={idx}>
                            <td style={{ padding: '4px 10px' }}>{earn ? earn[0] : ''}</td>
                            <td style={{ padding: '4px 10px', textAlign: 'right' }}>{earn ? earn[1] : ''}</td>
                            <td style={{ padding: '4px 10px', textAlign: 'right', borderRight: '1px solid #000' }}>{earn ? earn[2] : ''}</td>
                            <td style={{ padding: '4px 10px' }}>{ded ? ded[0] : ''}</td>
                            <td style={{ padding: '4px 10px', textAlign: 'right' }}>{ded ? ded[1] : ''}</td>
                          </tr>
                        );
                      })}
                      <tr style={{ borderTop: '1px solid #000' }}>
                        <td style={{ padding: '6px 10px' }}>Total Earnings</td>
                        <td style={{ padding: '6px 10px', textAlign: 'right' }}>{masterTotal}</td>
                        <td style={{ padding: '6px 10px', textAlign: 'right', borderRight: '1px solid #000' }}>{earnedTotal}</td>
                        <td style={{ padding: '6px 10px' }}>Total Deductions</td>
                        <td style={{ padding: '6px 10px', textAlign: 'right' }}>{dedTotal > 0 ? dedTotal : ''}</td>
                      </tr>
                    </tbody>
                  </table>

                  {/* Net Pay */}
                  <div style={{ padding: '10px 14px', fontSize: '13.5px' }}>
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                      <div style={{ width: '42%' }}>Net Pay for the Month</div>
                      <div style={{ fontWeight: 700 }}>{netPayVal}</div>
                    </div>
                    <div style={{ fontStyle: 'italic', marginTop: '8px' }}>
                      (Rupees {numberToWordsIndian(netPayVal)} Only)
                    </div>
                  </div>
                </div>

                <div style={{ textAlign: 'center', fontSize: '12px', marginTop: '10px' }}>
                  This is a system generated payslip and does not require signature.
                </div>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}

export default Salary;
