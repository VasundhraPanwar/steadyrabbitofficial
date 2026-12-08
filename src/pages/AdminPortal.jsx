import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

function AdminPortal() {
  const { token, user, logout } = useAuth();
  const navigate = useNavigate();

  const isAdmin = Boolean(
    user?.isAdmin ||
    ['TN-0011', 'SR-0047'].includes(String(user?.employee_id || user?.employeeId || '').toUpperCase())
  );

  const [activeTab, setActiveTab] = useState('welcome'); // 'welcome' | 'employee-overview' | 'leave-overview' | 'add-employee' | 'separation' | 'activity' | 'salary-tracker'
  const [employees, setEmployees] = useState([]);
  const [pendingCount, setPendingCount] = useState(0);
  const [globalSearch, setGlobalSearch] = useState('');
  const [bannerMsg, setBannerMsg] = useState({ type: '', text: '' });

  // ================= OVERVIEW ANALYTICS STATE =================
  const [overviewMonth, setOverviewMonth] = useState(new Date().getMonth() + 1);
  const [overviewYear] = useState(new Date().getFullYear());
  const [overviewData, setOverviewData] = useState(null);
  const [hideEmpHelp, setHideEmpHelp] = useState(false);
  const [leaveCategoryFilter, setLeaveCategoryFilter] = useState('All');

  // ================= ADD EMPLOYEE 4-STEP STATE =================
  const [wizardStep, setWizardStep] = useState(1);
  const [savingEmp, setSavingEmp] = useState(false);
  const initialEmpForm = {
    // Step 1: Basic Information
    series: 'SR-',
    employeeNo: '',
    name: '',
    dob: '',
    aadhaarNumber: '',
    gender: 'Female',
    reportingManager: 'Navya Rastogi (#TN-0011)',
    status: 'Probation',
    dateOfJoining: '',
    referredBy: '',
    allowSelfFill: true,
    probationPeriod: '90',
    confirmationDate: '',
    email: '',
    mobileNumber: '',
    emergencyContactName: '',
    emergencyContactNumber: '',
    fatherName: '',
    spouseName: '',

    // Step 2: Employee Position (Company, Location, Attendance Scheme mandatory)
    division: '',
    costCenter: '',
    grade: '',
    designation: '',
    location: '',
    department: '',
    company: '',
    attendanceScheme: '',
    vendorIfscCode: '',
    clientBank: '',
    clientDetails: '',
    clientIfscCode: '',
    vendorOrClientName: '',
    contactPersonName: '',
    contactPersonDesignation: '',
    phoneNumber: '',
    emailAddress: '',
    registeredOfficeAddress: '',
    vendorAccountHolderName: '',
    clientAccountHolderName: '',
    swift: '',
    registrationLegalDetails: '',
    positionPanNumber: '',
    gstNumber: '',
    tanNumber: '',
    msmeNumber: '',
    cinNumber: '',
    vendorBank: '',

    // Step 3: Statutory Info
    statutoryPanNumber: '',
    includePf: true,
    includeEsi: false,
    includeLwf: false,
    pfNumber: '',
    uanNumber: '',
    pfExcessContribution: 'Employee & Employer contribution - 12% with in wage ceiling (Max Rs.1800)',

    // Step 4: Payment Mode
    paymentType: '',
    bankName: '',
    accountNumber: '',
    ifscCode: ''
  };
  const [empForm, setEmpForm] = useState(initialEmpForm);

  // ================= SEPARATION STATE =================
  const [hideSepHelp, setHideSepHelp] = useState(false);
  const [sepEmpFilterType, setSepEmpFilterType] = useState('Current Employees');
  const [sepSearchText, setSepSearchText] = useState('');
  const [selectedSepEmp, setSelectedSepEmp] = useState(null);
  const [separations, setSeparations] = useState([]);
  const [sepForm, setSepForm] = useState({
    separationMode: '',
    reason: '',
    resignationDate: new Date().toISOString().split('T')[0],
    lastWorkingDay: new Date().toISOString().split('T')[0],
    noticePeriod: '30',
    exitInterviewDone: false,
    remarks: ''
  });

  // ================= EMPLOYEE ACTIVITY STATE =================
  const getLocalToday = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };
  const [activityDate, setActivityDate] = useState(getLocalToday());
  const [activityMonth, setActivityMonth] = useState(getLocalToday().slice(0, 7));
  const [activityViewMode, setActivityViewMode] = useState('monthly'); // 'monthly' | 'daily'
  const [activityList, setActivityList] = useState([]);
  const [regularizationAlerts, setRegularizationAlerts] = useState([]);
  const [selectedMonthEmp, setSelectedMonthEmp] = useState(null);
  const [activitySearch, setActivitySearch] = useState('');
  const [activityStatusFilter, setActivityStatusFilter] = useState('All');
  const [activityCompanyFilter, setActivityCompanyFilter] = useState('All');

  // ================= DASHBOARD CHARTS, PAYROLL & HR EMAIL LOGS =================
  const [dashboardData, setDashboardData] = useState(null);
  const [emailLogs, setEmailLogs] = useState([]);
  const [payrollEmployees, setPayrollEmployees] = useState([]);
  const [editingPayrollEmp, setEditingPayrollEmp] = useState(null);
  const [payrollForm, setPayrollForm] = useState({
    monthly_ctc: '', basic: '', hra: '', special_allowance: '',
    pf_deduction: '1800', tds_pt: '200', bank_name: '', account_number: '', ifsc_code: ''
  });
  const [payrollMonth, setPayrollMonth] = useState(getLocalToday().slice(0, 7));
  const [statementData, setStatementData] = useState(null);
  const [processingPayroll, setProcessingPayroll] = useState(false);

  // ================= SALARY TRACKER STATE =================
  const [auditLogs, setAuditLogs] = useState([]);
  const [inspectEmpId, setInspectEmpId] = useState('');
  const [inspectDocs, setInspectDocs] = useState([]);
  const [inspectingEmp, setInspectingEmp] = useState(null);
  const activeAuditRef = useRef({ logId: null, startTime: 0 });
  const pingTimerRef = useRef(null);

  const fetchAllAdminData = () => {
    fetch('/api/employees', { headers: { 'Authorization': `Bearer ${token}` } })
      .then(r => r.json())
      .then(d => {
        setEmployees(d || []);
        if (d?.length > 0 && !selectedSepEmp) {
          const vas = d.find(e => e.employee_id === 'SR-0047');
          setSelectedSepEmp(vas || d[0]);
        }
      })
      .catch(console.error);

    fetch('/api/approvals/pending', { headers: { 'Authorization': `Bearer ${token}` } })
      .then(r => r.json())
      .then(d => setPendingCount(d?.totalCount || 0))
      .catch(console.error);

    fetch('/api/admin/separations', { headers: { 'Authorization': `Bearer ${token}` } })
      .then(r => r.json())
      .then(d => setSeparations(d.separations || []))
      .catch(console.error);

    fetch('/api/salary/audit', { headers: { 'Authorization': `Bearer ${token}` } })
      .then(r => r.json())
      .then(d => setAuditLogs(d.allLogs || d.myLogs || []))
      .catch(console.error);

    fetch('/api/admin/email-logs', { headers: { 'Authorization': `Bearer ${token}` } })
      .then(r => r.json())
      .then(d => setEmailLogs(d.logs || []))
      .catch(console.error);
  };

  const fetchActivity = (dateVal = activityDate, monthVal = activityMonth) => {
    fetch(`/api/admin/activity?date=${dateVal}&month=${monthVal}`, { headers: { 'Authorization': `Bearer ${token}` } })
      .then(r => r.json())
      .then(d => {
        const list = d.activity || [];
        setActivityList(list);
        setRegularizationAlerts(d.regularizationAlerts || []);
        if (selectedMonthEmp) {
          const updated = list.find(e => e.employee_id === selectedMonthEmp.employee_id);
          if (updated) setSelectedMonthEmp(updated);
        }
      })
      .catch(console.error);
  };

  const fetchOverview = (yr = overviewYear, mo = overviewMonth) => {
    fetch(`/api/admin/overview?year=${yr}&month=${mo}`, { headers: { 'Authorization': `Bearer ${token}` } })
      .then(r => r.json())
      .then(d => setOverviewData(d))
      .catch(console.error);
  };

  const fetchDashboardCharts = () => {
    fetch('/api/admin/dashboard-analytics', { headers: { 'Authorization': `Bearer ${token}` } })
      .then(r => r.json())
      .then(d => setDashboardData(d))
      .catch(console.error);
  };

  const fetchPayrollData = () => {
    fetch('/api/admin/payroll/data', { headers: { 'Authorization': `Bearer ${token}` } })
      .then(r => r.json())
      .then(d => setPayrollEmployees(d.employees || []))
      .catch(console.error);
  };

  const fetchSalaryStatement = (mo = payrollMonth) => {
    fetch(`/api/admin/payroll/statement?month=${mo}`, { headers: { 'Authorization': `Bearer ${token}` } })
      .then(r => r.json())
      .then(d => setStatementData(d))
      .catch(console.error);
  };

  useEffect(() => {
    if (!isAdmin) return;
    fetchAllAdminData();
    fetchActivity(activityDate, activityMonth);
    fetchOverview(overviewYear, overviewMonth);
    fetchDashboardCharts();
    fetchPayrollData();
    fetchSalaryStatement(payrollMonth);
  }, [token, isAdmin]);

  useEffect(() => {
    if (!isAdmin) return;
    if (activeTab === 'employee-overview' || activeTab === 'leave-overview') {
      fetchOverview(overviewYear, overviewMonth);
    }
    if (activeTab === 'dashboard') {
      fetchDashboardCharts();
    }
    if (activeTab === 'update-payroll' || activeTab === 'process-payroll' || activeTab === 'salary-statement') {
      fetchPayrollData();
      fetchSalaryStatement(payrollMonth);
    }

    // Auto-audit payroll views (Process Payroll, Update Payroll Data, Salary Statement)
    if (activeTab === 'process-payroll') {
      startSalaryAuditSession({
        targetEmployeeId: 'ALL_EMPLOYEES',
        action: 'Admin Viewed Process Payroll',
        docTitle: `Process Payroll (${payrollMonth})`
      });
    } else if (activeTab === 'update-payroll') {
      startSalaryAuditSession({
        targetEmployeeId: 'ALL_EMPLOYEES',
        action: 'Admin Viewed Update Payroll Data',
        docTitle: 'All Employee Salary Structures'
      });
    } else if (activeTab === 'salary-statement') {
      startSalaryAuditSession({
        targetEmployeeId: 'ALL_EMPLOYEES',
        action: 'Admin Viewed Salary Statement',
        docTitle: `Monthly Salary Statement (${payrollMonth})`
      });
    } else if (activeTab !== 'salary-tracker') {
      stopSalaryInspection();
    }
  }, [overviewMonth, payrollMonth, activeTab]);

  useEffect(() => {
    if (isAdmin && activeTab === 'activity') {
      fetchActivity(activityDate, activityMonth);
    }
  }, [activityDate, activityMonth, activeTab]);

  // Stop active salary audit session helper
  const stopSalaryInspection = () => {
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
      fetchAllAdminData();
    }
    setInspectingEmp(null);
    setInspectDocs([]);
  };

  // Start timed audit tracker session for any salary / payroll screen or employee
  const startSalaryAuditSession = async ({ targetEmployeeId, action, docTitle }) => {
    if (!targetEmployeeId || !token) return;
    stopSalaryInspection();
    try {
      const logRes = await fetch('/api/salary/audit/start', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetEmployeeId, action, docTitle })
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
        fetchAllAdminData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    return () => {
      stopSalaryInspection();
    };
  }, []);

  if (!isAdmin) {
    return (
      <div className="empty-leave-box" style={{ margin: '40px auto', maxWidth: '600px' }}>
        <span className="empty-icon">🔒</span>
        <h3>Admin Access Restricted</h3>
        <p style={{ margin: '10px 0 18px' }}>
          Only Admin users (<strong>Navya Rastogi #TN-0011</strong> and <strong>Vasundhra Panwar #SR-0047</strong>) can access the Admin Portal.
        </p>
        <button className="greythr-blue-btn" onClick={() => navigate('/')}>Back to Home</button>
      </div>
    );
  }

  // ================= ADD EMPLOYEE HANDLERS =================
  const handleNextStep = () => {
    setBannerMsg({ type: '', text: '' });
    if (wizardStep === 1) {
      if (!empForm.employeeNo.trim() || !empForm.name.trim()) {
        setBannerMsg({ type: 'error', text: 'Step 1: Employee No and Name are required.' });
        return;
      }
    }
    if (wizardStep === 2) {
      if (!empForm.company || !empForm.location || !empForm.attendanceScheme) {
        setBannerMsg({ type: 'error', text: 'Step 2: Company, Location, and Attendance Scheme are mandatory.' });
        return;
      }
    }
    setWizardStep(s => Math.min(4, s + 1));
  };

  const handleSaveEmployee = async (e) => {
    e.preventDefault();
    setBannerMsg({ type: '', text: '' });

    if (!empForm.company || !empForm.location || !empForm.attendanceScheme) {
      setBannerMsg({ type: 'error', text: 'Company, Location, and Attendance Scheme in Step 2 are mandatory.' });
      setWizardStep(2);
      return;
    }

    setSavingEmp(true);
    try {
      const res = await fetch('/api/admin/employees', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(empForm)
      });
      const data = await res.json();
      if (!res.ok) {
        setBannerMsg({ type: 'error', text: data.error || 'Failed to add employee.' });
        return;
      }

      setBannerMsg({
        type: 'success',
        text: `Employee ${data.employee.name} (#${data.employee.employee_id}) added to ${data.employee.company} (${data.employee.location})! Notification mail sent to hr@steadyrabbit.in.`
      });
      setEmpForm(initialEmpForm);
      setWizardStep(1);
      fetchAllAdminData();
      fetchDashboardCharts();
    } catch (err) {
      setBannerMsg({ type: 'error', text: 'Server error adding employee.' });
    } finally {
      setSavingEmp(false);
    }
  };

  // ================= SEPARATION HANDLERS =================
  const handleSaveSeparation = async (e) => {
    e.preventDefault();
    setBannerMsg({ type: '', text: '' });

    if (!selectedSepEmp) {
      setBannerMsg({ type: 'error', text: 'Please select an employee first.' });
      return;
    }
    if (!sepForm.separationMode || !sepForm.reason) {
      setBannerMsg({ type: 'error', text: 'Please select both Separation Mode and Reason.' });
      return;
    }

    const res = await fetch('/api/admin/separations', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        employeeId: selectedSepEmp.employee_id,
        ...sepForm
      })
    });
    const data = await res.json();
    if (!res.ok) {
      setBannerMsg({ type: 'error', text: data.error || 'Failed to save separation.' });
      return;
    }

    setBannerMsg({
      type: 'success',
      text: `Separation recorded for ${selectedSepEmp.name} (#${selectedSepEmp.employee_id}). Notification mail sent to hr@steadyrabbit.in.`
    });
    fetchAllAdminData();
    fetchDashboardCharts();
  };

  const handleReactivate = async (empId) => {
    const res = await fetch(`/api/admin/separations/${empId}/reactivate`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (res.ok) {
      setBannerMsg({ type: 'success', text: `Employee #${empId} reactivated.` });
      fetchAllAdminData();
      fetchDashboardCharts();
    }
  };

  // ================= REGULARIZATION ADMIN APPROVAL HANDLERS =================
  const handleAdminResolveAlert = async (al, action) => {
    const isApprove = action === 'approve';
    let res;
    if (al.reg_id) {
      const endpoint = isApprove
        ? `/api/approvals/regularization/${al.reg_id}/approve`
        : `/api/approvals/regularization/${al.reg_id}/reject`;
      res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: isApprove ? undefined : JSON.stringify({ reason: 'Rejected by HR Admin' })
      });
    } else {
      res = await fetch('/api/admin/regularize-exception', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          employeeId: al.employee_id,
          date: al.date,
          dates: al.dates,
          action,
          remarks: al.remarks
        })
      });
    }
    if (res.ok) {
      setBannerMsg({
        type: isApprove ? 'success' : 'info',
        text: `Regularization for ${al.employee_name} (#${al.employee_id}) ${isApprove ? 'approved' : 'rejected'} — task moved to Done in ESS Portal.`
      });
      fetchActivity(activityDate, activityMonth);
      fetchAllAdminData();
    }
  };

  // ================= PAYROLL HANDLERS =================
  const openEditPayroll = (emp) => {
    setEditingPayrollEmp(emp);
    setPayrollForm({
      monthly_ctc: String(emp.monthly_ctc || 0),
      basic: String(emp.basic || 0),
      hra: String(emp.hra || 0),
      special_allowance: String(emp.special_allowance || 0),
      pf_deduction: String(emp.pf_deduction ?? 1800),
      tds_pt: String(emp.tds_pt ?? 200),
      bank_name: emp.bank_name || '',
      account_number: emp.account_number || '',
      ifsc_code: emp.ifsc_code || ''
    });
    startSalaryAuditSession({
      targetEmployeeId: emp.employee_id,
      action: 'Admin Viewed / Editing Payroll Data',
      docTitle: `Update Payroll Data (#${emp.employee_id})`
    });
  };

  const handleSavePayrollEdit = async (e) => {
    e.preventDefault();
    if (!editingPayrollEmp) return;
    const res = await fetch(`/api/admin/payroll/data/${editingPayrollEmp.employee_id}`, {
      method: 'PUT',
      headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(payrollForm)
    });
    const data = await res.json();
    if (!res.ok) {
      setBannerMsg({ type: 'error', text: data.error || 'Failed to update payroll data.' });
      return;
    }
    setBannerMsg({ type: 'success', text: `Payroll structure updated for ${editingPayrollEmp.name} (#${editingPayrollEmp.employee_id}). Action audited.` });
    setEditingPayrollEmp(null);
    fetchPayrollData();
    fetchSalaryStatement(payrollMonth);
    fetchDashboardCharts();
    startSalaryAuditSession({
      targetEmployeeId: 'ALL_EMPLOYEES',
      action: 'Admin Viewed Update Payroll Data',
      docTitle: 'All Employee Salary Structures'
    });
  };

  const handleProcessPayroll = async () => {
    setProcessingPayroll(true);
    setBannerMsg({ type: '', text: '' });
    try {
      const res = await fetch('/api/admin/payroll/process', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ month: payrollMonth })
      });
      const data = await res.json();
      if (!res.ok) {
        setBannerMsg({ type: 'error', text: data.error || 'Failed to process payroll.' });
        return;
      }
      setBannerMsg({
        type: 'success',
        text: `Payroll processed for ${payrollMonth} (${data.run.employee_count} employees, Total Net Pay: ₹${data.run.total_net.toLocaleString('en-IN')}).`
      });
      fetchSalaryStatement(payrollMonth);
      fetchDashboardCharts();
      fetch('/api/salary/audit/start', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetEmployeeId: 'ALL_EMPLOYEES',
          action: 'Admin Executed Payroll Run',
          docTitle: `Process Payroll (${payrollMonth})`
        })
      }).then(() => fetchAllAdminData()).catch(() => {});
    } finally {
      setProcessingPayroll(false);
    }
  };

  const handleDownloadStatementCsv = () => {
    if (!statementData?.rows?.length) return;
    fetch('/api/salary/audit/start', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        targetEmployeeId: 'ALL_EMPLOYEES',
        action: 'Admin Downloaded Salary Statement CSV',
        docTitle: `Salary Statement (${payrollMonth})`
      })
    }).then(() => fetchAllAdminData()).catch(() => {});

    const headers = ['Employee ID', 'Name', 'Company', 'Department', 'Month', 'Paid Days', 'LOP Days', 'Basic', 'HRA', 'Special Allowance', 'Gross Pay', 'PF', 'TDS/PT', 'Total Deduction', 'Net Pay', 'Status'];
    const lines = [
      headers.join(','),
      ...statementData.rows.map(r =>
        [
          r.employee_id, `"${r.name}"`, `"${r.company}"`, `"${r.department}"`, r.month,
          r.paid_days, r.lop_days, r.basic, r.hra, r.special_allowance, r.gross_pay,
          r.pf_deduction, r.tds_pt, r.total_deduction, r.net_pay, `"${r.status}"`
        ].join(',')
      )
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `SteadyRabbit_Salary_Statement_${payrollMonth}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // ================= SALARY INSPECTION WITH TRACKER =================
  const handleStartInspectSalary = async (empId) => {
    if (!empId) return;
    await startSalaryAuditSession({
      targetEmployeeId: empId,
      action: 'Admin Inspected Salary Data',
      docTitle: 'Salary Records & Payslips'
    });

    const empObj = employees.find(e => e.employee_id === empId);
    setInspectingEmp(empObj || { employee_id: empId, name: empId });

    try {
      const docsRes = await fetch(`/api/salary/employee/${empId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const docsData = await docsRes.json();
      setInspectDocs(docsData.docs || []);
    } catch (err) {
      console.error(err);
    }
  };

  const formatDuration = (secs) => {
    const s = Number(secs) || 0;
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return m > 0 ? `${m}m ${rem}s` : `${rem}s`;
  };

  const formatWorkHrs = (secs) => {
    if (!secs) return '--';
    const h = String(Math.floor(secs / 3600)).padStart(2, '0');
    const m = String(Math.floor((secs % 3600) / 60)).padStart(2, '0');
    return `${h}:${m} hrs`;
  };

  const getGreeting = () => {
    const hr = new Date().getHours();
    if (hr < 12) return 'Good Morning';
    if (hr < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  const filteredActivity = activityList.filter(item => {
    const matchSearch = item.name.toLowerCase().includes(activitySearch.toLowerCase()) ||
                        item.employee_id.toLowerCase().includes(activitySearch.toLowerCase());
    const matchCompany = activityCompanyFilter === 'All' || item.company === activityCompanyFilter;
    const matchStatus =
      activityStatusFilter === 'All' ||
      (activityStatusFilter === 'Present' && item.activity_status.startsWith('Present') || activityStatusFilter === 'Present' && item.activity_status.startsWith('Signed In')) ||
      (activityStatusFilter === 'Late In' && item.is_late_in) ||
      (activityStatusFilter === 'Absent' && item.activity_status.includes('Absent')) ||
      (activityStatusFilter === 'Leave' && item.activity_status.includes('Leave'));
    return matchSearch && matchCompany && matchStatus;
  });

  const activityStats = {
    total: activityList.length,
    present: activityList.filter(a => a.activity_status.startsWith('Present') || a.activity_status.startsWith('Signed In')).length,
    lateIn: activityList.filter(a => a.is_late_in).length,
    onLeave: activityList.filter(a => a.activity_status.includes('Leave')).length,
    absent: activityList.filter(a => a.activity_status.includes('Absent')).length
  };

  const sepFilteredEmployees = employees.filter(e => {
    const typeMatch = sepEmpFilterType === 'Current Employees'
      ? e.employment_status !== 'Separated'
      : e.employment_status === 'Separated';
    const textMatch = !sepSearchText ||
      e.name.toLowerCase().includes(sepSearchText.toLowerCase()) ||
      e.employee_id.toLowerCase().includes(sepSearchText.toLowerCase());
    return typeMatch && textMatch;
  });

  return (
    <div className="admin-portal-root">
      {/* Top greytHR Admin Navigation Bar */}
      <header className="admin-topbar">
        <div className="admin-topbar-left">
          <img
            src="/steadyrabbit-logo.png"
            alt="SteadyRabbit"
            className="admin-topbar-logo"
            onClick={() => setActiveTab('welcome')}
          />
          <nav className="admin-top-nav">
            <button
              className={`admin-nav-pill ${activeTab === 'welcome' ? 'active' : ''}`}
              onClick={() => { stopSalaryInspection(); setActiveTab('welcome'); }}
            >
              Welcome
            </button>
            <button
              className={`admin-nav-pill ${activeTab === 'dashboard' ? 'active' : ''}`}
              onClick={() => { stopSalaryInspection(); setActiveTab('dashboard'); }}
            >
              Dashboard
            </button>
            <button
              className={`admin-nav-pill ${activeTab === 'employee-overview' ? 'active' : ''}`}
              onClick={() => { stopSalaryInspection(); setActiveTab('employee-overview'); }}
            >
              Employee Overview
            </button>
            <button
              className={`admin-nav-pill ${activeTab === 'leave-overview' ? 'active' : ''}`}
              onClick={() => { stopSalaryInspection(); setActiveTab('leave-overview'); }}
            >
              Leave Overview
            </button>
            <button
              className={`admin-nav-pill ${activeTab === 'add-employee' ? 'active' : ''}`}
              onClick={() => { stopSalaryInspection(); setActiveTab('add-employee'); }}
            >
              Add Employee
            </button>
            <button
              className={`admin-nav-pill ${activeTab === 'separation' ? 'active' : ''}`}
              onClick={() => { stopSalaryInspection(); setActiveTab('separation'); }}
            >
              Separation
            </button>
            <button
              className={`admin-nav-pill ${activeTab === 'activity' ? 'active' : ''}`}
              onClick={() => { stopSalaryInspection(); setActiveTab('activity'); }}
            >
              Employee Activity
              {regularizationAlerts.length > 0 && (
                <span className="nav-alert-count">{regularizationAlerts.length}</span>
              )}
            </button>
            <button
              className={`admin-nav-pill ${activeTab === 'process-payroll' ? 'active' : ''}`}
              onClick={() => { stopSalaryInspection(); setActiveTab('process-payroll'); }}
            >
              Process Payroll
            </button>
            <button
              className={`admin-nav-pill ${activeTab === 'update-payroll' ? 'active' : ''}`}
              onClick={() => { stopSalaryInspection(); setActiveTab('update-payroll'); }}
            >
              Update Payroll Data
            </button>
            <button
              className={`admin-nav-pill ${activeTab === 'salary-statement' ? 'active' : ''}`}
              onClick={() => { stopSalaryInspection(); setActiveTab('salary-statement'); }}
            >
              Salary Statement
            </button>
            <button
              className={`admin-nav-pill ${activeTab === 'salary-tracker' ? 'active' : ''}`}
              onClick={() => setActiveTab('salary-tracker')}
            >
              Salary Tracker
            </button>
          </nav>
        </div>

        <div className="admin-topbar-right">
          <div className="admin-search-pill">
            <span>🔍</span>
            <input
              type="text"
              placeholder="Search Employee..."
              value={globalSearch}
              onChange={(e) => {
                setGlobalSearch(e.target.value);
                setActivitySearch(e.target.value);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') setActiveTab('activity');
              }}
            />
          </div>
          <button className="btn-back-ess" onClick={() => navigate('/')}>
            ← Back to ESS Portal
          </button>
          <button className="btn-admin-logout" title="Logout" onClick={() => { logout(); navigate('/login'); }}>
            ⏻
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="admin-main-body">
        {(activeTab === 'welcome' || activeTab === 'dashboard') && (
          <div className="welcome-dashboard-switcher-wrap">
            <div className="welcome-dashboard-switcher">
              <button
                type="button"
                className={`wd-pill ${activeTab === 'welcome' ? 'active' : ''}`}
                onClick={() => setActiveTab('welcome')}
              >
                Welcome
              </button>
              <button
                type="button"
                className={`wd-pill ${activeTab === 'dashboard' ? 'active' : ''}`}
                onClick={() => setActiveTab('dashboard')}
              >
                Dashboard
              </button>
            </div>
          </div>
        )}

        {bannerMsg.text && (
          <div className={`status-alert-box ${bannerMsg.type}`} style={{ marginBottom: '16px', maxWidth: '100%' }}>
            {bannerMsg.text}
          </div>
        )}

        {/* ==================== 1. WELCOME TAB (SCREENSHOT 1) ==================== */}
        {activeTab === 'welcome' && (
          <div className="admin-welcome-view">
            <div className="welcome-hero-row">
              <div>
                <h1 className="welcome-greeting">{getGreeting()}, {user?.name?.split(' ')[0]}!</h1>
                <p className="welcome-sub">Let&apos;s do great things together. 🚀 ☀️</p>
              </div>
              <div className="welcome-cityscape">🏙️🏢🏛️</div>
            </div>

            <div className="welcome-split-grid">
              <div className="welcome-left-col">
                <div className="admin-card-box">
                  <h3 className="admin-section-title">My Favourites</h3>
                  <div className="fav-tiles-row">
                    <div className="fav-tile tile-blue" onClick={() => setActiveTab('add-employee')}>
                      <div className="fav-icon">👤</div>
                      <span>Add Employee</span>
                    </div>
                    <div className="fav-tile tile-blue" onClick={() => setActiveTab('employee-overview')}>
                      <div className="fav-icon">👥</div>
                      <span>Employee Overview</span>
                    </div>
                    <div className="fav-tile tile-blue" onClick={() => setActiveTab('leave-overview')}>
                      <div className="fav-icon">📅</div>
                      <span>Leave Overview</span>
                    </div>
                    <div className="fav-tile tile-peach" onClick={() => setActiveTab('process-payroll')}>
                      <div className="fav-icon">🛢️</div>
                      <span>Process Payroll</span>
                    </div>
                    <div className="fav-tile tile-peach" onClick={() => setActiveTab('update-payroll')}>
                      <div className="fav-icon">🛢️</div>
                      <span>Update Payroll Data</span>
                    </div>
                    <div className="fav-tile tile-peach" onClick={() => setActiveTab('salary-statement')}>
                      <div className="fav-icon">🛢️</div>
                      <span>Salary statement for a month</span>
                    </div>
                    <div className="fav-tile tile-peach" onClick={() => setActiveTab('separation')}>
                      <div className="fav-icon">🚪</div>
                      <span>Employee Separation</span>
                    </div>
                    <div className="fav-tile tile-peach" onClick={() => setActiveTab('activity')}>
                      <div className="fav-icon">📊</div>
                      <span>Employee Activity</span>
                    </div>
                    <div className="fav-tile tile-peach" onClick={() => setActiveTab('salary-tracker')}>
                      <div className="fav-icon">👁️</div>
                      <span>Salary View Tracker</span>
                    </div>
                  </div>
                </div>

                <div className="admin-card-box" style={{ marginTop: '18px' }}>
                  <h3 className="admin-section-title">My Tasks</h3>
                  <div className="admin-task-row" onClick={() => setActiveTab('activity')}>
                    <div className="task-icon-box">🔔</div>
                    <div className="task-text-col">
                      <strong>Attendance Regularization &amp; Approvals</strong>
                      <p>
                        {regularizationAlerts.length} employee regularization alert(s) &amp; {pendingCount} pending approval(s).
                      </p>
                    </div>
                    <span className="task-monitor-link">Monitor →</span>
                  </div>
                </div>
              </div>

              <div className="welcome-right-col">
                <div className="admin-card-box">
                  <div className="admin-year-end-header">
                    <span className="ye-icon">🗂️</span>
                    <div>
                      <h3>Admin Overview</h3>
                      <p>{employees.length} total employees across companies</p>
                    </div>
                  </div>
                  <div className="ye-info-box">
                    <strong>Active Admins</strong>
                    <p>Navya Rastogi (#TN-0011) &amp; Vasundhra Panwar (#SR-0047)</p>
                  </div>
                  <div className="ye-info-box" style={{ marginTop: '10px' }}>
                    <strong>HR Auto-Mail Recipient</strong>
                    <p>hr@steadyrabbit.in (Onboarding &amp; Separation alerts)</p>
                  </div>
                </div>

                <div className="admin-card-box" style={{ marginTop: '14px' }}>
                  <h3 className="admin-section-title">Recent HR Mail Alerts (hr@steadyrabbit.in)</h3>
                  {emailLogs.length === 0 ? (
                    <p style={{ fontSize: '12px', color: '#7a869a', marginTop: '8px' }}>
                      No onboarding or separation emails triggered yet.
                    </p>
                  ) : (
                    <div className="hr-mail-logs-list">
                      {emailLogs.slice(0, 4).map(m => (
                        <div key={m.id} className="hr-mail-log-item">
                          <span className={`status-chip ${m.event_type === 'ONBOARDING' ? 'approved' : 'rejected'}`} style={{ fontSize: '10px' }}>
                            {m.event_type}
                          </span>
                          <div style={{ fontSize: '12px', fontWeight: '600', color: '#1e293b', marginTop: '4px' }}>
                            {m.subject}
                          </div>
                          <div style={{ fontSize: '11px', color: '#64748b' }}>
                            To: {m.to} · {new Date(m.sent_at).toLocaleString()}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==================== 2. ADD EMPLOYEE 4-STEP WIZARD ==================== */}
        {activeTab === 'add-employee' && (
          <div className="admin-wizard-container">
            {/* Stepper Progress Bar */}
            <div className="wizard-stepper-bar">
              {[
                { num: 1, label: 'BASIC INFORMATION' },
                { num: 2, label: 'EMPLOYEE POSITION' },
                { num: 3, label: 'STATUTORY INFO' },
                { num: 4, label: 'PAYMENT MODE' }
              ].map(st => (
                <div
                  key={st.num}
                  className={`stepper-node ${wizardStep === st.num ? 'current' : wizardStep > st.num ? 'completed' : ''}`}
                  onClick={() => setWizardStep(st.num)}
                >
                  <span className="step-dot">{wizardStep > st.num ? '✓' : st.num}</span>
                  <span className="step-label">{st.label}</span>
                </div>
              ))}
            </div>

            <form onSubmit={(e) => e.preventDefault()} className="wizard-form-card">
              {/* STEP 1: BASIC INFORMATION */}
              {wizardStep === 1 && (
                <div>
                  <h3 className="wizard-step-title">Step 1: Basic Information</h3>
                  <div className="wizard-two-col-grid">
                    <div className="w-col">
                      <div className="w-field-row">
                        <label>Employee Number Series</label>
                        <select value={empForm.series} onChange={(e) => setEmpForm({ ...empForm, series: e.target.value })}>
                          <option value="SR-">SR- (Steady Rabbit)</option>
                          <option value="TN-">TN- (Torno Solution)</option>
                          <option value="NM-">NM- (NowModernize)</option>
                          <option value="">Custom</option>
                        </select>
                      </div>
                      <div className="w-field-row">
                        <label>Employee No <span className="req">*</span></label>
                        <input
                          type="text"
                          placeholder="e.g. SR-0140"
                          value={empForm.employeeNo}
                          onChange={(e) => setEmpForm({ ...empForm, employeeNo: e.target.value.toUpperCase() })}
                          required
                        />
                      </div>
                      <div className="w-field-row">
                        <label>Name <span className="req">*</span></label>
                        <input
                          type="text"
                          placeholder="Full Name"
                          value={empForm.name}
                          onChange={(e) => setEmpForm({ ...empForm, name: e.target.value })}
                          required
                        />
                      </div>
                      <div className="w-field-row">
                        <label>Date Of Birth</label>
                        <input
                          type="date"
                          value={empForm.dob}
                          onChange={(e) => setEmpForm({ ...empForm, dob: e.target.value })}
                        />
                      </div>
                      <div className="w-field-row">
                        <label>Aadhaar Number</label>
                        <input
                          type="text"
                          placeholder="12-digit Aadhaar"
                          value={empForm.aadhaarNumber}
                          onChange={(e) => setEmpForm({ ...empForm, aadhaarNumber: e.target.value })}
                        />
                      </div>
                      <div className="w-field-row">
                        <label>Gender</label>
                        <div className="radio-inline-group">
                          {['Male', 'Female', 'Others'].map(g => (
                            <label key={g} className="radio-opt">
                              <input
                                type="radio"
                                name="gender"
                                checked={empForm.gender === g}
                                onChange={() => setEmpForm({ ...empForm, gender: g })}
                              /> {g}
                            </label>
                          ))}
                        </div>
                      </div>
                      <div className="w-field-row">
                        <label>Reporting Manager</label>
                        <select value={empForm.reportingManager} onChange={(e) => setEmpForm({ ...empForm, reportingManager: e.target.value })}>
                          <option>Navya Rastogi (#TN-0011)</option>
                          <option>Sachin Bansal (#SR-0032)</option>
                          <option>Vasundhra Panwar (#SR-0047)</option>
                          <option>Jaya Ahuja (#TN-0007)</option>
                        </select>
                      </div>
                      <div className="w-field-row">
                        <label>Status</label>
                        <select value={empForm.status} onChange={(e) => setEmpForm({ ...empForm, status: e.target.value })}>
                          <option value="Probation">Probation</option>
                          <option value="Confirmed">Confirmed</option>
                          <option value="Contract">Contract</option>
                        </select>
                      </div>
                      <div className="w-field-row">
                        <label>Date Of Joining</label>
                        <input
                          type="date"
                          value={empForm.dateOfJoining}
                          onChange={(e) => setEmpForm({ ...empForm, dateOfJoining: e.target.value })}
                        />
                      </div>
                      <div className="w-field-row">
                        <label>Referred By</label>
                        <select value={empForm.referredBy} onChange={(e) => setEmpForm({ ...empForm, referredBy: e.target.value })}>
                          <option value="">--Select--</option>
                          {employees.map(e => (
                            <option key={e.employee_id} value={e.name}>{e.name} (#{e.employee_id})</option>
                          ))}
                        </select>
                      </div>
                      <div className="w-field-row">
                        <label></label>
                        <label className="checkbox-opt">
                          <input
                            type="checkbox"
                            checked={empForm.allowSelfFill}
                            onChange={(e) => setEmpForm({ ...empForm, allowSelfFill: e.target.checked })}
                          /> Allow the employee to fill in their information
                        </label>
                      </div>
                    </div>

                    <div className="w-col">
                      <div className="w-field-row">
                        <label>Probation Period</label>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <input
                            type="number"
                            style={{ width: '90px' }}
                            value={empForm.probationPeriod}
                            onChange={(e) => setEmpForm({ ...empForm, probationPeriod: e.target.value })}
                          />
                          <span>Days</span>
                        </div>
                      </div>
                      <div className="w-field-row">
                        <label>Confirmation Date</label>
                        <input
                          type="date"
                          value={empForm.confirmationDate}
                          onChange={(e) => setEmpForm({ ...empForm, confirmationDate: e.target.value })}
                        />
                      </div>
                      <div className="w-field-row">
                        <label>Email</label>
                        <input
                          type="email"
                          placeholder="name@steadyrabbit.in"
                          value={empForm.email}
                          onChange={(e) => setEmpForm({ ...empForm, email: e.target.value })}
                        />
                      </div>
                      <div className="w-field-row">
                        <label>Mobile Number</label>
                        <input
                          type="text"
                          value={empForm.mobileNumber}
                          onChange={(e) => setEmpForm({ ...empForm, mobileNumber: e.target.value })}
                        />
                      </div>
                      <div className="w-field-row">
                        <label>Emergency Contact Name</label>
                        <input
                          type="text"
                          value={empForm.emergencyContactName}
                          onChange={(e) => setEmpForm({ ...empForm, emergencyContactName: e.target.value })}
                        />
                      </div>
                      <div className="w-field-row">
                        <label>Emergency Contact Number</label>
                        <input
                          type="text"
                          value={empForm.emergencyContactNumber}
                          onChange={(e) => setEmpForm({ ...empForm, emergencyContactNumber: e.target.value })}
                        />
                      </div>
                      <div className="w-field-row">
                        <label>Father&apos;s Name</label>
                        <input
                          type="text"
                          value={empForm.fatherName}
                          onChange={(e) => setEmpForm({ ...empForm, fatherName: e.target.value })}
                        />
                      </div>
                      <div className="w-field-row">
                        <label>Spouse Name</label>
                        <input
                          type="text"
                          value={empForm.spouseName}
                          onChange={(e) => setEmpForm({ ...empForm, spouseName: e.target.value })}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 2: EMPLOYEE POSITION (ALL EXACT FIELDS FROM PROMPT) */}
              {wizardStep === 2 && (
                <div>
                  <h3 className="wizard-step-title">Step 2: Employee Position</h3>
                  <p className="pane-desc">Company, Location, and Attendance Scheme are mandatory fields (*).</p>
                  <div className="position-fields-grid">
                    <div className="pos-field">
                      <label>Company <span className="req">*</span></label>
                      <select value={empForm.company} onChange={(e) => setEmpForm({ ...empForm, company: e.target.value })} required>
                        <option value="">Select Company</option>
                        <option value="Torno Solution">Torno Solution</option>
                        <option value="Steady Rabbit">Steady Rabbit</option>
                        <option value="NowModernize">NowModernize</option>
                      </select>
                    </div>

                    <div className="pos-field">
                      <label>Location <span className="req">*</span></label>
                      <select value={empForm.location} onChange={(e) => setEmpForm({ ...empForm, location: e.target.value })} required>
                        <option value="">Select Location</option>
                        <option value="Delhi">Delhi</option>
                        <option value="Noida">Noida</option>
                        <option value="Ghaziabad">Ghaziabad</option>
                        <option value="Gurgaon">Gurgaon</option>
                        <option value="Hyderabad">Hyderabad</option>
                        <option value="Bengaluru">Bengaluru</option>
                        <option value="Mumbai">Mumbai</option>
                        <option value="Pune">Pune</option>
                        <option value="Chennai">Chennai</option>
                        <option value="Kolkata">Kolkata</option>
                        <option value="Remote">Remote</option>
                      </select>
                    </div>

                    <div className="pos-field">
                      <label>Attendance scheme <span className="req">*</span></label>
                      <select value={empForm.attendanceScheme} onChange={(e) => setEmpForm({ ...empForm, attendanceScheme: e.target.value })} required>
                        <option value="">Select Attendance scheme</option>
                        <option value="10:00 AM to 07:00 PM (GEN1)">10:00 AM to 07:00 PM (GEN1)</option>
                        <option value="09:30 AM to 06:30 PM (GEN2)">09:30 AM to 06:30 PM (GEN2)</option>
                        <option value="09:00 AM to 06:00 PM (EARLY)">09:00 AM to 06:00 PM (EARLY)</option>
                        <option value="11:00 AM to 08:00 PM (FLEX)">11:00 AM to 08:00 PM (FLEX)</option>
                        <option value="Rotational Shift (ROT)">Rotational Shift (ROT)</option>
                        <option value="Remote / Flexible Scheme">Remote / Flexible Scheme</option>
                      </select>
                    </div>

                    <div className="pos-field">
                      <label>Division</label>
                      <select value={empForm.division} onChange={(e) => setEmpForm({ ...empForm, division: e.target.value })}>
                        <option value="">Select Division</option>
                        <option value="Technology">Technology</option>
                        <option value="Operations">Operations</option>
                        <option value="Marketing & Growth">Marketing &amp; Growth</option>
                        <option value="HR & Admin">HR &amp; Admin</option>
                        <option value="Finance">Finance</option>
                        <option value="Sales">Sales</option>
                      </select>
                    </div>

                    <div className="pos-field">
                      <label>Cost Center</label>
                      <select value={empForm.costCenter} onChange={(e) => setEmpForm({ ...empForm, costCenter: e.target.value })}>
                        <option value="">Select Cost Center</option>
                        <option value="CC-TECH-01">CC-TECH-01</option>
                        <option value="CC-OPS-02">CC-OPS-02</option>
                        <option value="CC-MKT-03">CC-MKT-03</option>
                        <option value="CC-HR-04">CC-HR-04</option>
                        <option value="CC-FIN-05">CC-FIN-05</option>
                      </select>
                    </div>

                    <div className="pos-field">
                      <label>Grade</label>
                      <select value={empForm.grade} onChange={(e) => setEmpForm({ ...empForm, grade: e.target.value })}>
                        <option value="">Select Grade</option>
                        <option value="G1 - Intern / Trainee">G1 - Intern / Trainee</option>
                        <option value="G2 - Associate">G2 - Associate</option>
                        <option value="G3 - Engineer / Specialist">G3 - Engineer / Specialist</option>
                        <option value="G4 - Senior / Lead">G4 - Senior / Lead</option>
                        <option value="G5 - Manager">G5 - Manager</option>
                        <option value="G6 - Leadership">G6 - Leadership</option>
                      </select>
                    </div>

                    <div className="pos-field">
                      <label>Designation</label>
                      <select value={empForm.designation} onChange={(e) => setEmpForm({ ...empForm, designation: e.target.value })}>
                        <option value="">Select Designation</option>
                        <option value="Software Associate">Software Associate</option>
                        <option value="Software Engineer">Software Engineer</option>
                        <option value="Senior Software Engineer">Senior Software Engineer</option>
                        <option value="Tech Lead">Tech Lead</option>
                        <option value="Devops Engineer">Devops Engineer</option>
                        <option value="Data Engineer">Data Engineer</option>
                        <option value="Quality Engineer">Quality Engineer</option>
                        <option value="Marketing Manager">Marketing Manager</option>
                        <option value="HR Executive">HR Executive</option>
                        <option value="HR Head">HR Head</option>
                        <option value="Accounts Head">Accounts Head</option>
                      </select>
                    </div>

                    <div className="pos-field">
                      <label>Department</label>
                      <select value={empForm.department} onChange={(e) => setEmpForm({ ...empForm, department: e.target.value })}>
                        <option value="">Select Department</option>
                        <option value="Engineering & Product">Engineering &amp; Product</option>
                        <option value="Human Resources">Human Resources</option>
                        <option value="Marketing">Marketing</option>
                        <option value="Finance">Finance</option>
                        <option value="Operations">Operations</option>
                        <option value="Leadership">Leadership</option>
                      </select>
                    </div>

                    <div className="pos-field">
                      <label>Vendor or Client Name_Company Name</label>
                      <input type="text" placeholder="Enter Vendor or Client Company Name" value={empForm.vendorOrClientName} onChange={(e) => setEmpForm({ ...empForm, vendorOrClientName: e.target.value })} />
                    </div>

                    <div className="pos-field">
                      <label>Contact Person Name</label>
                      <input type="text" placeholder="Enter Contact Person Name" value={empForm.contactPersonName} onChange={(e) => setEmpForm({ ...empForm, contactPersonName: e.target.value })} />
                    </div>

                    <div className="pos-field">
                      <label>Designation of Contact Person</label>
                      <input type="text" placeholder="Enter Designation" value={empForm.contactPersonDesignation} onChange={(e) => setEmpForm({ ...empForm, contactPersonDesignation: e.target.value })} />
                    </div>

                    <div className="pos-field">
                      <label>Phone Number</label>
                      <input type="text" placeholder="Enter Phone Number" value={empForm.phoneNumber} onChange={(e) => setEmpForm({ ...empForm, phoneNumber: e.target.value })} />
                    </div>

                    <div className="pos-field">
                      <label>Email Address</label>
                      <input type="email" placeholder="Enter Email Address" value={empForm.emailAddress} onChange={(e) => setEmpForm({ ...empForm, emailAddress: e.target.value })} />
                    </div>

                    <div className="pos-field">
                      <label>Registered Office Address</label>
                      <input type="text" placeholder="Enter Registered Office Address" value={empForm.registeredOfficeAddress} onChange={(e) => setEmpForm({ ...empForm, registeredOfficeAddress: e.target.value })} />
                    </div>

                    <div className="pos-field">
                      <label>Vendor Bank</label>
                      <input type="text" placeholder="Enter Vendor Bank" value={empForm.vendorBank} onChange={(e) => setEmpForm({ ...empForm, vendorBank: e.target.value })} />
                    </div>

                    <div className="pos-field">
                      <label>Vendor Account Holder Name</label>
                      <input type="text" placeholder="Enter Vendor Account Holder Name" value={empForm.vendorAccountHolderName} onChange={(e) => setEmpForm({ ...empForm, vendorAccountHolderName: e.target.value })} />
                    </div>

                    <div className="pos-field">
                      <label>Vendor IFSC Code</label>
                      <input type="text" placeholder="Enter Vendor IFSC Code" value={empForm.vendorIfscCode} onChange={(e) => setEmpForm({ ...empForm, vendorIfscCode: e.target.value })} />
                    </div>

                    <div className="pos-field">
                      <label>Client Bank</label>
                      <input type="text" placeholder="Enter Client Bank" value={empForm.clientBank} onChange={(e) => setEmpForm({ ...empForm, clientBank: e.target.value })} />
                    </div>

                    <div className="pos-field">
                      <label>Client Details</label>
                      <input type="text" placeholder="Enter Client Details" value={empForm.clientDetails} onChange={(e) => setEmpForm({ ...empForm, clientDetails: e.target.value })} />
                    </div>

                    <div className="pos-field">
                      <label>Client Account Holder Name</label>
                      <input type="text" placeholder="Enter Client Account Holder Name" value={empForm.clientAccountHolderName} onChange={(e) => setEmpForm({ ...empForm, clientAccountHolderName: e.target.value })} />
                    </div>

                    <div className="pos-field">
                      <label>Client IFSC Code</label>
                      <input type="text" placeholder="Enter Client IFSC Code" value={empForm.clientIfscCode} onChange={(e) => setEmpForm({ ...empForm, clientIfscCode: e.target.value })} />
                    </div>

                    <div className="pos-field">
                      <label>SWIFT</label>
                      <input type="text" placeholder="Enter SWIFT Code" value={empForm.swift} onChange={(e) => setEmpForm({ ...empForm, swift: e.target.value })} />
                    </div>

                    <div className="pos-field">
                      <label>Registration and Legal Details</label>
                      <input type="text" placeholder="Enter Registration & Legal Details" value={empForm.registrationLegalDetails} onChange={(e) => setEmpForm({ ...empForm, registrationLegalDetails: e.target.value })} />
                    </div>

                    <div className="pos-field">
                      <label>PAN Number</label>
                      <input type="text" placeholder="Enter PAN Number" value={empForm.positionPanNumber} onChange={(e) => setEmpForm({ ...empForm, positionPanNumber: e.target.value })} />
                    </div>

                    <div className="pos-field">
                      <label>GST Number</label>
                      <input type="text" placeholder="Enter GST Number" value={empForm.gstNumber} onChange={(e) => setEmpForm({ ...empForm, gstNumber: e.target.value })} />
                    </div>

                    <div className="pos-field">
                      <label>TAN Number_if applicable</label>
                      <input type="text" placeholder="Enter TAN Number" value={empForm.tanNumber} onChange={(e) => setEmpForm({ ...empForm, tanNumber: e.target.value })} />
                    </div>

                    <div className="pos-field">
                      <label>MSME Registration Number_if applicable</label>
                      <input type="text" placeholder="Enter MSME Number" value={empForm.msmeNumber} onChange={(e) => setEmpForm({ ...empForm, msmeNumber: e.target.value })} />
                    </div>

                    <div className="pos-field">
                      <label>CIN Number_if applicable</label>
                      <input type="text" placeholder="Enter CIN Number" value={empForm.cinNumber} onChange={(e) => setEmpForm({ ...empForm, cinNumber: e.target.value })} />
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 3: STATUTORY INFO (SCREENSHOT 3) */}
              {wizardStep === 3 && (
                <div>
                  <h3 className="wizard-step-title">Step 3: Statutory Info</h3>
                  <div className="statutory-form-wrap">
                    <div className="w-field-row" style={{ maxWidth: '420px' }}>
                      <label>PAN Number</label>
                      <input
                        type="text"
                        placeholder="ABCDE1234F"
                        value={empForm.statutoryPanNumber}
                        onChange={(e) => setEmpForm({ ...empForm, statutoryPanNumber: e.target.value.toUpperCase() })}
                      />
                    </div>

                    <div className="statutory-checkboxes-row">
                      <label className="checkbox-opt">
                        <input type="checkbox" checked={empForm.includePf} onChange={(e) => setEmpForm({ ...empForm, includePf: e.target.checked })} /> Include PF
                      </label>
                      <label className="checkbox-opt">
                        <input type="checkbox" checked={empForm.includeEsi} onChange={(e) => setEmpForm({ ...empForm, includeEsi: e.target.checked })} /> Include ESI
                      </label>
                      <label className="checkbox-opt">
                        <input type="checkbox" checked={empForm.includeLwf} onChange={(e) => setEmpForm({ ...empForm, includeLwf: e.target.checked })} /> Include LWF
                      </label>
                    </div>

                    <div className="w-field-row" style={{ maxWidth: '500px' }}>
                      <label>PF Number</label>
                      <div>
                        <input
                          type="text"
                          placeholder="HR/FBD/0003256/000/0000125"
                          value={empForm.pfNumber}
                          onChange={(e) => setEmpForm({ ...empForm, pfNumber: e.target.value })}
                        />
                        <div style={{ fontSize: '11px', color: '#7a869a', marginTop: '4px' }}>
                          Format: (Region Code/Office Code/Est Code/Extn No/Member Acc No) Example HR/FBD/0003256/000/0000125
                        </div>
                      </div>
                    </div>

                    <div className="w-field-row" style={{ maxWidth: '420px' }}>
                      <label>UAN Number</label>
                      <input
                        type="text"
                        placeholder="12-digit UAN"
                        value={empForm.uanNumber}
                        onChange={(e) => setEmpForm({ ...empForm, uanNumber: e.target.value })}
                      />
                    </div>

                    <div className="w-field-row">
                      <label>PF Excess Contribution</label>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        <label className="radio-opt">
                          <input
                            type="radio"
                            name="pfExcess"
                            checked={empForm.pfExcessContribution.includes('within') || empForm.pfExcessContribution.includes('with in')}
                            onChange={() => setEmpForm({ ...empForm, pfExcessContribution: 'Employee & Employer contribution - 12% with in wage ceiling (Max Rs.1800)' })}
                          /> Employee &amp; Employer contribution - 12% with in wage ceiling (Max Rs.1800)
                        </label>
                        <label className="radio-opt">
                          <input
                            type="radio"
                            name="pfExcess"
                            checked={empForm.pfExcessContribution.includes('over and above')}
                            onChange={() => setEmpForm({ ...empForm, pfExcessContribution: 'Employee contribution - 12% over and above wage ceiling (In excess to Rs.1800)' })}
                          /> Employee contribution - 12% over and above wage ceiling (In excess to Rs.1800)
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 4: PAYMENT MODE (SCREENSHOTS 4 & 5) */}
              {wizardStep === 4 && (
                <div>
                  <h3 className="wizard-step-title">Step 4: Payment Mode</h3>
                  <div className="statutory-form-wrap" style={{ maxWidth: '520px' }}>
                    <div className="w-field-row">
                      <label>Payment Type</label>
                      <select value={empForm.paymentType} onChange={(e) => setEmpForm({ ...empForm, paymentType: e.target.value })}>
                        <option value="">--Select--</option>
                        <option value="Cash">Cash</option>
                        <option value="Bank Transfer">Bank Transfer</option>
                        <option value="Cheque">Cheque</option>
                        <option value="Demand Draft">Demand Draft</option>
                      </select>
                    </div>

                    {empForm.paymentType === 'Bank Transfer' && (
                      <>
                        <div className="w-field-row">
                          <label>Bank Name</label>
                          <input type="text" placeholder="e.g. HDFC Bank" value={empForm.bankName} onChange={(e) => setEmpForm({ ...empForm, bankName: e.target.value })} />
                        </div>
                        <div className="w-field-row">
                          <label>Account Number</label>
                          <input type="text" placeholder="Bank Account No." value={empForm.accountNumber} onChange={(e) => setEmpForm({ ...empForm, accountNumber: e.target.value })} />
                        </div>
                        <div className="w-field-row">
                          <label>IFSC Code</label>
                          <input type="text" placeholder="e.g. HDFC0001234" value={empForm.ifscCode} onChange={(e) => setEmpForm({ ...empForm, ifscCode: e.target.value.toUpperCase() })} />
                        </div>
                      </>
                    )}
                  </div>
                </div>
              )}

              {/* Wizard Footer Buttons */}
              <div className="wizard-bottom-bar">
                <button
                  type="button"
                  className="btn-wizard-outline"
                  disabled={wizardStep === 1}
                  onClick={() => setWizardStep(s => Math.max(1, s - 1))}
                >
                  ← Previous
                </button>

                {wizardStep < 4 ? (
                  <button
                    key="wizard-next-btn"
                    type="button"
                    className="btn-wizard-primary"
                    onClick={handleNextStep}
                  >
                    Next →
                  </button>
                ) : (
                  <button
                    key="wizard-save-btn"
                    type="button"
                    className="btn-wizard-save"
                    disabled={savingEmp}
                    onClick={handleSaveEmployee}
                  >
                    {savingEmp ? 'Saving Employee...' : '✓ Save Employee'}
                  </button>
                )}

                <button
                  type="button"
                  className="btn-wizard-outline"
                  onClick={() => { setEmpForm(initialEmpForm); setWizardStep(1); setActiveTab('welcome'); }}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ==================== 3. SEPARATION PAGE (SCREENSHOT 6) ==================== */}
        {activeTab === 'separation' && (
          <div className="admin-separation-view">
            <div className="sep-breadcrumb">Home &gt; Employee &gt; Separation</div>

            {!hideSepHelp && (
              <div className="sep-help-banner">
                <span>
                  View and update the <strong>Separation Details</strong> of an employee on the <strong>Separation</strong> page. Depending on the <strong>Separation Mode</strong>, the captured information varies.
                </span>
                <button type="button" className="banner-hide-link" onClick={() => setHideSepHelp(true)}>Hide Help</button>
              </div>
            )}

            <div className="admin-card-box sep-search-card">
              <div className="sep-search-left">
                <h3>Start searching to see specific employee details here</h3>
                <div className="sep-filter-row">
                  <label>Employee Type:</label>
                  <select value={sepEmpFilterType} onChange={(e) => setSepEmpFilterType(e.target.value)}>
                    <option>Current Employees</option>
                    <option>Separated Employees</option>
                  </select>
                </div>

                <div className="sep-emp-picker-row">
                  <label>Search Employee</label>
                  <div className="sep-picker-controls">
                    <input
                      type="text"
                      placeholder="Filter by Name or ID..."
                      value={sepSearchText}
                      onChange={(e) => setSepSearchText(e.target.value)}
                      className="reg-input"
                      style={{ maxWidth: '240px' }}
                    />
                    <select
                      value={selectedSepEmp?.employee_id || ''}
                      onChange={(e) => {
                        const found = employees.find(emp => emp.employee_id === e.target.value);
                        setSelectedSepEmp(found || null);
                      }}
                      className="reg-select"
                      style={{ maxWidth: '280px' }}
                    >
                      <option value="">-- Select Employee --</option>
                      {sepFilteredEmployees.map(emp => (
                        <option key={emp.employee_id} value={emp.employee_id}>
                          {emp.name} (#{emp.employee_id})
                        </option>
                      ))}
                    </select>
                  </div>

                  {selectedSepEmp && (
                    <div className="selected-emp-chip-pill">
                      <span className="chip-av">{selectedSepEmp.name.charAt(0)}</span>
                      <div>
                        <strong>{selectedSepEmp.name}</strong>
                        <div style={{ fontSize: '11px', color: '#6b778c' }}>#{selectedSepEmp.employee_id} · {selectedSepEmp.employment_status}</div>
                      </div>
                      <button type="button" onClick={() => setSelectedSepEmp(null)}>✕</button>
                    </div>
                  )}
                </div>
              </div>
              <div className="sep-search-illus">🔭</div>
            </div>

            <div className="admin-card-box" style={{ marginTop: '18px' }}>
              <h3 className="sep-resignation-title">Resignation Status</h3>

              <form onSubmit={handleSaveSeparation} className="profile-edit-form-grid" style={{ maxWidth: '780px', marginTop: '14px' }}>
                <div className="edit-field">
                  <label>Separation Mode <span className="req">*</span></label>
                  <select
                    value={sepForm.separationMode}
                    onChange={(e) => setSepForm({ ...sepForm, separationMode: e.target.value })}
                    className="reg-select"
                    required
                  >
                    <option value="">Select</option>
                    <option value="Resignation">Resignation</option>
                    <option value="Termination">Termination</option>
                    <option value="Retirement">Retirement</option>
                    <option value="Absconding">Absconding</option>
                    <option value="Contract End">Contract End</option>
                    <option value="Mutual Separation">Mutual Separation</option>
                  </select>
                </div>

                <div className="edit-field">
                  <label>Reason for Leaving <span className="req">*</span></label>
                  <select
                    value={sepForm.reason}
                    onChange={(e) => setSepForm({ ...sepForm, reason: e.target.value })}
                    className="reg-select"
                    required
                  >
                    <option value="">Select Reason</option>
                    <option value="Better Opportunity">Better Opportunity</option>
                    <option value="Higher Studies">Higher Studies</option>
                    <option value="Relocation">Relocation</option>
                    <option value="Personal / Family Reasons">Personal / Family Reasons</option>
                    <option value="Health Reasons">Health Reasons</option>
                    <option value="Career Change">Career Change</option>
                    <option value="Compensation">Compensation</option>
                    <option value="Performance / Policy">Performance / Policy</option>
                    <option value="Contract Completion">Contract Completion</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div className="edit-field">
                  <label>Resignation Submitted Date</label>
                  <input
                    type="date"
                    value={sepForm.resignationDate}
                    onChange={(e) => setSepForm({ ...sepForm, resignationDate: e.target.value })}
                  />
                </div>

                <div className="edit-field">
                  <label>Last Working Day (LWD)</label>
                  <input
                    type="date"
                    value={sepForm.lastWorkingDay}
                    onChange={(e) => setSepForm({ ...sepForm, lastWorkingDay: e.target.value })}
                  />
                </div>

                <div className="edit-field">
                  <label>Notice Period (Days)</label>
                  <input
                    type="number"
                    value={sepForm.noticePeriod}
                    onChange={(e) => setSepForm({ ...sepForm, noticePeriod: e.target.value })}
                  />
                </div>

                <div className="edit-field" style={{ justifyContent: 'center' }}>
                  <label className="checkbox-opt" style={{ marginTop: '18px' }}>
                    <input
                      type="checkbox"
                      checked={sepForm.exitInterviewDone}
                      onChange={(e) => setSepForm({ ...sepForm, exitInterviewDone: e.target.checked })}
                    /> Exit Interview Completed
                  </label>
                </div>

                <div className="edit-field" style={{ gridColumn: '1 / -1' }}>
                  <label>Remarks / Handover Notes</label>
                  <textarea
                    rows={2}
                    value={sepForm.remarks}
                    onChange={(e) => setSepForm({ ...sepForm, remarks: e.target.value })}
                    className="reg-textarea"
                    placeholder="Enter exit remarks, asset clearance or handover status..."
                  />
                </div>

                <div style={{ gridColumn: '1 / -1' }}>
                  <button type="submit" className="greythr-blue-btn">
                    Save Separation Details
                  </button>
                </div>
              </form>
            </div>

            {separations.length > 0 && (
              <div className="admin-card-box" style={{ marginTop: '18px' }}>
                <h3 className="admin-section-title">Separated Employees ({separations.length})</h3>
                <table className="leave-data-table" style={{ marginTop: '12px' }}>
                  <thead>
                    <tr>
                      <th>Employee</th>
                      <th>Mode</th>
                      <th>Reason</th>
                      <th>Resignation Date</th>
                      <th>Last Working Day</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {separations.map(s => (
                      <tr key={s.id}>
                        <td><strong>{s.employee_name}</strong> (#{s.employee_id})</td>
                        <td><span className="status-chip rejected">{s.separation_mode}</span></td>
                        <td>{s.reason}</td>
                        <td>{s.resignation_date}</td>
                        <td>{s.last_working_day}</td>
                        <td>
                          <button className="btn-mini-approve" onClick={() => handleReactivate(s.employee_id)}>
                            Re-activate
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* ==================== 4. EMPLOYEE ACTIVITY VIEW (10 AM - 7 PM DAILY + FULL MONTH + REQUESTED REGULARIZATIONS) ==================== */}
        {activeTab === 'activity' && (() => {
          const renderShiftBar = (emp) => {
            const START = 10 * 60; // 10:00 AM
            const END = 19 * 60;   // 7:00 PM
            const SPAN = END - START;
            const inM = emp.sign_in_mins;
            const outM = emp.sign_out_mins;

            if (!emp.sign_in) {
              const isLeave = emp.activity_status.includes('Leave');
              const isOff = emp.activity_status.includes('Off') || emp.activity_status.includes('Holiday');
              return (
                <div className="shift-timeline-wrap">
                  <div className="shift-timeline-track">
                    <div
                      className={`shift-timeline-fill ${isLeave ? 'fill-leave' : isOff ? 'fill-off' : 'fill-absent'}`}
                      style={{ left: '0%', width: isLeave || isOff ? '100%' : '0%' }}
                    />
                  </div>
                  <div className="shift-timeline-labels">
                    <span>10:00 AM</span>
                    <span>{emp.activity_status}</span>
                    <span>07:00 PM</span>
                  </div>
                </div>
              );
            }

            const clampedIn = Math.max(START, Math.min(END, inM ?? START));
            const clampedOut = outM ? Math.max(clampedIn, Math.min(END, outM)) : END;
            const leftPct = Math.round(((clampedIn - START) / SPAN) * 100);
            const widthPct = Math.max(6, Math.round(((clampedOut - clampedIn) / SPAN) * 100));

            return (
              <div className="shift-timeline-wrap">
                <div className="shift-timeline-track">
                  <div
                    className={`shift-timeline-fill ${emp.is_late_in ? 'fill-late' : 'fill-present'}`}
                    style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                  />
                </div>
                <div className="shift-timeline-labels">
                  <span>{emp.sign_in}</span>
                  <span>{emp.sign_out || 'Active'}</span>
                </div>
              </div>
            );
          };

          return (
          <div className="admin-activity-view">
            <div className="reg-top-bar" style={{ flexWrap: 'wrap', gap: '12px' }}>
              <div className="reg-title-tag">
                <span className="purple-indicator-square"></span>
                <h2>Employee Activity — Daily (10:00 AM – 07:00 PM) &amp; Monthly Attendance</h2>
              </div>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
                <div className="welcome-dashboard-switcher" style={{ margin: 0 }}>
                  <button
                    type="button"
                    className={`wd-pill ${activityViewMode === 'daily' ? 'active' : ''}`}
                    onClick={() => setActivityViewMode('daily')}
                  >
                    Daily 10 AM–7 PM ({activityDate})
                  </button>
                  <button
                    type="button"
                    className={`wd-pill ${activityViewMode === 'monthly' ? 'active' : ''}`}
                    onClick={() => setActivityViewMode('monthly')}
                  >
                    Full Month ({activityMonth})
                  </button>
                </div>
                <label style={{ fontSize: '12px', fontWeight: '600', color: '#5e6c84' }}>Day:</label>
                <input
                  type="date"
                  value={activityDate}
                  onChange={(e) => {
                    setActivityDate(e.target.value);
                    if (e.target.value) setActivityMonth(e.target.value.slice(0, 7));
                  }}
                  className="greythr-date-input"
                  style={{ width: '150px' }}
                />
                <label style={{ fontSize: '12px', fontWeight: '600', color: '#5e6c84' }}>Month:</label>
                <input
                  type="month"
                  value={activityMonth}
                  onChange={(e) => setActivityMonth(e.target.value)}
                  className="greythr-date-input"
                  style={{ width: '145px' }}
                />
              </div>
            </div>

            {/* Admin Regularization Request Notification Banner (Only Submitted Requests) */}
            {regularizationAlerts.length > 0 && (
              <div className="reg-admin-notif-card">
                <div className="reg-notif-header">
                  <strong>🔔 Submitted Regularization Requests ({regularizationAlerts.length})</strong>
                  <span>Requests submitted by employees (synced 1:1 with ESS To Do &amp; Review)</span>
                </div>
                <div className="reg-notif-list">
                  {regularizationAlerts.map((al, idx) => (
                    <div key={`${al.employee_id}-${al.reg_id || idx}`} className="reg-notif-item">
                      <div>
                        <strong>{al.employee_name}</strong> (#{al.employee_id}) · <span style={{ color: '#475569' }}>{al.department}</span>
                        <div style={{ fontSize: '12px', color: '#64748b' }}>
                          Date: <strong>{al.date}</strong> — {al.remarks}
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                        <span className="status-chip pending">{al.status}</span>
                        <button type="button" className="btn-mini-approve" onClick={() => handleAdminResolveAlert(al, 'approve')}>
                          ✓ Approve
                        </button>
                        <button type="button" className="btn-mini-reject" onClick={() => handleAdminResolveAlert(al, 'reject')}>
                          ✕ Reject
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="att-metrics-grid">
              <div className="metric-box">
                <div className="metric-title">TOTAL EMPLOYEES</div>
                <div className="metric-value">{activityStats.total}</div>
              </div>
              <div className="metric-box">
                <div className="metric-title">{activityViewMode === 'monthly' ? 'ACTIVE THIS MONTH' : 'PRESENT (10 AM – 7 PM)'}</div>
                <div className="metric-value" style={{ color: '#2e7d32' }}>
                  {activityViewMode === 'monthly'
                    ? activityList.filter(a => (a.monthly_stats?.presentCount || 0) > 0).length
                    : activityStats.present}
                </div>
              </div>
              <div className="metric-box">
                <div className="metric-title">LATE IN (AFTER 10 AM)</div>
                <div className="metric-value text-warn">
                  {activityViewMode === 'monthly'
                    ? activityList.reduce((s, a) => s + (a.monthly_stats?.lateInCount || 0), 0)
                    : activityStats.lateIn}
                </div>
              </div>
              <div className="metric-box">
                <div className="metric-title">PENDING REG REQUESTS</div>
                <div className="metric-value text-danger">{regularizationAlerts.length}</div>
              </div>
            </div>

            <div className="admin-card-box" style={{ marginBottom: '16px', display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
              <input
                type="text"
                placeholder="Search employee name or ID..."
                value={activitySearch}
                onChange={(e) => setActivitySearch(e.target.value)}
                className="reg-input"
                style={{ maxWidth: '260px' }}
              />
              <select
                value={activityCompanyFilter}
                onChange={(e) => setActivityCompanyFilter(e.target.value)}
                className="reg-select"
                style={{ maxWidth: '200px' }}
              >
                <option value="All">All Companies</option>
                <option value="Steady Rabbit">Steady Rabbit</option>
                <option value="Torno Solution">Torno Solution</option>
                <option value="NowModernize">NowModernize</option>
              </select>
              <select
                value={activityStatusFilter}
                onChange={(e) => setActivityStatusFilter(e.target.value)}
                className="reg-select"
                style={{ maxWidth: '220px' }}
              >
                <option value="All">All Statuses</option>
                <option value="Present">Present / Signed In</option>
                <option value="Late In">Late In</option>
                <option value="Absent">Absent / Not Signed In</option>
                <option value="Leave">On Leave</option>
                <option value="RegAlert">Pending Reg Request</option>
              </select>
            </div>

            {activityViewMode === 'monthly' ? (
              <div className="monthly-activity-split">
                <table className="leave-data-table">
                  <thead>
                    <tr>
                      <th>Employee</th>
                      <th>Company &amp; Scheme</th>
                      <th>{activityDate} (10 AM–7 PM)</th>
                      <th>Present Days</th>
                      <th>Late Ins</th>
                      <th>Absent</th>
                      <th>Regularized</th>
                      <th>Total Hrs</th>
                      <th>Month Calendar</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredActivity
                      .filter(emp => activityStatusFilter !== 'RegAlert' || emp.requires_regularization_alert)
                      .map(emp => (
                        <tr
                          key={emp.employee_id}
                          style={{ background: selectedMonthEmp?.employee_id === emp.employee_id ? '#eff6ff' : undefined }}
                        >
                          <td>
                            <strong>{emp.name}</strong>
                            <div style={{ fontSize: '11px', color: '#7a869a' }}>#{emp.employee_id} · {emp.designation}</div>
                          </td>
                          <td>
                            {emp.company} ({emp.location})
                            <div style={{ fontSize: '11px', color: '#7a869a' }}>{emp.attendance_scheme}</div>
                          </td>
                          <td style={{ minWidth: '170px' }}>{renderShiftBar(emp)}</td>
                          <td><strong style={{ color: '#2e7d32' }}>{emp.monthly_stats?.presentCount || 0}</strong></td>
                          <td><span style={{ color: emp.monthly_stats?.lateInCount > 0 ? '#d97706' : '#64748b' }}>{emp.monthly_stats?.lateInCount || 0}</span></td>
                          <td><span style={{ color: emp.monthly_stats?.absentCount > 0 ? '#dc2626' : '#64748b' }}>{emp.monthly_stats?.absentCount || 0}</span></td>
                          <td>{emp.monthly_stats?.regularizedCount || 0}</td>
                          <td>{formatWorkHrs(emp.monthly_stats?.totalMonthSeconds || 0)}</td>
                          <td>
                            <button
                              type="button"
                              className="btn-mini-approve"
                              onClick={() => setSelectedMonthEmp(emp)}
                            >
                              View {activityMonth} Days
                            </button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>

                {selectedMonthEmp && (
                  <div className="admin-card-box" style={{ marginTop: '18px' }}>
                    <div className="ov-card-header">
                      <div>
                        <h3>Full Month Attendance Sheet (10:00 AM – 07:00 PM) — {selectedMonthEmp.name} (#{selectedMonthEmp.employee_id}) — {activityMonth}</h3>
                        <span style={{ fontSize: '12px', color: '#64748b' }}>
                          Present: {selectedMonthEmp.monthly_stats?.presentCount} · Late In: {selectedMonthEmp.monthly_stats?.lateInCount} · Absent: {selectedMonthEmp.monthly_stats?.absentCount} · Avg Hrs: {selectedMonthEmp.monthly_stats?.avgWorkHrs}
                        </span>
                      </div>
                      <button type="button" className="btn-mini-reject" onClick={() => setSelectedMonthEmp(null)}>✕ Close</button>
                    </div>

                    <div className="month-calendar-chips">
                      {(selectedMonthEmp.monthly_days || []).map(d => (
                        <div
                          key={d.date}
                          title={`${d.date}: ${d.label}`}
                          className={`day-chip chip-${d.statusType === '-' ? 'future' : d.statusType.toLowerCase()}`}
                        >
                          <span className="dc-num">{d.dateNum}</span>
                          <span className="dc-code">{d.statusType}</span>
                        </div>
                      ))}
                    </div>

                    <table className="leave-data-table" style={{ marginTop: '12px' }}>
                      <thead>
                        <tr>
                          <th>Date</th>
                          <th>Code</th>
                          <th>Sign In (Shift: 10:00 AM)</th>
                          <th>Sign Out (Shift: 07:00 PM)</th>
                          <th>Work Hours</th>
                          <th>Details / Regularization</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(selectedMonthEmp.monthly_days || []).map(d => (
                          <tr key={d.date}>
                            <td><strong>{d.date}</strong></td>
                            <td><span className={`status-chip ${d.statusType === 'P' ? 'approved' : d.statusType === 'A' ? 'rejected' : 'pending'}`}>{d.statusType}</span></td>
                            <td>{d.sign_in || '--'}</td>
                            <td>{d.sign_out || '--'}</td>
                            <td>{formatWorkHrs(d.work_seconds)}</td>
                            <td>
                              {d.label}
                              {d.regStatus && (
                                <span className="status-chip pending" style={{ marginLeft: '8px' }}>Reg: {d.regStatus}</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            ) : (
              <table className="leave-data-table">
                <thead>
                  <tr>
                    <th>Employee</th>
                    <th>Company &amp; Scheme</th>
                    <th>10:00 AM – 07:00 PM Shift Activity</th>
                    <th>Sign In</th>
                    <th>Sign Out</th>
                    <th>Work Hours</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredActivity.map(emp => (
                    <tr key={emp.employee_id}>
                      <td>
                        <strong>{emp.name}</strong>
                        <div style={{ fontSize: '11px', color: '#7a869a' }}>#{emp.employee_id} · {emp.designation}</div>
                      </td>
                      <td>
                        {emp.company} ({emp.location})
                        <div style={{ fontSize: '11px', color: '#7a869a' }}>{emp.attendance_scheme}</div>
                      </td>
                      <td style={{ minWidth: '210px' }}>{renderShiftBar(emp)}</td>
                      <td>{emp.sign_in || '--'}</td>
                      <td>{emp.sign_out || '--'}</td>
                      <td>{formatWorkHrs(emp.total_work_seconds)}</td>
                      <td>
                        <span className={`status-chip ${
                          emp.activity_status.includes('Absent') || emp.activity_status === 'Separated'
                            ? 'rejected'
                            : emp.activity_status.includes('Late')
                              ? 'pending'
                              : 'approved'
                        }`}>
                          {emp.activity_status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
          );
        })()}

        {/* ==================== 5. SALARY DATA INSPECT & AUDIT TRACKER ==================== */}
        {activeTab === 'salary-tracker' && (
          <div className="admin-salary-tracker-view">
            <div className="admin-card-box" style={{ marginBottom: '20px' }}>
              <h3 className="admin-section-title">Inspect Employee Salary Data (Tracked)</h3>
              <p className="pane-desc" style={{ marginTop: '4px' }}>
                Select an employee to view their salary data. The employee&apos;s Salary Tracker automatically records which admin viewed it and for how long.
              </p>

              <div style={{ display: 'flex', gap: '12px', alignItems: 'center', marginTop: '12px', flexWrap: 'wrap' }}>
                <select
                  value={inspectEmpId}
                  onChange={(e) => setInspectEmpId(e.target.value)}
                  className="reg-select"
                  style={{ maxWidth: '300px' }}
                >
                  <option value="">-- Select Employee to View Salary --</option>
                  {employees.map(emp => (
                    <option key={emp.employee_id} value={emp.employee_id}>
                      {emp.name} (#{emp.employee_id})
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  className="greythr-blue-btn"
                  onClick={() => handleStartInspectSalary(inspectEmpId)}
                  disabled={!inspectEmpId}
                >
                  👁️ View Salary Data
                </button>
                {inspectingEmp && (
                  <button type="button" className="btn-mini-reject" onClick={stopSalaryInspection}>
                    ✕ Close View Session
                  </button>
                )}
              </div>

              {inspectingEmp && (
                <div className="salary-inspect-box">
                  <div className="inspect-header-bar">
                    <strong>Viewing Salary Data for {inspectingEmp.name} (#{inspectingEmp.employee_id})</strong>
                    <span className="status-chip pending">● Audit Timer Active</span>
                  </div>
                  {inspectDocs.length === 0 ? (
                    <p style={{ fontSize: '12.5px', color: '#6b778c', marginTop: '8px' }}>
                      No salary documents uploaded yet for {inspectingEmp.name}. (You can upload them in the Salary tab.)
                    </p>
                  ) : (
                    <table className="leave-data-table" style={{ marginTop: '10px' }}>
                      <thead>
                        <tr>
                          <th>Doc Type</th>
                          <th>Period</th>
                          <th>Gross</th>
                          <th>Deduction</th>
                          <th>Net Pay</th>
                          <th>File</th>
                        </tr>
                      </thead>
                      <tbody>
                        {inspectDocs.map(d => (
                          <tr key={d.id}>
                            <td>{d.doc_type}</td>
                            <td>{d.month_year}</td>
                            <td>{d.gross_pay || '--'}</td>
                            <td>{d.deduction || '--'}</td>
                            <td>{d.net_pay || '--'}</td>
                            <td>{d.file_name}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              )}
            </div>

            <div className="admin-card-box">
              <h3 className="admin-section-title">Salary Access Audit Log ({auditLogs.length})</h3>
              <p className="pane-desc" style={{ marginTop: '4px' }}>
                Tracks every admin access to employee salary records, including admin name and view duration.
              </p>

              {auditLogs.length === 0 ? (
                <div className="empty-leave-box" style={{ marginTop: '12px' }}>
                  <span className="empty-icon">👁️</span>
                  <p>No salary access events logged yet.</p>
                </div>
              ) : (
                <table className="leave-data-table" style={{ marginTop: '12px' }}>
                  <thead>
                    <tr>
                      <th>Employee Whose Salary Was Viewed</th>
                      <th>Viewed By (Admin)</th>
                      <th>Action / Document</th>
                      <th>Viewed At</th>
                      <th>Duration Viewed</th>
                    </tr>
                  </thead>
                  <tbody>
                    {auditLogs.map(log => (
                      <tr key={log.id}>
                        <td><strong>{log.target_employee_name}</strong> (#{log.target_employee_id})</td>
                        <td><span className="type-badge-pill">{log.viewer_name} (#{log.viewer_id})</span></td>
                        <td>{log.action} · {log.doc_title}</td>
                        <td>{new Date(log.viewed_at).toLocaleString('en-IN')}</td>
                        <td><strong>{formatDuration(log.duration_seconds)}</strong></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}

        {/* ==================== 6. EMPLOYEE OVERVIEW (IMAGE 2) ==================== */}
        {activeTab === 'employee-overview' && overviewData?.employeeOverview && (
          <div className="admin-emp-overview">
            <div className="sep-breadcrumb">Home &gt; Employee</div>

            {!hideEmpHelp && (
              <div className="sep-help-banner">
                <span>
                  This <strong>Overview</strong> page guides you through an overview of your organization&apos;s day-to-day HR activities including lifecycle events like additions, separations, birthdays, and anniversaries.
                </span>
                <button type="button" className="banner-hide-link" onClick={() => setHideEmpHelp(true)}>Hide Help</button>
              </div>
            )}

            {/* Top Charts Row */}
            <div className="ov-top-row">
              <div className="admin-card-box ov-headcount-card">
                <div className="ov-card-header">
                  <strong>Employee Head Count</strong>
                  <span className="ov-count-pill">{overviewData.employeeOverview.totalHeadcount} Active</span>
                </div>
                <div className="ov-linechart-bars">
                  {overviewData.employeeOverview.headcountMonthly.map(item => (
                    <div key={item.month} className="ov-hc-col">
                      <div className="ov-hc-val">{item.count}</div>
                      <div
                        className="ov-hc-dot"
                        style={{ marginTop: `${Math.max(4, 48 - item.count)}px` }}
                      ></div>
                      <div className="ov-hc-label">{item.month}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="admin-card-box ov-mini-stat-card">
                <div className="ov-big-num">{overviewData.employeeOverview.salaryDocsCount}</div>
                <div className="ov-stat-title">Salary Docs Published</div>
                <div className="ov-stat-sub">Uploaded by Admin (Navya &amp; Vasundhra)</div>
              </div>
            </div>

            {/* Middle KPI Row */}
            <div className="ov-mid-row">
              <div className="admin-card-box ov-mini-stat-card">
                <div className="ov-big-num">{overviewData.employeeOverview.activatedAccounts}</div>
                <div className="ov-stat-title">Employees Password Activated</div>
                <div className="ov-stat-sub">Ready to sign in to portal</div>
              </div>

              <div className="admin-card-box ov-mini-stat-card">
                <div className="ov-big-num">{overviewData.employeeOverview.documentsCount}</div>
                <div className="ov-stat-title">Documents Uploaded</div>
                <div className="ov-stat-sub">Policies, Form 16, &amp; Employee Docs</div>
              </div>

              <div className="admin-card-box ov-portal-users-card">
                <div className="ov-card-header">
                  <strong>Portal Account Users</strong>
                </div>
                <div className="ov-donut-row">
                  <svg viewBox="0 0 36 36" className="circular-chart" style={{ width: '64px', height: '64px' }}>
                    <path className="circle-bg" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                    <path
                      className="circle-val"
                      style={{ stroke: '#ab47bc' }}
                      strokeDasharray={`${overviewData.employeeOverview.totalHeadcount > 0 ? Math.round((overviewData.employeeOverview.activatedAccounts / overviewData.employeeOverview.totalHeadcount) * 100) : 0}, 100`}
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                  </svg>
                  <div style={{ fontSize: '12px', color: '#42526e' }}>
                    <strong>{overviewData.employeeOverview.activatedAccounts} out of {overviewData.employeeOverview.totalHeadcount}</strong>
                    <div>employees have activated their portal account</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Lifecycle Cards */}
            <div className="ov-lifecycle-grid">
              {/* 1. New Joiners */}
              <div className="admin-card-box ov-lifecycle-card">
                <div className="ov-card-header">
                  <strong>New Joiners for Last 1 Month</strong>
                  <button className="link-view-all" onClick={() => setActiveTab('add-employee')}>Add</button>
                </div>
                {overviewData.employeeOverview.newJoiners.length === 0 ? (
                  <div className="ov-empty-box">📦 No new joiners in last 1 month.</div>
                ) : (
                  <div className="ov-list">
                    {overviewData.employeeOverview.newJoiners.map(e => (
                      <div key={e.employee_id} className="ov-list-item">
                        <span className="ov-mini-av">{e.name.charAt(0)}</span>
                        <div className="ov-item-main">
                          <strong>{e.name}</strong>
                          <div>#{e.employee_id}</div>
                        </div>
                        <span className="ov-item-date">{e.date_of_joining}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* 2. Upcoming Birthdays for a week */}
              <div className="admin-card-box ov-lifecycle-card">
                <div className="ov-card-header">
                  <strong>Upcoming Birthdays for a week</strong>
                  <button className="link-view-all" onClick={() => navigate('/engage')}>Engage</button>
                </div>
                {overviewData.employeeOverview.upcomingBirthdaysWeek.length === 0 ? (
                  <div className="ov-empty-box">🎂 No birthday reminders in next 7 days.</div>
                ) : (
                  <div className="ov-list">
                    {overviewData.employeeOverview.upcomingBirthdaysWeek.map(ev => (
                      <div key={ev.event_id} className="ov-list-item">
                        <span className="ov-mini-av bday-av">{ev.name.charAt(0)}</span>
                        <div className="ov-item-main">
                          <strong>{ev.name}</strong>
                          <div>#{ev.employee_id}</div>
                        </div>
                        <span className="ov-item-date">{ev.dateLabel}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* 3. Confirmation due */}
              <div className="admin-card-box ov-lifecycle-card">
                <div className="ov-card-header">
                  <strong>Confirmation due for next 1 Month</strong>
                </div>
                {overviewData.employeeOverview.confirmationsDue.length === 0 ? (
                  <div className="ov-empty-box">📦 No employee confirmation is pending.</div>
                ) : (
                  <div className="ov-list">
                    {overviewData.employeeOverview.confirmationsDue.map(e => (
                      <div key={e.employee_id} className="ov-list-item">
                        <span className="ov-mini-av">{e.name.charAt(0)}</span>
                        <div className="ov-item-main">
                          <strong>{e.name}</strong>
                          <div>#{e.employee_id} · Probation</div>
                        </div>
                        <span className="ov-item-date">{e.date_of_joining}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* 4. Resigned Employees */}
              <div className="admin-card-box ov-lifecycle-card">
                <div className="ov-card-header">
                  <strong>Resigned Employees for Last 1 Month</strong>
                  <button className="link-view-all" onClick={() => setActiveTab('separation')}>Add</button>
                </div>
                {overviewData.employeeOverview.resignedEmployees.length === 0 ? (
                  <div className="ov-empty-box">📦 No resigned employees in last 1 month.</div>
                ) : (
                  <div className="ov-list">
                    {overviewData.employeeOverview.resignedEmployees.map(s => (
                      <div key={s.id} className="ov-list-item">
                        <span className="ov-mini-av" style={{ background: '#e53935' }}>{s.employee_name.charAt(0)}</span>
                        <div className="ov-item-main">
                          <strong>{s.employee_name}</strong>
                          <div>#{s.employee_id} · {s.reason}</div>
                        </div>
                        <span className="ov-item-date">{s.last_working_day}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* 5. Joining Anniversary for a week */}
              <div className="admin-card-box ov-lifecycle-card">
                <div className="ov-card-header">
                  <strong>Joining Anniversary for a week</strong>
                  <button className="link-view-all" onClick={() => navigate('/engage')}>Engage</button>
                </div>
                {overviewData.employeeOverview.upcomingAnniversariesWeek.length === 0 ? (
                  <div className="ov-empty-box">🏆 No joining anniversaries in next 7 days.</div>
                ) : (
                  <div className="ov-list">
                    {overviewData.employeeOverview.upcomingAnniversariesWeek.map(ev => (
                      <div key={ev.event_id} className="ov-list-item">
                        <span className="ov-mini-av anniv-av">{ev.name.charAt(0)}</span>
                        <div className="ov-item-main">
                          <strong>{ev.name}</strong>
                          <div>#{ev.employee_id} · {ev.years} Yr(s)</div>
                        </div>
                        <span className="ov-item-date">{ev.dateLabel}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ==================== 7. LEAVE OVERVIEW (IMAGE 1) ==================== */}
        {activeTab === 'leave-overview' && overviewData?.leaveOverview && (
          <div className="admin-leave-overview">
            {/* Top Year-End & Holiday Banner */}
            <div className="lv-top-banner-row">
              <div className="lv-hero-illus">📋🎉</div>
              <div className="lv-yearend-notice-box">
                <div className="ye-step-item">
                  <span>🕒</span>
                  <div>
                    <strong>Leave year-end process is scheduled for 07 Jan 2027</strong>
                    <div>Your leave year-end process will begin at 11:00 PM IST.</div>
                  </div>
                </div>
                <div className="ye-step-item clickable" onClick={() => navigate('/holiday-calendar')}>
                  <span>📅</span>
                  <div><strong style={{ color: '#0288d1' }}>Setup Holiday List for 2027 →</strong></div>
                </div>
                <div className="ye-step-item">
                  <span>🎁</span>
                  <div>
                    <strong>Grant/credit the leave for 2027</strong>
                    <div>You can grant / credit only after Leave Year-End is completed.</div>
                  </div>
                </div>
              </div>
            </div>

            {/* 12-Month Strip (Jan..Dec) */}
            <div className="lv-months-strip">
              {['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map((mName, idx) => {
                const mNum = idx + 1;
                const isActive = overviewMonth === mNum;
                return (
                  <button
                    key={mName}
                    type="button"
                    className={`lv-month-btn ${isActive ? 'active-lv-month' : ''}`}
                    onClick={() => setOverviewMonth(mNum)}
                  >
                    <span>{mName}</span>
                    <small>{overviewYear}</small>
                  </button>
                );
              })}
            </div>

            {/* Type of Leaves Taken Card */}
            <div className="admin-card-box" style={{ marginBottom: '18px' }}>
              <div className="ov-card-header">
                <strong>Type of leaves taken ({['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][overviewMonth - 1]} {overviewYear})</strong>
                <select
                  value={leaveCategoryFilter}
                  onChange={(e) => setLeaveCategoryFilter(e.target.value)}
                  className="reg-select"
                  style={{ width: '160px' }}
                >
                  <option value="All">Category: All</option>
                  <option value="Engineering & Product">Engineering &amp; Product</option>
                  <option value="Human Resources">Human Resources</option>
                  <option value="Marketing">Marketing</option>
                </select>
              </div>

              <div className="lv-donut-breakdown-row">
                <div className="lv-donut-center-wrap">
                  <svg viewBox="0 0 36 36" className="circular-chart" style={{ width: '100px', height: '100px' }}>
                    <path className="circle-bg" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                    <path
                      className="circle-val"
                      style={{ stroke: '#e57373' }}
                      strokeDasharray={`${overviewData.leaveOverview.totalMonthLeaveDays > 0 ? 100 : 0}, 100`}
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                  </svg>
                  <div className="lv-donut-label">
                    <strong>{overviewData.leaveOverview.totalMonthLeaveDays}</strong>
                    <span>Leaves taken</span>
                  </div>
                </div>

                <div className="lv-types-legend-grid">
                  {overviewData.leaveOverview.leaveTypesBreakdown.map(lt => (
                    <div key={lt.code} className="lv-type-legend-item">
                      <span className="dot dot-purple"></span>
                      <span>{lt.code}: <strong>{lt.days}</strong></span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Yearly Bar Chart + RH Card */}
            <div className="lv-charts-two-col">
              <div className="admin-card-box">
                <div className="ov-card-header">
                  <strong>Total leaves taken this year ({overviewYear})</strong>
                </div>
                <div className="lv-yearly-bars-row">
                  {(() => {
                    const maxDays = Math.max(1, ...overviewData.leaveOverview.yearlyLeavesByMonth.map(m => m.days));
                    return overviewData.leaveOverview.yearlyLeavesByMonth.map(m => (
                      <div key={m.month} className="lv-bar-col">
                        <div className="lv-bar-val">{m.days > 0 ? m.days : ''}</div>
                        <div className="lv-bar-track">
                          <div
                            className="lv-bar-fill"
                            style={{ height: `${Math.round((m.days / maxDays) * 100)}%` }}
                          ></div>
                        </div>
                        <div className="lv-bar-lbl">{m.month}</div>
                      </div>
                    ));
                  })()}
                </div>
              </div>

              <div className="admin-card-box">
                <div className="ov-card-header">
                  <strong>Number of Employees on Leave for each RH</strong>
                </div>
                {overviewData.leaveOverview.rhLeaves.length === 0 ? (
                  <div className="ov-empty-box" style={{ padding: '44px 10px' }}>No records found</div>
                ) : (
                  <div className="ov-list">
                    {overviewData.leaveOverview.rhLeaves.map(r => (
                      <div key={r.id} className="ov-list-item">
                        <div className="ov-item-main">
                          <strong>{r.employee_name}</strong> (#{r.employee_id})
                          <div>{r.from_date} · {r.status}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Team on Leave Table */}
            <div className="admin-card-box" style={{ marginTop: '18px' }}>
              <div className="ov-card-header">
                <strong>Team on Leave ({overviewData.leaveOverview.teamOnLeave.filter(t => leaveCategoryFilter === 'All' || t.department === leaveCategoryFilter).length})</strong>
                <button className="link-view-all" onClick={() => navigate('/todo')}>Manage Approvals →</button>
              </div>

              {overviewData.leaveOverview.teamOnLeave.filter(t => leaveCategoryFilter === 'All' || t.department === leaveCategoryFilter).length === 0 ? (
                <div className="ov-empty-box">No employees on leave for the selected month.</div>
              ) : (
                <table className="leave-data-table" style={{ marginTop: '10px' }}>
                  <thead>
                    <tr>
                      <th>Details</th>
                      <th>Leave Type</th>
                      <th>No of days</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {overviewData.leaveOverview.teamOnLeave
                      .filter(t => leaveCategoryFilter === 'All' || t.department === leaveCategoryFilter)
                      .map(t => (
                        <tr key={t.id}>
                          <td>
                            <strong>{t.employee_name} (#{t.employee_id})</strong>
                            <div style={{ fontSize: '11px', color: '#7a869a' }}>
                              {t.from_date} ({t.from_session}) – {t.to_date} ({t.to_session})
                            </div>
                          </td>
                          <td>{t.leave_type_name}</td>
                          <td>{String(t.days || 1).padStart(2, '0')}</td>
                          <td>
                            <span className={`status-chip ${t.status === 'Approved' ? 'approved' : 'pending'}`}>
                              {t.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}

        {/* ==================== 8. ADMIN DASHBOARD CHARTS (IMAGES 2 & 3) ==================== */}
        {activeTab === 'dashboard' && dashboardData && (() => {
          const gTotal = (dashboardData.genderDistribution.Male || 0) + (dashboardData.genderDistribution.Female || 0) + (dashboardData.genderDistribution['Not Available'] || 0) || 1;
          const malePct = Math.round(((dashboardData.genderDistribution.Male || 0) / gTotal) * 100);
          const femalePct = Math.round(((dashboardData.genderDistribution.Female || 0) / gTotal) * 100);
          const maxLocCount = Math.max(1, ...dashboardData.countByLocation.map(l => l.count));
          const maxCtcVal = Math.max(1, ...dashboardData.last6MonthsCtc.map(m => m.totalCtc));

          return (
            <div className="admin-dashboard-charts-grid">
              {/* Row 1 Left: Years In Service Distribution */}
              <div className="admin-card-box dash-chart-card">
                <h3 className="dash-chart-title">Years In Service Distribution</h3>
                <DashLineChart
                  labels={dashboardData.yearsInService.map(d => d.label)}
                  series={[{ name: 'Employees', color: '#0ea5a4', values: dashboardData.yearsInService.map(d => d.count) }]}
                  yLabel="Employees"
                  xLabel="Years"
                />
              </div>

              {/* Row 1 Right: Additions & Attrition */}
              <div className="admin-card-box dash-chart-card">
                <h3 className="dash-chart-title">Additions &amp; Attrition</h3>
                <div className="dash-chart-sub">January {overviewYear} to December {overviewYear}</div>
                <DashLineChart
                  labels={dashboardData.additionsAttrition.map(d => d.month)}
                  series={[
                    { name: 'Joined', color: '#0ea5a4', values: dashboardData.additionsAttrition.map(d => d.joined) },
                    { name: 'Resigned', color: '#be185d', values: dashboardData.additionsAttrition.map(d => d.resigned) }
                  ]}
                  yLabel="Employees"
                />
                <div className="dash-legend-inline">
                  <span><i className="dot" style={{ background: '#0ea5a4' }} /> Joined</span>
                  <span><i className="dot" style={{ background: '#be185d' }} /> Resigned</span>
                </div>
              </div>

              {/* Row 2 Left: Employee Count by Location */}
              <div className="admin-card-box dash-chart-card">
                <h3 className="dash-chart-title">Employee Count by Location</h3>
                <div className="dash-hbars">
                  {dashboardData.countByLocation.slice(0, 10).map(row => (
                    <div key={row.location} className="dash-hbar-row">
                      <span className="dash-hbar-lbl" title={row.location}>{row.location}</span>
                      <div className="dash-hbar-track">
                        <div
                          className="dash-hbar-fill"
                          style={{ width: `${Math.max(4, Math.round((row.count / maxLocCount) * 100))}%` }}
                        />
                        <span className="dash-hbar-num">{row.count}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Row 2 Right: Age Distribution */}
              <div className="admin-card-box dash-chart-card">
                <h3 className="dash-chart-title">Age Distribution</h3>
                <DashLineChart
                  labels={dashboardData.ageDistribution.map(d => d.label)}
                  series={[{ name: 'Employees', color: '#0ea5a4', values: dashboardData.ageDistribution.map(d => d.count) }]}
                  yLabel="Employees"
                  xLabel="Age"
                />
              </div>

              {/* Row 3 Left: Salary Revision Frequency */}
              <div className="admin-card-box dash-chart-card">
                <h3 className="dash-chart-title">Salary Revision Frequency</h3>
                <DashLineChart
                  labels={dashboardData.salaryRevisionFrequency.map(d => d.label)}
                  series={[{ name: 'Employees', color: '#0ea5a4', values: dashboardData.salaryRevisionFrequency.map(d => d.count) }]}
                  yLabel="Employees"
                  xLabel="Month"
                />
              </div>

              {/* Row 3 Right: Gender Distribution - Current Employees */}
              <div className="admin-card-box dash-chart-card">
                <h3 className="dash-chart-title">Gender Distribution - Current Employees</h3>
                <div className="dash-gender-donut-wrap">
                  <svg viewBox="0 0 36 36" className="circular-chart" style={{ width: '130px', height: '130px' }}>
                    <circle className="circle-bg" cx="18" cy="18" r="15.915" style={{ stroke: '#be3b64', strokeWidth: '4.5' }} />
                    <circle
                      className="circle-val"
                      cx="18"
                      cy="18"
                      r="15.915"
                      strokeDasharray={`${malePct} ${100 - malePct}`}
                      style={{ stroke: '#1d8c9e', strokeWidth: '4.5' }}
                    />
                  </svg>
                  <div className="dash-legend-inline" style={{ marginTop: '10px' }}>
                    <span><i className="dot" style={{ background: '#1d8c9e' }} /> Male ({dashboardData.genderDistribution.Male})</span>
                    <span><i className="dot" style={{ background: '#be3b64' }} /> Female ({dashboardData.genderDistribution.Female} — {femalePct}%)</span>
                    <span><i className="dot" style={{ background: '#334155' }} /> Not Available ({dashboardData.genderDistribution['Not Available']})</span>
                  </div>
                </div>
              </div>

              {/* Row 4 Left: Last 6 Months MONTHLY CTC */}
              <div className="admin-card-box dash-chart-card">
                <h3 className="dash-chart-title">Last 6 Months MONTHLY CTC</h3>
                <div className="lv-yearly-bars-row" style={{ height: '180px', paddingTop: '28px' }}>
                  {dashboardData.last6MonthsCtc.map(m => (
                    <div key={m.month} className="lv-bar-col">
                      <span className="lv-bar-val" style={{ fontSize: '10px' }}>{m.totalCtc.toLocaleString('en-IN')}</span>
                      <div className="lv-bar-track" style={{ maxWidth: '30px', height: '115px' }}>
                        <div
                          className="lv-bar-fill"
                          style={{ height: `${Math.max(8, Math.round((m.totalCtc / maxCtcVal) * 100))}%`, background: '#1d8c9e' }}
                        />
                      </div>
                      <span className="lv-bar-lbl">{m.month}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Row 4 Right: MONTHLY CTC By Location */}
              <div className="admin-card-box dash-chart-card">
                <h3 className="dash-chart-title">MONTHLY CTC By Location</h3>
                <div style={{ maxHeight: '220px', overflowY: 'auto' }}>
                  <table className="leave-data-table dash-mini-table">
                    <thead>
                      <tr>
                        <th>Location</th>
                        <th style={{ textAlign: 'right' }}>MONTHLY CTC</th>
                        <th style={{ textAlign: 'right' }}>No of Employees</th>
                      </tr>
                    </thead>
                    <tbody>
                      {dashboardData.ctcByLocation.map(r => (
                        <tr key={r.location}>
                          <td>{r.location}</td>
                          <td style={{ textAlign: 'right' }}>{Number(r.monthlyCtc).toLocaleString('en-IN')}.00</td>
                          <td style={{ textAlign: 'right' }}>{r.count}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Row 5 Left: Ticket Status */}
              <div className="admin-card-box dash-chart-card">
                <h3 className="dash-chart-title">Ticket Status</h3>
                {dashboardData.ticketStatus.total === 0 ? (
                  <div className="ov-empty-box" style={{ minHeight: '130px', background: '#e5e7eb', color: '#475569' }}>
                    Data Not Available
                  </div>
                ) : (
                  <div className="att-metrics-grid" style={{ marginBottom: 0 }}>
                    <div className="metric-box"><div className="metric-title">OPEN</div><div className="metric-value">{dashboardData.ticketStatus.open}</div></div>
                    <div className="metric-box"><div className="metric-title">IN PROGRESS</div><div className="metric-value">{dashboardData.ticketStatus.inProgress}</div></div>
                    <div className="metric-box"><div className="metric-title">RESOLVED</div><div className="metric-value">{dashboardData.ticketStatus.resolved}</div></div>
                  </div>
                )}
              </div>

              {/* Row 5 Right: Resolution Time */}
              <div className="admin-card-box dash-chart-card">
                <h3 className="dash-chart-title">Resolution Time</h3>
                <DashLineChart
                  labels={dashboardData.resolutionTime.map(d => d.label)}
                  series={[{ name: 'Resolved', color: '#1d8c9e', values: dashboardData.resolutionTime.map(d => d.count) }]}
                  yLabel="Tickets"
                />
                <div className="dash-legend-inline">
                  <span><i className="dot" style={{ background: '#1d8c9e' }} /> Resolved</span>
                </div>
              </div>

              {/* Row 6: Top 5 Leave Takers */}
              <div className="admin-card-box dash-chart-card">
                <h3 className="dash-chart-title">Top 5 Leave Takers</h3>
                <table className="leave-data-table dash-mini-table">
                  <thead>
                    <tr>
                      <th>Emp No</th>
                      <th>Name</th>
                      <th style={{ textAlign: 'right' }}>Days</th>
                    </tr>
                  </thead>
                  <tbody>
                    {dashboardData.top5LeaveTakers.length === 0 ? (
                      <tr><td colSpan={3} style={{ textAlign: 'center', color: '#94a3b8' }}>No leave records yet</td></tr>
                    ) : dashboardData.top5LeaveTakers.map(t => (
                      <tr key={t.employee_id}>
                        <td>{t.employee_id}</td>
                        <td>{t.name}</td>
                        <td style={{ textAlign: 'right' }}><strong>{t.days}</strong></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          );
        })()}

        {/* ==================== 9. PROCESS PAYROLL TAB ==================== */}
        {activeTab === 'process-payroll' && (
          <div className="admin-payroll-view">
            <div className="reg-top-bar" style={{ flexWrap: 'wrap', gap: '12px' }}>
              <div className="reg-title-tag">
                <span className="purple-indicator-square"></span>
                <h2>Process Payroll</h2>
                <span className="status-chip pending" style={{ marginLeft: '10px' }}>● Audit Tracker Active</span>
              </div>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                <label style={{ fontSize: '12px', fontWeight: '600', color: '#5e6c84' }}>Payroll Month:</label>
                <input
                  type="month"
                  value={payrollMonth}
                  onChange={(e) => setPayrollMonth(e.target.value)}
                  className="greythr-date-input"
                  style={{ width: '155px' }}
                />
                <button
                  type="button"
                  className="greythr-blue-btn"
                  disabled={processingPayroll}
                  onClick={handleProcessPayroll}
                >
                  {processingPayroll ? 'Processing...' : `⚡ Process Payroll (${payrollMonth})`}
                </button>
              </div>
            </div>

            {statementData && (
              <>
                <div className="att-metrics-grid">
                  <div className="metric-box">
                    <div className="metric-title">PAYROLL STATUS ({payrollMonth})</div>
                    <div className="metric-value" style={{ fontSize: '18px', color: statementData.isProcessed ? '#15803d' : '#b45309' }}>
                      {statementData.isProcessed ? 'PROCESSED' : 'READY TO PROCESS'}
                    </div>
                  </div>
                  <div className="metric-box">
                    <div className="metric-title">EMPLOYEES INCLUDED</div>
                    <div className="metric-value">{statementData.rows.length}</div>
                  </div>
                  <div className="metric-box">
                    <div className="metric-title">TOTAL GROSS PAY</div>
                    <div className="metric-value" style={{ fontSize: '20px' }}>
                      ₹{statementData.rows.reduce((s, r) => s + r.gross_pay, 0).toLocaleString('en-IN')}
                    </div>
                  </div>
                  <div className="metric-box">
                    <div className="metric-title">TOTAL NET PAYOUT</div>
                    <div className="metric-value" style={{ fontSize: '20px', color: '#2563eb' }}>
                      ₹{statementData.rows.reduce((s, r) => s + r.net_pay, 0).toLocaleString('en-IN')}
                    </div>
                  </div>
                </div>

                <div className="admin-card-box">
                  <table className="leave-data-table">
                    <thead>
                      <tr>
                        <th>Employee</th>
                        <th>Company</th>
                        <th>Paid / Total Days</th>
                        <th>LOP</th>
                        <th>Gross Pay</th>
                        <th>Deductions (PF + TDS)</th>
                        <th>Net Pay</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {statementData.rows.map(r => (
                        <tr key={r.employee_id}>
                          <td><strong>{r.name}</strong> <span style={{ color: '#64748b', fontSize: '11px' }}>#{r.employee_id}</span></td>
                          <td>{r.company}</td>
                          <td>{r.paid_days} / {r.total_days}</td>
                          <td>{r.lop_days}</td>
                          <td>₹{r.gross_pay.toLocaleString('en-IN')}</td>
                          <td>₹{r.total_deduction.toLocaleString('en-IN')}</td>
                          <td><strong>₹{r.net_pay.toLocaleString('en-IN')}</strong></td>
                          <td>
                            <span className={`status-chip ${r.status === 'Processed' ? 'approved' : 'pending'}`}>
                              {r.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        )}

        {/* ==================== 10. UPDATE PAYROLL DATA TAB ==================== */}
        {activeTab === 'update-payroll' && (
          <div className="admin-payroll-view">
            <div className="reg-top-bar">
              <div className="reg-title-tag">
                <span className="purple-indicator-square"></span>
                <h2>Update Payroll Data — Employee Salary Structures &amp; Bank Details</h2>
                <span className="status-chip pending" style={{ marginLeft: '10px' }}>
                  ● Audit Active{editingPayrollEmp ? `: #${editingPayrollEmp.employee_id}` : ''}
                </span>
              </div>
            </div>

            {editingPayrollEmp && (
              <div className="admin-card-box" style={{ marginBottom: '18px', border: '1.5px solid #2563eb' }}>
                <div className="ov-card-header">
                  <h3>Edit Payroll Data — {editingPayrollEmp.name} (#{editingPayrollEmp.employee_id})</h3>
                  <button
                    type="button"
                    className="btn-mini-reject"
                    onClick={() => {
                      setEditingPayrollEmp(null);
                      startSalaryAuditSession({
                        targetEmployeeId: 'ALL_EMPLOYEES',
                        action: 'Admin Viewed Update Payroll Data',
                        docTitle: 'All Employee Salary Structures'
                      });
                    }}
                  >
                    ✕ Cancel
                  </button>
                </div>
                <form onSubmit={handleSavePayrollEdit} className="profile-edit-form-grid">
                  <div className="edit-field">
                    <label>Monthly CTC (₹)</label>
                    <input type="number" value={payrollForm.monthly_ctc} onChange={e => setPayrollForm({ ...payrollForm, monthly_ctc: e.target.value })} required />
                  </div>
                  <div className="edit-field">
                    <label>Basic Pay (₹)</label>
                    <input type="number" value={payrollForm.basic} onChange={e => setPayrollForm({ ...payrollForm, basic: e.target.value })} required />
                  </div>
                  <div className="edit-field">
                    <label>HRA (₹)</label>
                    <input type="number" value={payrollForm.hra} onChange={e => setPayrollForm({ ...payrollForm, hra: e.target.value })} required />
                  </div>
                  <div className="edit-field">
                    <label>Special Allowance (₹)</label>
                    <input type="number" value={payrollForm.special_allowance} onChange={e => setPayrollForm({ ...payrollForm, special_allowance: e.target.value })} required />
                  </div>
                  <div className="edit-field">
                    <label>PF Deduction (₹)</label>
                    <input type="number" value={payrollForm.pf_deduction} onChange={e => setPayrollForm({ ...payrollForm, pf_deduction: e.target.value })} />
                  </div>
                  <div className="edit-field">
                    <label>TDS / PT Deduction (₹)</label>
                    <input type="number" value={payrollForm.tds_pt} onChange={e => setPayrollForm({ ...payrollForm, tds_pt: e.target.value })} />
                  </div>
                  <div className="edit-field">
                    <label>Bank Name</label>
                    <input type="text" value={payrollForm.bank_name} onChange={e => setPayrollForm({ ...payrollForm, bank_name: e.target.value })} />
                  </div>
                  <div className="edit-field">
                    <label>Account Number</label>
                    <input type="text" value={payrollForm.account_number} onChange={e => setPayrollForm({ ...payrollForm, account_number: e.target.value })} />
                  </div>
                  <div className="edit-field">
                    <label>IFSC Code</label>
                    <input type="text" value={payrollForm.ifsc_code} onChange={e => setPayrollForm({ ...payrollForm, ifsc_code: e.target.value })} />
                  </div>
                  <div style={{ gridColumn: '1 / -1', display: 'flex', gap: '10px', marginTop: '8px' }}>
                    <button type="submit" className="greythr-blue-btn">Save Payroll Data</button>
                  </div>
                </form>
              </div>
            )}

            <div className="admin-card-box">
              <table className="leave-data-table">
                <thead>
                  <tr>
                    <th>Employee</th>
                    <th>Company</th>
                    <th>Monthly CTC</th>
                    <th>Basic</th>
                    <th>HRA</th>
                    <th>Special Allow.</th>
                    <th>Deductions</th>
                    <th>Net Monthly</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {payrollEmployees.map(emp => (
                    <tr key={emp.employee_id}>
                      <td>
                        <strong>{emp.name}</strong>
                        <div style={{ fontSize: '11px', color: '#64748b' }}>#{emp.employee_id} · {emp.designation}</div>
                      </td>
                      <td>{emp.company}</td>
                      <td>₹{Number(emp.monthly_ctc).toLocaleString('en-IN')}</td>
                      <td>₹{Number(emp.basic).toLocaleString('en-IN')}</td>
                      <td>₹{Number(emp.hra).toLocaleString('en-IN')}</td>
                      <td>₹{Number(emp.special_allowance).toLocaleString('en-IN')}</td>
                      <td>₹{Number(emp.total_deduction).toLocaleString('en-IN')}</td>
                      <td><strong>₹{Number(emp.net_pay).toLocaleString('en-IN')}</strong></td>
                      <td>
                        <button type="button" className="btn-mini-approve" onClick={() => openEditPayroll(emp)}>
                          ✏️ Edit Salary
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ==================== 11. SALARY STATEMENT FOR A MONTH TAB ==================== */}
        {activeTab === 'salary-statement' && (
          <div className="admin-payroll-view">
            <div className="reg-top-bar" style={{ flexWrap: 'wrap', gap: '12px' }}>
              <div className="reg-title-tag">
                <span className="purple-indicator-square"></span>
                <h2>Salary Statement for a Month</h2>
                <span className="status-chip pending" style={{ marginLeft: '10px' }}>● Audit Tracker Active</span>
              </div>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                <label style={{ fontSize: '12px', fontWeight: '600', color: '#5e6c84' }}>Select Month:</label>
                <input
                  type="month"
                  value={payrollMonth}
                  onChange={(e) => setPayrollMonth(e.target.value)}
                  className="greythr-date-input"
                  style={{ width: '155px' }}
                />
                <button type="button" className="greythr-blue-btn" onClick={handleDownloadStatementCsv}>
                  ⬇ Download CSV Register
                </button>
              </div>
            </div>

            {statementData && (
              <div className="admin-card-box">
                <div className="ov-card-header">
                  <div>
                    <strong>Monthly Salary Register — {statementData.month}</strong>
                    <div style={{ fontSize: '12px', color: '#64748b' }}>
                      {statementData.isProcessed
                        ? `Finalized on ${new Date(statementData.processedAt).toLocaleString()}`
                        : 'Preview mode (Run Process Payroll to finalize)'}
                    </div>
                  </div>
                  <span className={`status-chip ${statementData.isProcessed ? 'approved' : 'pending'}`}>
                    {statementData.isProcessed ? 'Finalized' : 'Preview'}
                  </span>
                </div>

                <div style={{ overflowX: 'auto' }}>
                  <table className="leave-data-table" style={{ marginTop: '10px' }}>
                    <thead>
                      <tr>
                        <th>Emp ID</th>
                        <th>Name</th>
                        <th>Department</th>
                        <th>Paid Days</th>
                        <th>Basic</th>
                        <th>HRA</th>
                        <th>Special</th>
                        <th>Gross</th>
                        <th>PF</th>
                        <th>TDS/PT</th>
                        <th>Net Pay</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {statementData.rows.map(r => (
                        <tr key={r.employee_id}>
                          <td><strong>#{r.employee_id}</strong></td>
                          <td>{r.name}</td>
                          <td>{r.department}</td>
                          <td>{r.paid_days}</td>
                          <td>₹{r.basic.toLocaleString('en-IN')}</td>
                          <td>₹{r.hra.toLocaleString('en-IN')}</td>
                          <td>₹{r.special_allowance.toLocaleString('en-IN')}</td>
                          <td>₹{r.gross_pay.toLocaleString('en-IN')}</td>
                          <td>₹{r.pf_deduction.toLocaleString('en-IN')}</td>
                          <td>₹{r.tds_pt.toLocaleString('en-IN')}</td>
                          <td><strong>₹{r.net_pay.toLocaleString('en-IN')}</strong></td>
                          <td><span className={`status-chip ${r.status === 'Processed' ? 'approved' : 'pending'}`}>{r.status}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

function DashLineChart({ labels, series, yLabel = '', xLabel = '' }) {
  const width = 520;
  const height = 160;
  const padL = 36;
  const padR = 16;
  const padT = 18;
  const padB = 28;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const allVals = series.flatMap(s => s.values);
  const maxVal = Math.max(4, ...allVals);
  const stepX = labels.length > 1 ? plotW / (labels.length - 1) : plotW;

  const getY = (val) => padT + plotH - (val / maxVal) * plotH;
  const getX = (idx) => (labels.length === 1 ? padL + plotW / 2 : padL + idx * stepX);

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="dash-svg-chart">
      {[0, 0.25, 0.5, 0.75, 1].map((t, i) => {
        const y = padT + plotH * (1 - t);
        const tick = Math.round(maxVal * t);
        return (
          <g key={i}>
            <line x1={padL} y1={y} x2={width - padR} y2={y} stroke="#e2e8f0" strokeWidth="1" />
            <text x={padL - 6} y={y + 3} fontSize="9" fill="#64748b" textAnchor="end">{tick}</text>
          </g>
        );
      })}
      {yLabel && (
        <text x="10" y={height / 2} fontSize="9" fill="#64748b" transform={`rotate(-90 10 ${height / 2})`} textAnchor="middle">
          {yLabel}
        </text>
      )}
      {series.map(s => {
        const pts = s.values.map((v, i) => `${getX(i)},${getY(v)}`).join(' ');
        return (
          <g key={s.name}>
            <polyline fill="none" stroke={s.color} strokeWidth="2" points={pts} />
            {s.values.map((v, i) => (
              <g key={i}>
                <circle cx={getX(i)} cy={getY(v)} r="3.2" fill={s.color} />
                <text x={getX(i)} y={getY(v) - 7} fontSize="9" fontWeight="600" fill="#334155" textAnchor="middle">
                  {v}
                </text>
              </g>
            ))}
          </g>
        );
      })}
      {labels.map((lbl, i) => (
        <text key={i} x={getX(i)} y={height - 8} fontSize="9" fill="#64748b" textAnchor="middle">
          {lbl}
        </text>
      ))}
      {xLabel && (
        <text x={padL + plotW / 2} y={height} fontSize="9" fill="#64748b" textAnchor="middle">{xLabel}</text>
      )}
    </svg>
  );
}

export default AdminPortal;
