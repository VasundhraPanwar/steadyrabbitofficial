import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

function AdminPortal() {
  const { token, user, logout } = useAuth();
  const navigate = useNavigate();

  const isAdmin = Boolean(
    user?.isAdmin ||
    ['TN-0011', 'SR-0047', 'SR-0030'].includes(String(user?.employee_id || user?.employeeId || '').toUpperCase())
  );

  const [activeTab, setActiveTab] = useState(() => {
    if (user?.is_super_admin || !Array.isArray(user?.admin_permissions)) return 'welcome';
    return user.admin_permissions[0] || 'welcome';
  });
  const [employees, setEmployees] = useState([]);
  const [pendingCount, setPendingCount] = useState(0);
  const [globalSearch, setGlobalSearch] = useState('');
  const [bannerMsg, setBannerMsg] = useState({ type: '', text: '' });

  // ================= OVERVIEW ANALYTICS STATE =================
  const [overviewMonth, setOverviewMonth] = useState(new Date().getMonth() + 1);
  const [overviewYear] = useState(new Date().getFullYear());
  const [overviewData, setOverviewData] = useState(null);
  const [overviewInspectEmpId, setOverviewInspectEmpId] = useState('');
  const [hideEmpHelp, setHideEmpHelp] = useState(false);
  const [leaveCategoryFilter, setLeaveCategoryFilter] = useState('All');

  // ================= ADD EMPLOYEE 4-STEP STATE =================
  const [wizardStep, setWizardStep] = useState(1);
  const [savingEmp, setSavingEmp] = useState(false);
  const initialEmpForm = {
    // Step 1: Basic Information
    company: 'Steady Rabbit',
    workerType: 'Employee',
    mappedPartner: '',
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
  const [isExistingEmp, setIsExistingEmp] = useState(false);
  const [selectedExistingEmpId, setSelectedExistingEmpId] = useState('');

  const addDaysToIso = (isoDate, daysCount) => {
    if (!isoDate) return '';
    const d = new Date(`${isoDate}T00:00:00`);
    if (Number.isNaN(d.getTime())) return '';
    d.setDate(d.getDate() + (Number(daysCount) || 0));
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };

  // ================= SEPARATION STATE =================
  const [hideSepHelp, setHideSepHelp] = useState(false);
  const [sepEmpFilterType, setSepEmpFilterType] = useState('Current Employees');
  const [sepSearchText, setSepSearchText] = useState('');
  const [selectedSepEmp, setSelectedSepEmp] = useState(null);
  const [separations, setSeparations] = useState([]);
  const todayIso = new Date().toISOString().split('T')[0];
  const [sepForm, setSepForm] = useState({
    separationMode: '',
    reason: '',
    resignationDate: todayIso,
    lastWorkingDay: addDaysToIso(todayIso, 30),
    noticePeriod: '30',
    exitInterviewDone: false,
    assetsTaken: false,
    idBlocked: false,
    checklistNotNow: false,
    remarks: ''
  });

  // ================= EDIT EMPLOYEE (VENDOR / CLIENT & PAYMENT MODE) STATE =================
  const initialEditEmpForm = {
    vendorOrClientType: 'none', // 'none' | 'vendor' | 'client'
    vcAction: 'select', // 'select' | 'edit'
    vendorOrClientName: '',
    contactPersonName: '',
    contactPersonDesignation: '',
    phoneNumber: '',
    emailAddress: '',
    registeredOfficeAddress: '',
    vendorBank: '',
    vendorAccountHolderName: '',
    vendorIfscCode: '',
    clientBank: '',
    clientDetails: '',
    clientAccountHolderName: '',
    clientIfscCode: '',
    swift: '',
    registrationLegalDetails: '',
    panNumber: '',
    gstNumber: '',
    tanNumber: '',
    msmeNumber: '',
    cinNumber: '',
    paymentType: 'Bank Transfer',
    bankName: '',
    accountNumber: '',
    ifscCode: ''
  };
  const [editEmpId, setEditEmpId] = useState('');
  const [editEmpStep, setEditEmpStep] = useState(1); // 1: Vendor/Client, 2: Payment Mode
  const [editEmpForm, setEditEmpForm] = useState(initialEditEmpForm);
  const [savingEditEmp, setSavingEditEmp] = useState(false);
  const [savedMappings, setSavedMappings] = useState({ vendors: {}, clients: {} });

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
  const [srTrackMeta, setSrTrackMeta] = useState(null);
  const [desktimeSalaryMode, setDesktimeSalaryMode] = useState(false);

  // ================= DASHBOARD CHARTS, PAYROLL & HR EMAIL LOGS =================
  const [dashboardData, setDashboardData] = useState(null);
  const [emailLogs, setEmailLogs] = useState([]);
  const [payrollEmployees, setPayrollEmployees] = useState([]);
  const [payrollSearch, setPayrollSearch] = useState('');
  const [editingPayrollEmp, setEditingPayrollEmp] = useState(null);
  const [payrollForm, setPayrollForm] = useState({
    monthly_ctc: '', basic: '', hra: '', conveyance_allowance: '0', lta: '0', medical_allowance: '0',
    special_allowance: '', pf_deduction: '0', tds_pt: '0', bank_name: '', account_holder_name: '', account_number: '', ifsc_code: ''
  });
  const [payrollMonth, setPayrollMonth] = useState(getLocalToday().slice(0, 7));
  const [payrollCompanyFilter, setPayrollCompanyFilter] = useState('All');
  const [statementData, setStatementData] = useState(null);
  const [processingPayroll, setProcessingPayroll] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [payrollConfiguredOnly, setPayrollConfiguredOnly] = useState(false);
  const [payrollSearchFilter, setPayrollSearchFilter] = useState('');

  // ================= EMPLOYEE MAPPING (BILLABLE / NON BILLABLE) STATE =================
  const [empMappingSearch, setEmpMappingSearch] = useState('');
  const [selectedMappingEmp, setSelectedMappingEmp] = useState(null);
  const [empMappingForm, setEmpMappingForm] = useState({
    billable_status: 'Non Billable',
    client_name: '',
    client_rate: '0',
    vendor_name: '',
    vendor_rate: '0',
    rate_frequency: 'Monthly',
    yearly_ctc: '0',
    yearly_basic: '0',
    yearly_hra: '0',
    yearly_conveyance: '0',
    yearly_lta: '0',
    yearly_medical: '0',
    yearly_special: '0',
    yearly_pf: '0',
    yearly_tds: '0',
    bank_name: '',
    account_holder_name: '',
    account_number: '',
    ifsc_code: ''
  });
  const [savingEmpMapping, setSavingEmpMapping] = useState(false);

  // ================= USER MANAGEMENT (ADMIN ROLES & TAB PERMISSIONS) =================
  const ALL_ADMIN_TABS = [
    { id: 'welcome', label: 'Welcome', group: 'General' },
    { id: 'employee-overview', label: 'Overview', group: 'General' },
    { id: 'add-employee', label: 'Add Employee', group: 'PEOPLE' },
    { id: 'employee-mapping', label: 'Mapping', group: 'PEOPLE' },
    { id: 'edit-employee', label: 'Vendor Management', group: 'PEOPLE' },
    { id: 'client-management', label: 'Client Management', group: 'PEOPLE' },
    { id: 'leave-overview', label: 'Leave Granted', group: 'PEOPLE' },
    { id: 'activity', label: 'Attendance', group: 'PEOPLE' },
    { id: 'separation', label: 'Separation', group: 'PEOPLE' },
    { id: 'user-management', label: 'User Management', group: 'PEOPLE' },
    { id: 'process-payroll', label: 'Process Payroll', group: 'PAYROLL' },
    { id: 'salary-statement', label: 'Salary Statement', group: 'PAYROLL' },
    { id: 'update-payroll', label: 'Update Payroll', group: 'PAYROLL' },
    { id: 'salary-tracker', label: 'Salary Tracker Audit', group: 'PAYROLL' }
  ];
  const allowedAdminTabs =
    user?.is_super_admin || !Array.isArray(user?.admin_permissions)
      ? null
      : user.admin_permissions;
  const canAccessTab = (tabId) => allowedAdminTabs === null || allowedAdminTabs.includes(tabId);

  const [userMgmtSearch, setUserMgmtSearch] = useState('');
  const [userMgmtFilter, setUserMgmtFilter] = useState('All');
  const [selectedUserMgmtEmp, setSelectedUserMgmtEmp] = useState(null);
  const [userMgmtForm, setUserMgmtForm] = useState({ is_admin: false, admin_permissions: [] });
  const [savingUserMgmt, setSavingUserMgmt] = useState(false);
  const [bgvList, setBgvList] = useState([]);
  const [selectedBgvEmp, setSelectedBgvEmp] = useState(null);
  const [sendBgv, setSendBgv] = useState(false);

  // ================= SALARY TRACKER STATE =================
  const [auditLogs, setAuditLogs] = useState([]);
  const [inspectEmpId, setInspectEmpId] = useState('');
  const [inspectDocs, setInspectDocs] = useState([]);
  const [inspectingEmp, setInspectingEmp] = useState(null);
  const activeAuditRef = useRef({ logId: null, startTime: 0 });
  const pingTimerRef = useRef(null);

  // ================= NET PAY FORMULA STATE =================
  const [payrollFormulas, setPayrollFormulas] = useState([]);
  const [formulaId, setFormulaId] = useState('');
  const [formulaName, setFormulaName] = useState('');
  const [formulaExpression, setFormulaExpression] = useState('gross - pf - tds');
  const [formulaEmpIds, setFormulaEmpIds] = useState([]);
  const [formulaEmpSearch, setFormulaEmpSearch] = useState('');
  const [savingFormula, setSavingFormula] = useState(false);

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

    fetch('/api/admin/bgv', { headers: { 'Authorization': `Bearer ${token}` } })
      .then(r => r.json())
      .then(d => setBgvList(d.list || []))
      .catch(console.error);

    fetch('/api/admin/mappings', { headers: { 'Authorization': `Bearer ${token}` } })
      .then(r => r.json())
      .then(d => setSavedMappings(d.mappings || { vendors: {}, clients: {} }))
      .catch(console.error);
  };

  const fetchActivity = (dateVal = activityDate, monthVal = activityMonth) => {
    fetch(`/api/admin/activity?date=${dateVal}&month=${monthVal}`, { headers: { 'Authorization': `Bearer ${token}` } })
      .then(r => r.json())
      .then(d => {
        const list = d.activity || [];
        setActivityList(list);
        setRegularizationAlerts(d.regularizationAlerts || []);
        setSrTrackMeta(d.srTrackMeta || null);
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

  const fetchPayrollFormulas = () => {
    fetch('/api/admin/payroll/formulas', { headers: { 'Authorization': `Bearer ${token}` } })
      .then(r => r.json())
      .then(d => setPayrollFormulas(d.formulas || []))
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
    fetchPayrollFormulas();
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
      fetchPayrollFormulas();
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

  const computeNextEmployeeCode = (companyName = 'Steady Rabbit', workerType = 'Employee') => {
    const prefix = companyName === 'Torno Solution' ? 'TN-' : 'SR-';
    let maxNum = 0;
    const regex = new RegExp(`^${prefix}(\\d+)`, 'i');
    for (const emp of employees || []) {
      const m = String(emp.employee_id || '').toUpperCase().match(regex);
      if (m) {
        const n = Number(m[1]);
        if (Number.isFinite(n) && n > maxNum) maxNum = n;
      }
    }
    const suffix =
      workerType === 'Contractor' ? 'C' :
      workerType === 'Vendor' ? 'V' :
      workerType === 'Client' ? 'CL' : '';
    return `${prefix}${String(maxNum + 1).padStart(4, '0')}${suffix}`;
  };

  const handleSaveEmployee = async (e) => {
    e.preventDefault();
    setBannerMsg({ type: '', text: '' });

    if (isExistingEmp && !selectedExistingEmpId) {
      setBannerMsg({ type: 'error', text: 'Please select an existing employee.' });
      return;
    }
    if (!empForm.name.trim()) {
      setBannerMsg({ type: 'error', text: 'Full Name is required.' });
      return;
    }
    if (!empForm.email.trim() || !empForm.email.includes('@')) {
      setBannerMsg({ type: 'error', text: 'Valid Email Address is required.' });
      return;
    }
    if ((empForm.workerType === 'Vendor' || empForm.workerType === 'Client') && !empForm.mappedPartner) {
      setBannerMsg({ type: 'error', text: `Please select a ${empForm.workerType}.` });
      return;
    }

    setSavingEmp(true);
    try {
      if (isExistingEmp) {
        const res = await fetch(`/api/admin/employees/${selectedExistingEmpId}/mapping`, {
          method: 'PUT',
          headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({
            company: empForm.company || 'Steady Rabbit',
            worker_type: empForm.workerType || 'Employee',
            mapped_partner: empForm.mappedPartner || '',
            email: empForm.email.trim(),
            send_bgv: sendBgv
          })
        });
        const data = await res.json();
        if (!res.ok) {
          setBannerMsg({ type: 'error', text: data.error || 'Failed to update employee.' });
          return;
        }
        setBannerMsg({
          type: 'success',
          text: `Existing employee ${data.employee.name} (#${data.employee.employee_id}) updated!`
        });
        setIsExistingEmp(false);
        setSelectedExistingEmpId('');
        setEmpForm(initialEmpForm);
        setSendBgv(false);
        fetchAllAdminData();
        fetchPayrollData();
        fetchDashboardCharts();
        return;
      }

      const res = await fetch('/api/admin/employees', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          company: empForm.company || 'Steady Rabbit',
          workerType: empForm.workerType || 'Employee',
          mappedPartner: empForm.mappedPartner || '',
          name: empForm.name.trim(),
          email: empForm.email.trim(),
          sendBgv
        })
      });
      const data = await res.json();
      if (!res.ok) {
        setBannerMsg({ type: 'error', text: data.error || 'Failed to add employee.' });
        return;
      }

      setBannerMsg({
        type: 'success',
        text: `Employee #${data.employee.employee_id} created! Login details emailed to ${data.employee.email}${sendBgv ? ' (BGV mandatory on login)' : ''} and HR notified.`
      });
      setEmpForm(initialEmpForm);
      setSendBgv(false);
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
    }
  };

  const handleMarkChecklistSubmitted = async (sep) => {
    const res = await fetch(`/api/admin/separations/${sep.id}/checklist`, {
      method: 'PUT',
      headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ assetsTaken: true, idBlocked: true, checklistNotNow: false })
    });
    if (res.ok) {
      setBannerMsg({
        type: 'success',
        text: `Exit checklist marked submitted for ${sep.employee_name} (#${sep.employee_id}). Daily HR reminders stopped.`
      });
      fetchAllAdminData();
    }
  };

  // ================= EDIT EMPLOYEE (VENDOR/CLIENT & PAYMENT) HANDLERS =================
  const handleSelectEditEmployee = (empId) => {
    setEditEmpId(empId);
    setEditEmpStep(1);
    const emp = employees.find(e => e.employee_id === empId);
    if (!emp) {
      setEditEmpForm(initialEditEmpForm);
      return;
    }
    const vc = emp.onboarding_details?.vendorClient || emp.onboarding_details?.position || {};
    const pay = emp.onboarding_details?.payment || {};
    setEditEmpForm({
      vendorOrClientType: emp.onboarding_details?.vendorOrClientType || 'none',
      vendorOrClientName: vc.vendorOrClientName || '',
      contactPersonName: vc.contactPersonName || '',
      contactPersonDesignation: vc.contactPersonDesignation || '',
      phoneNumber: vc.phoneNumber || '',
      emailAddress: vc.emailAddress || '',
      registeredOfficeAddress: vc.registeredOfficeAddress || '',
      vendorBank: vc.vendorBank || '',
      vendorAccountHolderName: vc.vendorAccountHolderName || '',
      vendorIfscCode: vc.vendorIfscCode || '',
      clientBank: vc.clientBank || '',
      clientDetails: vc.clientDetails || '',
      clientAccountHolderName: vc.clientAccountHolderName || '',
      clientIfscCode: vc.clientIfscCode || '',
      swift: vc.swift || '',
      registrationLegalDetails: vc.registrationLegalDetails || '',
      panNumber: vc.panNumber || '',
      gstNumber: vc.gstNumber || '',
      tanNumber: vc.tanNumber || '',
      msmeNumber: vc.msmeNumber || '',
      cinNumber: vc.cinNumber || '',
      paymentType: pay.paymentType || 'Bank Transfer',
      bankName: pay.bankName || '',
      accountNumber: pay.accountNumber || '',
      ifscCode: pay.ifscCode || ''
    });
  };

  const handleSaveEditEmployee = async () => {
    if (editEmpForm.vendorOrClientType !== 'vendor' && editEmpForm.vendorOrClientType !== 'client') {
      setBannerMsg({ type: 'error', text: 'Please click Add Vendor or Add Client first.' });
      return;
    }
    if (!String(editEmpForm.vendorOrClientName || '').trim()) {
      setBannerMsg({ type: 'error', text: 'Company Name is required.' });
      return;
    }
    setSavingEditEmp(true);
    setBannerMsg({ type: '', text: '' });
    try {
      const res = await fetch('/api/admin/mappings', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(editEmpForm)
      });
      const data = await res.json();
      if (!res.ok) {
        setBannerMsg({ type: 'error', text: data.error || 'Failed to save mapping.' });
        return;
      }
      if (data.mappings) setSavedMappings(data.mappings);
      setBannerMsg({
        type: 'success',
        text: `${editEmpForm.vendorOrClientType === 'client' ? 'Client' : 'Vendor'} "${data.name}" saved!`
      });
      fetchAllAdminData();
    } catch (err) {
      setBannerMsg({ type: 'error', text: 'Server error saving mapping.' });
    } finally {
      setSavingEditEmp(false);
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

  // ================= EMPLOYEE MAPPING HANDLERS =================
  const openEmpMapping = (emp, overrideStatus) => {
    const payProf = payrollEmployees.find(p => p.employee_id === emp.employee_id) || {};
    const bm = emp.billing_mapping || {};
    const status = overrideStatus || bm.billable_status || (emp.worker_type === 'Vendor' ? 'Billable' : 'Non Billable');
    setSelectedMappingEmp(emp);
    setEmpMappingForm({
      worker_type: emp.worker_type || 'Employee',
      mapped_partner: emp.mapped_partner || '',
      billable_status: status,
      client_name: bm.client_name || '',
      client_rate: String(bm.client_rate ?? 0),
      vendor_name: bm.vendor_name || emp.mapped_partner || '',
      vendor_rate: String(bm.vendor_rate ?? 0),
      rate_frequency: bm.rate_frequency || 'Monthly',
      yearly_ctc: String(payProf.yearly_ctc ?? Math.round((payProf.monthly_ctc || 0) * 12)),
      yearly_basic: String(payProf.yearly_basic ?? Math.round((payProf.basic || 0) * 12)),
      yearly_hra: String(payProf.yearly_hra ?? Math.round((payProf.hra || 0) * 12)),
      yearly_conveyance: String(payProf.yearly_conveyance ?? Math.round((payProf.conveyance_allowance || 0) * 12)),
      yearly_lta: String(payProf.yearly_lta ?? Math.round((payProf.lta || 0) * 12)),
      yearly_medical: String(payProf.yearly_medical ?? Math.round((payProf.medical_allowance || 0) * 12)),
      yearly_special: String(payProf.yearly_special ?? Math.round((payProf.special_allowance || 0) * 12)),
      yearly_pf: String(payProf.yearly_pf ?? Math.round((payProf.pf_deduction || 0) * 12)),
      yearly_tds: String(payProf.yearly_tds ?? Math.round((payProf.tds_pt || 0) * 12)),
      bank_name: payProf.bank_name || '',
      account_holder_name: payProf.account_holder_name || emp.name || '',
      account_number: payProf.account_number || '',
      ifsc_code: payProf.ifsc_code || ''
    });
  };

  const handleSaveEmpMapping = async (e) => {
    e.preventDefault();
    if (!selectedMappingEmp) return;
    setSavingEmpMapping(true);
    setBannerMsg({ type: '', text: '' });
    try {
      const toMonthly = (v) => Math.round((Number(v) || 0) / 12);
      const body = {
        worker_type: empMappingForm.worker_type || 'Employee',
        mapped_partner: empMappingForm.mapped_partner || '',
        billable_status: empMappingForm.billable_status,
        client_name: empMappingForm.client_name,
        client_rate: Number(empMappingForm.client_rate) || 0,
        vendor_name: empMappingForm.vendor_name || empMappingForm.mapped_partner || selectedMappingEmp.mapped_partner || '',
        vendor_rate: Number(empMappingForm.vendor_rate) || 0,
        rate_frequency: empMappingForm.rate_frequency || 'Monthly'
      };
      if (empMappingForm.billable_status === 'Non Billable') {
        body.payroll = {
          yearly_ctc: Number(empMappingForm.yearly_ctc) || 0,
          yearly_basic: Number(empMappingForm.yearly_basic) || 0,
          yearly_hra: Number(empMappingForm.yearly_hra) || 0,
          yearly_conveyance: Number(empMappingForm.yearly_conveyance) || 0,
          yearly_lta: Number(empMappingForm.yearly_lta) || 0,
          yearly_medical: Number(empMappingForm.yearly_medical) || 0,
          yearly_special: Number(empMappingForm.yearly_special) || 0,
          yearly_pf: Number(empMappingForm.yearly_pf) || 0,
          yearly_tds: Number(empMappingForm.yearly_tds) || 0,
          monthly_ctc: toMonthly(empMappingForm.yearly_ctc),
          basic: toMonthly(empMappingForm.yearly_basic),
          hra: toMonthly(empMappingForm.yearly_hra),
          conveyance_allowance: toMonthly(empMappingForm.yearly_conveyance),
          lta: toMonthly(empMappingForm.yearly_lta),
          medical_allowance: toMonthly(empMappingForm.yearly_medical),
          special_allowance: toMonthly(empMappingForm.yearly_special),
          pf_deduction: toMonthly(empMappingForm.yearly_pf),
          tds_pt: toMonthly(empMappingForm.yearly_tds),
          bank_name: empMappingForm.bank_name,
          account_holder_name: empMappingForm.account_holder_name,
          account_number: empMappingForm.account_number,
          ifsc_code: empMappingForm.ifsc_code
        };
      }
      const res = await fetch(`/api/admin/employees/${selectedMappingEmp.employee_id}/mapping`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      const data = await res.json();
      if (!res.ok) {
        setBannerMsg({ type: 'error', text: data.error || 'Failed to save mapping.' });
        return;
      }
      setBannerMsg({
        type: 'success',
        text: `Mapping saved for ${selectedMappingEmp.name} (#${selectedMappingEmp.employee_id}) as ${empMappingForm.billable_status}.`
      });
      setSelectedMappingEmp(null);
      fetchAllAdminData();
      fetchPayrollData();
      fetchSalaryStatement(payrollMonth);
    } catch (err) {
      setBannerMsg({ type: 'error', text: 'Server error saving mapping.' });
    } finally {
      setSavingEmpMapping(false);
    }
  };

  // ================= USER MANAGEMENT HANDLERS =================
  const openUserMgmt = (emp) => {
    setSelectedUserMgmtEmp(emp);
    const defaultPerms = Array.isArray(emp.admin_permissions)
      ? emp.admin_permissions
      : ALL_ADMIN_TABS.map(t => t.id);
    setUserMgmtForm({
      is_admin: Boolean(emp.isAdmin || emp.is_super_admin),
      admin_permissions: defaultPerms
    });
  };

  const toggleUserMgmtTab = (tabId) => {
    setUserMgmtForm(prev => {
      const has = prev.admin_permissions.includes(tabId);
      return {
        ...prev,
        admin_permissions: has
          ? prev.admin_permissions.filter(id => id !== tabId)
          : [...prev.admin_permissions, tabId]
      };
    });
  };

  const handleSaveUserMgmt = async (e) => {
    e.preventDefault();
    if (!selectedUserMgmtEmp) return;
    setSavingUserMgmt(true);
    setBannerMsg({ type: '', text: '' });
    try {
      const res = await fetch(`/api/admin/users/${selectedUserMgmtEmp.employee_id}/permissions`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          is_admin: userMgmtForm.is_admin,
          admin_permissions: userMgmtForm.is_admin ? userMgmtForm.admin_permissions : []
        })
      });
      const data = await res.json();
      if (!res.ok) {
        setBannerMsg({ type: 'error', text: data.error || 'Failed to update user permissions.' });
        return;
      }
      setBannerMsg({
        type: 'success',
        text: userMgmtForm.is_admin
          ? `${selectedUserMgmtEmp.name} (#${selectedUserMgmtEmp.employee_id}) granted Admin access (${userMgmtForm.admin_permissions.length} tabs).`
          : `Admin access removed for ${selectedUserMgmtEmp.name} (#${selectedUserMgmtEmp.employee_id}).`
      });
      setSelectedUserMgmtEmp(null);
      fetchAllAdminData();
    } catch (err) {
      setBannerMsg({ type: 'error', text: 'Server error updating permissions.' });
    } finally {
      setSavingUserMgmt(false);
    }
  };

  // ================= PAYROLL HANDLERS =================
  const openEditPayroll = (emp) => {
    setEditingPayrollEmp(emp);
    setPayrollForm({
      monthly_ctc: String(emp.yearly_ctc ?? Math.round((emp.monthly_ctc || 0) * 12)),
      basic: String(emp.yearly_basic ?? Math.round((emp.basic || 0) * 12)),
      hra: String(emp.yearly_hra ?? Math.round((emp.hra || 0) * 12)),
      conveyance_allowance: String(emp.yearly_conveyance ?? Math.round((emp.conveyance_allowance || 0) * 12)),
      lta: String(emp.yearly_lta ?? Math.round((emp.lta || 0) * 12)),
      medical_allowance: String(emp.yearly_medical ?? Math.round((emp.medical_allowance || 0) * 12)),
      special_allowance: String(emp.yearly_special ?? Math.round((emp.special_allowance || 0) * 12)),
      pf_deduction: String(emp.yearly_pf ?? Math.round((emp.pf_deduction ?? 0) * 12)),
      tds_pt: String(emp.yearly_tds ?? Math.round((emp.tds_pt ?? 0) * 12)),
      bank_name: emp.bank_name || '',
      account_holder_name: emp.account_holder_name || emp.name || '',
      account_number: emp.account_number || '',
      ifsc_code: emp.ifsc_code || '',
      monthly_cost: String(emp.monthly_cost ?? emp.monthly_ctc ?? 0),
      gst_pct: String(emp.gst_pct ?? 18),
      calculation_criteria: emp.calculation_criteria || 'Monthly'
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
    const isVendorEmp = editingPayrollEmp.worker_type === 'Vendor';
    const toMonthly = (v) => Math.round((Number(v) || 0) / 12);
    const payload = isVendorEmp
      ? {
          monthly_cost: Number(payrollForm.monthly_cost) || 0,
          gst_pct: Number(payrollForm.gst_pct) || 0,
          calculation_criteria: payrollForm.calculation_criteria || 'Monthly'
        }
      : {
      yearly_ctc: Number(payrollForm.monthly_ctc) || 0,
      yearly_basic: Number(payrollForm.basic) || 0,
      yearly_hra: Number(payrollForm.hra) || 0,
      yearly_conveyance: Number(payrollForm.conveyance_allowance) || 0,
      yearly_lta: Number(payrollForm.lta) || 0,
      yearly_medical: Number(payrollForm.medical_allowance) || 0,
      yearly_special: Number(payrollForm.special_allowance) || 0,
      yearly_pf: Number(payrollForm.pf_deduction) || 0,
      yearly_tds: Number(payrollForm.tds_pt) || 0,
      monthly_ctc: toMonthly(payrollForm.monthly_ctc),
      basic: toMonthly(payrollForm.basic),
      hra: toMonthly(payrollForm.hra),
      conveyance_allowance: toMonthly(payrollForm.conveyance_allowance),
      lta: toMonthly(payrollForm.lta),
      medical_allowance: toMonthly(payrollForm.medical_allowance),
      special_allowance: toMonthly(payrollForm.special_allowance),
      pf_deduction: toMonthly(payrollForm.pf_deduction),
      tds_pt: toMonthly(payrollForm.tds_pt),
      bank_name: payrollForm.bank_name,
      account_holder_name: payrollForm.account_holder_name,
      account_number: payrollForm.account_number,
      ifsc_code: payrollForm.ifsc_code
    };
    const res = await fetch(`/api/admin/payroll/data/${editingPayrollEmp.employee_id}`, {
      method: 'PUT',
      headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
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

  const toggleFormulaEmp = (empId) => {
    setFormulaEmpIds(prev => {
      if (empId === 'ALL') {
        return prev.includes('ALL') ? [] : ['ALL'];
      }
      const withoutAll = prev.filter(id => id !== 'ALL');
      return withoutAll.includes(empId)
        ? withoutAll.filter(id => id !== empId)
        : [...withoutAll, empId];
    });
  };

  const handleSaveFormula = async (e) => {
    e.preventDefault();
    if (!formulaExpression.trim()) {
      setBannerMsg({ type: 'error', text: 'Please enter a Net Pay formula expression.' });
      return;
    }
    if (formulaEmpIds.length === 0) {
      setBannerMsg({ type: 'error', text: 'Please select at least one employee for this formula.' });
      return;
    }
    setSavingFormula(true);
    setBannerMsg({ type: '', text: '' });
    try {
      const res = await fetch('/api/admin/payroll/formulas', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: formulaId || undefined,
          name: formulaName.trim() || undefined,
          expression: formulaExpression.trim(),
          employee_ids: formulaEmpIds,
          month: payrollMonth
        })
      });
      const data = await res.json();
      if (!res.ok) {
        setBannerMsg({ type: 'error', text: data.error || 'Failed to save formula.' });
        return;
      }
      setPayrollFormulas(data.formulas || []);
      setFormulaId('');
      setFormulaName('');
      setFormulaEmpIds([]);
      setBannerMsg({
        type: 'success',
        text: `Applied formula "${data.formula.expression}" to ${data.formula.employee_ids.includes('ALL') ? 'All Employees' : `${data.formula.employee_ids.length} employee(s)`}.`
      });
      fetchSalaryStatement(payrollMonth);
    } finally {
      setSavingFormula(false);
    }
  };

  const handleDeleteFormula = async (id) => {
    const res = await fetch(`/api/admin/payroll/formulas/${id}?month=${payrollMonth}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const data = await res.json();
    if (res.ok) {
      setPayrollFormulas(data.formulas || []);
      if (formulaId === id) {
        setFormulaId('');
        setFormulaName('');
        setFormulaExpression('gross - pf - tds');
        setFormulaEmpIds([]);
      }
      setBannerMsg({ type: 'success', text: 'Formula removed and Net Pay recalculated.' });
      fetchSalaryStatement(payrollMonth);
    }
  };

  const handleEditFormula = (f) => {
    setFormulaId(f.id);
    setFormulaName(f.name || '');
    setFormulaExpression(f.expression || '');
    setFormulaEmpIds(Array.isArray(f.employee_ids) ? f.employee_ids : []);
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

    const headers = ['Employee ID', 'Name', 'Company', 'Department', 'Month', 'Paid Days', 'LOP Days', 'Basic', 'HRA', 'Special Allowance', 'Gross Pay', 'PF', 'TDS', 'Total Deduction', 'Net Pay', 'Status'];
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
      {/* Left Sidebar Navigation */}
      <aside className={`admin-sidebar ${sidebarCollapsed ? 'collapsed' : ''}`}>
        <div className="admin-sidebar-brand">
          <span
            className="admin-sr-badge"
            onClick={() => { stopSalaryInspection(); setActiveTab('welcome'); }}
            title="Admin Portal"
          >
            SR
          </span>
          <span
            className="admin-brand-title"
            onClick={() => { stopSalaryInspection(); setActiveTab('welcome'); }}
          >
            Admin Portal
          </span>
          <button
            type="button"
            className="admin-sidebar-toggle-btn"
            onClick={() => setSidebarCollapsed(prev => !prev)}
            title={sidebarCollapsed ? 'Expand Sidebar' : 'Minimize Sidebar'}
          >
            {sidebarCollapsed ? '»' : '«'}
          </button>
        </div>

        <nav className="admin-side-nav">
          {[
            { id: 'welcome', label: 'Welcome', short: 'WL', group: null },
            { id: 'employee-overview', label: 'Overview', short: 'OV', group: null },
            { id: 'add-employee', label: 'Add Employee', short: 'AE', group: 'PEOPLE' },
            { id: 'employee-mapping', label: 'Mapping', short: 'MP', group: 'PEOPLE' },
            { id: 'edit-employee', label: 'Vendor Management', short: 'VM', group: 'PEOPLE' },
            { id: 'client-management', label: 'Client Management', short: 'CM', group: 'PEOPLE' },
            { id: 'leave-overview', label: 'Leave Granted', short: 'LG', group: 'PEOPLE' },
            { id: 'activity', label: 'Attendance', short: 'AT', group: 'PEOPLE', badge: regularizationAlerts.length },
            { id: 'separation', label: 'Separation', short: 'SP', group: 'PEOPLE' },
            { id: 'user-management', label: 'User Management', short: 'UM', group: 'PEOPLE' },
            { id: 'process-payroll', label: 'Process Payroll', short: 'PP', group: 'PAYROLL' },
            { id: 'salary-statement', label: 'Salary Statement', short: 'SS', group: 'PAYROLL' },
            { id: 'update-payroll', label: 'Update Payroll', short: 'UP', group: 'PAYROLL' },
            { id: 'salary-tracker', label: 'Salary Tracker Audit', short: 'ST', group: 'PAYROLL' }
          ]
            .filter(item => canAccessTab(item.id))
            .map((item, idx, visibleArr) => {
              const prevGroup = idx > 0 ? visibleArr[idx - 1].group : null;
              const showSection = item.group && item.group !== prevGroup ? item.group : null;
              return (
                <React.Fragment key={item.id}>
                  {showSection && <div className="admin-sidebar-section-label">{showSection}</div>}
                  <button
                    className={`admin-nav-pill ${activeTab === item.id ? 'active' : ''}`}
                    title={item.label}
                    onClick={() => {
                      if (item.id !== 'salary-tracker') stopSalaryInspection();
                      if (item.id === 'edit-employee') {
                        setEditEmpForm({ ...initialEditEmpForm, vendorOrClientType: 'vendor', vcAction: 'select' });
                        setEditEmpStep(1);
                      } else if (item.id === 'client-management') {
                        setEditEmpForm({ ...initialEditEmpForm, vendorOrClientType: 'client', vcAction: 'select' });
                        setEditEmpStep(1);
                      }
                      setActiveTab(item.id);
                    }}
                  >
                    <span className="admin-nav-short">{item.short}</span>
                    <span className="admin-nav-label">{item.label}</span>
                    {item.badge > 0 && !sidebarCollapsed && (
                      <span className="nav-alert-count">{item.badge}</span>
                    )}
                  </button>
                </React.Fragment>
              );
            })}
        </nav>
      </aside>

      {/* Right Main Shell */}
      <div className="admin-content-shell">
        <header className="admin-topbar-utility">
          <div className="admin-search-pill">
            <input
              type="text"
              placeholder="Search employee"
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

          <div className="admin-topbar-right">
            <button className="btn-back-ess" onClick={() => navigate('/')}>
              Back to ESS Portal
            </button>
            <button className="btn-admin-logout" title="Logout" onClick={() => { logout(); navigate('/login'); }}>
              Logout
            </button>
          </div>
        </header>

        {/* Main Content */}
        <main className="admin-main-body">
          {bannerMsg.text && (
            <div className={`status-alert-box ${bannerMsg.type}`} style={{ marginBottom: '16px', maxWidth: '100%' }}>
              {bannerMsg.text}
            </div>
          )}

          {/* ==================== 1. WELCOME TAB ==================== */}
          {activeTab === 'welcome' && (
            <div className="admin-welcome-view">
              <div className="welcome-hero-row">
                <div>
                  <div className="welcome-eyebrow">ADMIN DASHBOARD</div>
                  <h1 className="welcome-greeting">{getGreeting()}, {user?.name?.split(' ')[0]}</h1>
                  <p className="welcome-sub">Let&apos;s do great things together.</p>
                </div>
              </div>

              <div className="welcome-split-grid">
                <div className="welcome-left-col">
                  <div className="admin-card-box">
                    <h3 className="admin-section-title">My favourites</h3>
                    <div className="fav-tiles-row">
                      <div className="fav-tile" onClick={() => setActiveTab('add-employee')}>
                        <div className="fav-icon-box blue">
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/><line x1="20" y1="8" x2="20" y2="14"/><line x1="23" y1="11" x2="17" y2="11"/></svg>
                        </div>
                        <span>Add Employee</span>
                      </div>
                      <div className="fav-tile" onClick={() => { setEditEmpForm({ ...initialEditEmpForm, vendorOrClientType: 'vendor', vcAction: 'select' }); setEditEmpStep(1); setActiveTab('edit-employee'); }}>
                        <div className="fav-icon-box blue">
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>
                        </div>
                        <span>Vendor Management</span>
                      </div>
                      <div className="fav-tile" onClick={() => { setEditEmpForm({ ...initialEditEmpForm, vendorOrClientType: 'client', vcAction: 'select' }); setEditEmpStep(1); setActiveTab('client-management'); }}>
                        <div className="fav-icon-box blue">
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>
                        </div>
                        <span>Client Management</span>
                      </div>
                      <div className="fav-tile" onClick={() => setActiveTab('employee-overview')}>
                        <div className="fav-icon-box blue">
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
                        </div>
                        <span>Employee Overview</span>
                      </div>
                      <div className="fav-tile" onClick={() => setActiveTab('leave-overview')}>
                        <div className="fav-icon-box blue">
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                        </div>
                        <span>Leave Granted</span>
                      </div>
                      <div className="fav-tile" onClick={() => setActiveTab('process-payroll')}>
                        <div className="fav-icon-box amber">
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2"/></svg>
                        </div>
                        <span>Process Payroll</span>
                      </div>
                      <div className="fav-tile" onClick={() => setActiveTab('update-payroll')}>
                        <div className="fav-icon-box amber">
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                        </div>
                        <span>Update Payroll Data</span>
                      </div>
                      <div className="fav-tile" onClick={() => setActiveTab('salary-statement')}>
                        <div className="fav-icon-box amber">
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                        </div>
                        <span>Salary Statement</span>
                      </div>
                      <div className="fav-tile" onClick={() => setActiveTab('separation')}>
                        <div className="fav-icon-box amber">
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
                        </div>
                        <span>Employee Separation</span>
                      </div>
                      <div className="fav-tile" onClick={() => setActiveTab('activity')}>
                        <div className="fav-icon-box blue">
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                        </div>
                        <span>Employee Attendance</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="welcome-right-col">
                  <div className="admin-card-box">
                    <h3 className="admin-section-title">Admin overview</h3>
                    <div className="admin-overview-count">
                      {employees.filter(e => e.employment_status !== 'Separated').length}
                    </div>
                    <div className="admin-overview-sub">total employees across companies</div>

                    <div className="admin-overview-divider" />
                    <div className="admin-overview-label">ACTIVE ADMINS</div>
                    <div className="admin-chip-pill">
                      <span className="admin-chip-avatar">NR</span>
                      <span>Navya Rastogi - #TN-0011</span>
                    </div>
                    <div className="admin-chip-pill">
                      <span className="admin-chip-avatar">VP</span>
                      <span>Vasundhra Panwar - #SR-0047</span>
                    </div>
                    <div className="admin-chip-pill">
                      <span className="admin-chip-avatar">SK</span>
                      <span>Shiv Kumar - #SR-0030</span>
                    </div>

                    <div className="admin-overview-divider" />
                    <div className="admin-overview-label">HR AUTO-MAIL RECIPIENT</div>
                    <div style={{ fontSize: '13px', fontWeight: '700', color: '#0f172a' }}>hr@steadyrabbit.in</div>
                    <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>Onboarding and separation alerts</div>
                  </div>
                </div>
              </div>
            </div>
          )}

        {/* ==================== 2. ADMIN ADD EMPLOYEE (CODE + SEND BGV) ==================== */}
        {activeTab === 'add-employee' && (
          <div className="admin-wizard-container">
            <div className="admin-card-box" style={{ maxWidth: '640px' }}>
              <h3 className="wizard-step-title" style={{ marginBottom: '6px' }}>Add New Employee</h3>
              <p className="pane-desc" style={{ marginBottom: '16px' }}>
                Select Company, Engagement Type, Full Name, and Email. The Employee No is auto-created in sequence and emailed to them for SteadyRabbit login.
              </p>

              <form onSubmit={handleSaveEmployee} className="profile-edit-form-grid">
                <label className="checkbox-opt" style={{ gridColumn: '1 / -1', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13.5px', fontWeight: 600, color: '#0f172a', background: '#f8fafc', padding: '10px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={isExistingEmp}
                    onChange={(e) => {
                      const checked = e.target.checked;
                      setIsExistingEmp(checked);
                      setSelectedExistingEmpId('');
                      setEmpForm(initialEmpForm);
                      setSendBgv(false);
                    }}
                  />
                  <span>Existing Employee?</span>
                </label>

                <div className="edit-field">
                  <label>Company Name <span className="req">*</span></label>
                  <select
                    value={empForm.company || 'Steady Rabbit'}
                    onChange={(e) => setEmpForm({ ...empForm, company: e.target.value })}
                    required
                  >
                    <option value="Steady Rabbit">Steady Rabbit</option>
                    <option value="Torno Solution">Torno Solution</option>
                  </select>
                </div>

                <div className="edit-field">
                  <label>Employee / Contractor / Vendor / Client <span className="req">*</span></label>
                  <select
                    value={empForm.workerType || 'Employee'}
                    onChange={(e) => setEmpForm({ ...empForm, workerType: e.target.value, mappedPartner: '' })}
                    required
                  >
                    <option value="Employee">Employee</option>
                    <option value="Contractor">Contractor</option>
                    <option value="Vendor">Vendor</option>
                    <option value="Client">Client</option>
                  </select>
                </div>

                {(empForm.workerType === 'Vendor' || empForm.workerType === 'Client') && (
                  <div className="edit-field" style={{ gridColumn: '1 / -1' }}>
                    <label>
                      {empForm.workerType === 'Client' ? 'Select Client' : 'Select Vendor'} <span className="req">*</span>
                    </label>
                    <select
                      value={empForm.mappedPartner || ''}
                      onChange={(e) => setEmpForm({ ...empForm, mappedPartner: e.target.value })}
                      required
                    >
                      <option value="">
                        {empForm.workerType === 'Client' ? '-- Select Client --' : '-- Select Vendor --'}
                      </option>
                      {empForm.workerType === 'Client'
                        ? Array.from(new Set(['Martshift', 'Syrencloud', ...Object.keys(savedMappings.clients || {})])).map(c => (
                            <option key={c} value={c}>{c}</option>
                          ))
                        : Array.from(new Set(['Deltacubes', 'Codevyasa', ...Object.keys(savedMappings.vendors || {})])).map(v => (
                            <option key={v} value={v}>{v}</option>
                          ))}
                    </select>
                  </div>
                )}

                <div className="edit-field">
                  <label>Full Name <span className="req">*</span></label>
                  {isExistingEmp ? (
                    <select
                      value={selectedExistingEmpId}
                      onChange={(e) => {
                        const empId = e.target.value;
                        setSelectedExistingEmpId(empId);
                        const found = employees.find(emp => emp.employee_id === empId);
                        if (found) {
                          setEmpForm({
                            ...initialEmpForm,
                            company: found.company || 'Steady Rabbit',
                            workerType: found.worker_type || 'Employee',
                            mappedPartner: found.mapped_partner || '',
                            name: found.name || '',
                            email: found.email || ''
                          });
                          setSendBgv(!!found.send_bgv);
                        } else {
                          setEmpForm(initialEmpForm);
                          setSendBgv(false);
                        }
                      }}
                      required
                    >
                      <option value="">-- Select Existing Employee --</option>
                      {employees
                        .filter(emp => emp.employment_status !== 'Separated')
                        .slice()
                        .sort((a, b) => a.name.localeCompare(b.name))
                        .map(emp => (
                          <option key={emp.employee_id} value={emp.employee_id}>
                            {emp.name} (#{emp.employee_id})
                          </option>
                        ))}
                    </select>
                  ) : (
                    <input
                      type="text"
                      placeholder="Enter full name"
                      value={empForm.name}
                      onChange={(e) => setEmpForm({ ...empForm, name: e.target.value })}
                      required
                    />
                  )}
                </div>

                <div className="edit-field">
                  <label>Email Address <span className="req">*</span></label>
                  <input
                    type="email"
                    placeholder="name@steadyrabbit.in"
                    value={empForm.email}
                    onChange={(e) => setEmpForm({ ...empForm, email: e.target.value })}
                    required
                  />
                </div>

                <div className="edit-field" style={{ gridColumn: '1 / -1' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '10px 14px', fontSize: '12.5px' }}>
                    <span style={{ color: '#475569' }}>
                      {isExistingEmp ? 'Existing Employee No:' : 'Auto-Generated Employee No (Next in Sequence):'}
                    </span>
                    <strong style={{ color: '#162d4c', fontSize: '14px', fontFamily: 'monospace' }}>
                      {isExistingEmp
                        ? (selectedExistingEmpId ? `#${selectedExistingEmpId}` : '--')
                        : computeNextEmployeeCode(empForm.company || 'Steady Rabbit', empForm.workerType || 'Employee')}
                    </strong>
                  </div>
                </div>

                <div className="edit-field" style={{ gridColumn: '1 / -1', marginTop: '6px' }}>
                  <label className="checkbox-opt" style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13.5px', fontWeight: '600', color: '#1e3a8a', background: '#eff6ff', padding: '10px 12px', borderRadius: '6px', border: '1px solid #bfdbfe', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={sendBgv}
                      onChange={(e) => setSendBgv(e.target.checked)}
                    />
                    Send Background Verification (BGV) form &amp; document upload request to this employee
                  </label>
                </div>

                <div style={{ gridColumn: '1 / -1', display: 'flex', gap: '10px', marginTop: '8px' }}>
                  <button type="submit" className="greythr-blue-btn" disabled={savingEmp}>
                    {savingEmp ? (isExistingEmp ? 'Updating...' : 'Adding...') : (isExistingEmp ? '✓ Update Employee' : '✓ Add Employee')}
                  </button>
                  <button
                    type="button"
                    className="btn-cancel-reg"
                    onClick={() => { setEmpForm(initialEmpForm); setSendBgv(false); setActiveTab('welcome'); }}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>

            {/* BGV Status & Submissions Viewer */}
            <div className="admin-card-box" style={{ marginTop: '20px' }}>
              <h3 className="admin-section-title">Background Verification (BGV) Requests &amp; Submissions ({bgvList.length})</h3>
              {bgvList.length === 0 ? (
                <p style={{ fontSize: '12.5px', color: '#64748b', marginTop: '8px' }}>
                  No Background Verification requests sent yet. Tick &quot;Send Background Verification&quot; when adding an employee.
                </p>
              ) : (
                <table className="leave-data-table" style={{ marginTop: '12px' }}>
                  <thead>
                    <tr>
                      <th>Employee</th>
                      <th>Company &amp; Location</th>
                      <th>BGV Status</th>
                      <th>Submitted At</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bgvList.map(item => (
                      <tr key={item.employee_id}>
                        <td><strong>{item.name}</strong> (#{item.employee_id})</td>
                        <td>{item.company} · {item.location}</td>
                        <td>
                          <span className={`status-chip ${item.bgv_status === 'Submitted' ? 'approved' : 'pending'}`}>
                            {item.bgv_status}
                          </span>
                        </td>
                        <td>{item.bgv_submitted_at ? new Date(item.bgv_submitted_at).toLocaleString() : '--'}</td>
                        <td>
                          {item.bgv_data ? (
                            <button type="button" className="btn-mini-approve" onClick={() => setSelectedBgvEmp(item)}>
                              👁️ View BGV &amp; Docs
                            </button>
                          ) : (
                            <span style={{ fontSize: '11.5px', color: '#94a3b8' }}>Awaiting candidate submission</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              {selectedBgvEmp?.bgv_data && (
                <div className="salary-inspect-box" style={{ marginTop: '16px' }}>
                  <div className="inspect-header-bar">
                    <strong>BGV Details — {selectedBgvEmp.name} (#{selectedBgvEmp.employee_id})</strong>
                    <button type="button" className="btn-mini-reject" onClick={() => setSelectedBgvEmp(null)}>✕ Close</button>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '8px', fontSize: '12px', marginTop: '10px' }}>
                    <div><strong>Residential Address:</strong> {selectedBgvEmp.bgv_data.residentialAddress || '--'}</div>
                    <div><strong>Current Address:</strong> {selectedBgvEmp.bgv_data.currentAddress || '--'}</div>
                    <div><strong>State &amp; Pin:</strong> {selectedBgvEmp.bgv_data.state || '--'} {selectedBgvEmp.bgv_data.pinCode || ''}</div>
                    <div><strong>Previous Company:</strong> {selectedBgvEmp.bgv_data.prevCompanyName || '--'} ({selectedBgvEmp.bgv_data.prevEmployeeId || '--'})</div>
                    <div><strong>Job Title / Remuneration:</strong> {selectedBgvEmp.bgv_data.jobTitle || '--'} / {selectedBgvEmp.bgv_data.remuneration || '--'}</div>
                    <div><strong>Supervisor:</strong> {selectedBgvEmp.bgv_data.supervisorName || '--'} ({selectedBgvEmp.bgv_data.supervisorPhone || '--'}, {selectedBgvEmp.bgv_data.supervisorEmail || '--'})</div>
                    <div><strong>HR Manager:</strong> {selectedBgvEmp.bgv_data.hrName || '--'} ({selectedBgvEmp.bgv_data.hrPhone || '--'}, {selectedBgvEmp.bgv_data.hrEmail || '--'})</div>
                    <div><strong>Reason for Leaving:</strong> {selectedBgvEmp.bgv_data.reasonForLeaving || '--'}</div>
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '12px' }}>
                    {[
                      ['Aadhaar Front', 'aadhaarFront'], ['Aadhaar Back', 'aadhaarBack'],
                      ['PAN Front', 'panFront'], ['PAN Back', 'panBack'],
                      ['Passport Photo', 'passportPhoto'], ['Signature', 'scannedSignature'],
                      ['10th Marksheet', 'tenthMarksheet'], ['12th Marksheet', 'twelfthMarksheet'],
                      ['Graduation', 'graduationMarksheet'], ['Post-Graduation', 'postGraduationMarksheet'],
                      ['Salary Slip 1', 'salarySlip1'], ['Salary Slip 2', 'salarySlip2'], ['Salary Slip 3', 'salarySlip3']
                    ].map(([lbl, key]) => {
                      const f = selectedBgvEmp.bgv_data[key];
                      if (!f?.fileData) return null;
                      return (
                        <a
                          key={key}
                          href={f.fileData}
                          download={f.fileName || `${key}.png`}
                          className="btn-mini-approve"
                          style={{ textDecoration: 'none' }}
                        >
                          ⬇ {lbl}
                        </a>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ==================== 2B. EDIT EMPLOYEE (VENDOR / CLIENT & PAYMENT MODE) ==================== */}
        {/* ==================== EMPLOYEE MAPPING TAB (BILLABLE / NON BILLABLE) ==================== */}
        {activeTab === 'employee-mapping' && (() => {
          const mq = empMappingSearch.trim().toLowerCase();
          const activeEmps = employees
            .filter(e => e.employment_status !== 'Separated')
            .filter(e => !mq || e.name.toLowerCase().includes(mq) || e.employee_id.toLowerCase().includes(mq));

          return (
            <div className="admin-payroll-view">
              <div className="reg-top-bar" style={{ flexWrap: 'wrap', gap: '12px', marginBottom: '16px' }}>
                <div className="reg-title-tag">
                  <span className="purple-indicator-square"></span>
                  <div>
                    <h2 style={{ margin: 0 }}>Employee Mapping (Billable / Non Billable)</h2>
                    <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>
                      Select Billable or Non Billable for each employee to configure client/vendor rates or salary breakup.
                    </div>
                  </div>
                </div>
                <input
                  type="text"
                  placeholder="Search employee by name or #ID..."
                  value={empMappingSearch}
                  onChange={(e) => setEmpMappingSearch(e.target.value)}
                  className="greythr-date-input"
                  style={{ width: '240px' }}
                />
              </div>

              <div className="admin-card-box" style={{ overflowX: 'auto' }}>
                <table className="leave-data-table" style={{ width: '100%' }}>
                  <thead>
                    <tr>
                      <th>Employee</th>
                      <th>Type</th>
                      <th>Vendor (if any)</th>
                      <th>Billable / Non Billable</th>
                      <th>Details</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {activeEmps.map(emp => {
                      const bm = emp.billing_mapping;
                      const isRowOpen = selectedMappingEmp?.employee_id === emp.employee_id;
                      return (
                        <React.Fragment key={emp.employee_id}>
                          <tr>
                            <td>
                              <strong>{emp.name}</strong>
                              <div style={{ fontSize: '11px', color: '#64748b' }}>#{emp.employee_id}</div>
                            </td>
                            <td>{emp.worker_type || 'Employee'}</td>
                            <td>{emp.worker_type === 'Vendor' ? (emp.mapped_partner || '--') : '--'}</td>
                            <td>
                              <select
                                className="reg-select"
                                style={{ width: '155px' }}
                                value={isRowOpen ? empMappingForm.billable_status : (bm?.billable_status || '')}
                                onChange={(e) => {
                                  if (e.target.value) openEmpMapping(emp, e.target.value);
                                }}
                              >
                                <option value="">-- Select --</option>
                                <option value="Billable">Billable</option>
                                <option value="Non Billable">Non Billable</option>
                              </select>
                            </td>
                            <td style={{ fontSize: '12px', color: '#334155' }}>
                              {bm?.billable_status === 'Billable'
                                ? `${bm.client_name || '--'} · ${emp.worker_type === 'Vendor' ? `Vendor ₹${bm.vendor_rate || 0} (${bm.rate_frequency || 'Monthly'})` : `Client ₹${bm.client_rate || 0}`}`
                                : bm?.billable_status === 'Non Billable'
                                  ? 'Salary Breakup Configured'
                                  : '--'}
                            </td>
                            <td>
                              <button type="button" className="btn-mini-approve" onClick={() => openEmpMapping(emp)}>
                                {isRowOpen ? 'Editing' : 'Configure'}
                              </button>
                            </td>
                          </tr>
                          {isRowOpen && (
                            <tr>
                              <td colSpan={6} style={{ background: '#f8fafc', padding: '16px', borderBottom: '2px solid #3b82f6' }}>
                                <div className="ov-card-header" style={{ marginBottom: '12px' }}>
                                  <div>
                                    <strong>
                                      Configure Mapping — {selectedMappingEmp.name} (#{selectedMappingEmp.employee_id})
                                    </strong>
                                    {selectedMappingEmp.worker_type === 'Vendor' && (
                                      <span className="status-chip approved" style={{ marginLeft: '10px' }}>
                                        Vendor: {selectedMappingEmp.mapped_partner || 'Selected'}
                                      </span>
                                    )}
                                  </div>
                                  <button type="button" className="btn-mini-reject" onClick={() => setSelectedMappingEmp(null)}>
                                    ✕ Close
                                  </button>
                                </div>

                                <form onSubmit={handleSaveEmpMapping} className="profile-edit-form-grid">
                                  <div className="edit-field">
                                    <label>Employee / Contractor / Vendor / Client</label>
                                    <select
                                      value={empMappingForm.worker_type || 'Employee'}
                                      onChange={(e) => {
                                        const wt = e.target.value;
                                        setEmpMappingForm({
                                          ...empMappingForm,
                                          worker_type: wt,
                                          mapped_partner: '',
                                          vendor_name: wt === 'Vendor' ? '' : empMappingForm.vendor_name
                                        });
                                      }}
                                    >
                                      <option value="Employee">Employee</option>
                                      <option value="Contractor">Contractor</option>
                                      <option value="Vendor">Vendor</option>
                                      <option value="Client">Client</option>
                                    </select>
                                  </div>

                                  {(empMappingForm.worker_type === 'Vendor' || empMappingForm.worker_type === 'Client') && (
                                    <div className="edit-field">
                                      <label>
                                        {empMappingForm.worker_type === 'Client' ? 'Select Client' : 'Select Vendor'} <span className="req">*</span>
                                      </label>
                                      <select
                                        value={empMappingForm.mapped_partner || ''}
                                        onChange={(e) => {
                                          const partner = e.target.value;
                                          setEmpMappingForm({
                                            ...empMappingForm,
                                            mapped_partner: partner,
                                            vendor_name: empMappingForm.worker_type === 'Vendor' ? partner : empMappingForm.vendor_name,
                                            client_name: empMappingForm.worker_type === 'Client' && !empMappingForm.client_name ? partner : empMappingForm.client_name
                                          });
                                        }}
                                        required
                                      >
                                        <option value="">
                                          {empMappingForm.worker_type === 'Client' ? '-- Select Client --' : '-- Select Vendor --'}
                                        </option>
                                        {empMappingForm.worker_type === 'Client'
                                          ? Array.from(new Set(['Martshift', 'Syrencloud', ...Object.keys(savedMappings.clients || {})])).map(c => (
                                              <option key={c} value={c}>{c}</option>
                                            ))
                                          : Array.from(new Set(['Deltacubes', 'Codevyasa', ...Object.keys(savedMappings.vendors || {})])).map(v => (
                                              <option key={v} value={v}>{v}</option>
                                            ))}
                                      </select>
                                    </div>
                                  )}

                                  {empMappingForm.billable_status === 'Billable' ? (
                                    <>
                                      {empMappingForm.worker_type === 'Vendor' && (
                                        <div className="edit-field">
                                          <label>Vendor Name (Auto-picked)</label>
                                          <input
                                            type="text"
                                            value={empMappingForm.vendor_name || empMappingForm.mapped_partner || selectedMappingEmp.mapped_partner || ''}
                                            readOnly
                                            style={{ background: '#ffffff', fontWeight: 600 }}
                                          />
                                        </div>
                                      )}
                                      <div className="edit-field">
                                        <label>Client Name <span className="req">*</span></label>
                                        <input
                                          type="text"
                                          list="mapping-client-list"
                                          placeholder="e.g. Smartshift, Martshift, Syrencloud"
                                          value={empMappingForm.client_name}
                                          onChange={(e) => setEmpMappingForm({ ...empMappingForm, client_name: e.target.value })}
                                          required
                                        />
                                        <datalist id="mapping-client-list">
                                          {Array.from(new Set(['Smartshift', 'Martshift', 'Syrencloud', 'Crateful', 'Stake MFG', ...Object.keys(savedMappings.clients || {})])).map(c => (
                                            <option key={c} value={c} />
                                          ))}
                                        </datalist>
                                      </div>
                                      {empMappingForm.worker_type === 'Vendor' ? (
                                        <>
                                          <div className="edit-field">
                                            <label>Vendor Rate (₹) <span className="req">*</span></label>
                                            <input
                                              type="number"
                                              value={empMappingForm.vendor_rate}
                                              onChange={(e) => setEmpMappingForm({ ...empMappingForm, vendor_rate: e.target.value })}
                                              required
                                            />
                                          </div>
                                          <div className="edit-field">
                                            <label>Rate (Hourly / Daily / Monthly) <span className="req">*</span></label>
                                            <select
                                              value={empMappingForm.rate_frequency}
                                              onChange={(e) => setEmpMappingForm({ ...empMappingForm, rate_frequency: e.target.value })}
                                            >
                                              <option value="Hourly">Hourly</option>
                                              <option value="Daily">Daily</option>
                                              <option value="Monthly">Monthly</option>
                                            </select>
                                          </div>
                                          <div className="edit-field">
                                            <label>Client Rate (₹)</label>
                                            <input
                                              type="number"
                                              value={empMappingForm.client_rate}
                                              onChange={(e) => setEmpMappingForm({ ...empMappingForm, client_rate: e.target.value })}
                                            />
                                          </div>
                                        </>
                                      ) : (
                                        <div className="edit-field">
                                          <label>Client Rate (₹) <span className="req">*</span></label>
                                          <input
                                            type="number"
                                            value={empMappingForm.client_rate}
                                            onChange={(e) => setEmpMappingForm({ ...empMappingForm, client_rate: e.target.value })}
                                            required
                                          />
                                        </div>
                                      )}
                                    </>
                                  ) : (
                                    <>
                                      <div className="edit-field">
                                        <label>CTC (₹)</label>
                                        <input type="number" value={empMappingForm.yearly_ctc} onChange={e => setEmpMappingForm({ ...empMappingForm, yearly_ctc: e.target.value })} required />
                                      </div>
                                      <div className="edit-field">
                                        <label>Basic Salary (₹)</label>
                                        <input type="number" value={empMappingForm.yearly_basic} onChange={e => setEmpMappingForm({ ...empMappingForm, yearly_basic: e.target.value })} required />
                                      </div>
                                      <div className="edit-field">
                                        <label>House Rent Allowance (HRA) (₹)</label>
                                        <input type="number" value={empMappingForm.yearly_hra} onChange={e => setEmpMappingForm({ ...empMappingForm, yearly_hra: e.target.value })} required />
                                      </div>
                                      <div className="edit-field">
                                        <label>Conveyance Allowance (₹)</label>
                                        <input type="number" value={empMappingForm.yearly_conveyance} onChange={e => setEmpMappingForm({ ...empMappingForm, yearly_conveyance: e.target.value })} />
                                      </div>
                                      <div className="edit-field">
                                        <label>Leave Travel Allowance (LTA) (₹)</label>
                                        <input type="number" value={empMappingForm.yearly_lta} onChange={e => setEmpMappingForm({ ...empMappingForm, yearly_lta: e.target.value })} />
                                      </div>
                                      <div className="edit-field">
                                        <label>Medical Allowance / Insurance (₹)</label>
                                        <input type="number" value={empMappingForm.yearly_medical} onChange={e => setEmpMappingForm({ ...empMappingForm, yearly_medical: e.target.value })} />
                                      </div>
                                      <div className="edit-field">
                                        <label>Special Allowance (₹)</label>
                                        <input type="number" value={empMappingForm.yearly_special} onChange={e => setEmpMappingForm({ ...empMappingForm, yearly_special: e.target.value })} required />
                                      </div>
                                      <div className="edit-field">
                                        <label>PF (₹)</label>
                                        <input type="number" value={empMappingForm.yearly_pf} onChange={e => setEmpMappingForm({ ...empMappingForm, yearly_pf: e.target.value })} />
                                      </div>
                                      <div className="edit-field">
                                        <label>TDS (₹)</label>
                                        <input type="number" value={empMappingForm.yearly_tds} onChange={e => setEmpMappingForm({ ...empMappingForm, yearly_tds: e.target.value })} />
                                      </div>
                                      <div className="edit-field">
                                        <label>Bank Name</label>
                                        <input type="text" value={empMappingForm.bank_name} onChange={e => setEmpMappingForm({ ...empMappingForm, bank_name: e.target.value })} />
                                      </div>
                                      <div className="edit-field">
                                        <label>Account Holder Name</label>
                                        <input type="text" value={empMappingForm.account_holder_name} onChange={e => setEmpMappingForm({ ...empMappingForm, account_holder_name: e.target.value })} />
                                      </div>
                                      <div className="edit-field">
                                        <label>Account Number</label>
                                        <input type="text" value={empMappingForm.account_number} onChange={e => setEmpMappingForm({ ...empMappingForm, account_number: e.target.value })} />
                                      </div>
                                      <div className="edit-field">
                                        <label>IFSC Code</label>
                                        <input type="text" value={empMappingForm.ifsc_code} onChange={e => setEmpMappingForm({ ...empMappingForm, ifsc_code: e.target.value })} />
                                      </div>

                                      <div style={{ gridColumn: '1 / -1', marginTop: '10px', paddingTop: '10px', borderTop: '1px solid #cbd5e1' }}>
                                        <h4 style={{ margin: '0 0 10px 0', color: '#0f172a', fontSize: '14px', fontWeight: 700 }}>
                                          Review Monthly Breakup <span style={{ fontWeight: 400, fontSize: '12px', color: '#64748b' }}>(Auto-calculated: Yearly / 12)</span>
                                        </h4>
                                        <div className="profile-edit-form-grid">
                                          {[
                                            ['Monthly CTC (₹)', empMappingForm.yearly_ctc],
                                            ['Monthly Basic Salary (₹)', empMappingForm.yearly_basic],
                                            ['Monthly House Rent Allowance (HRA) (₹)', empMappingForm.yearly_hra],
                                            ['Monthly Conveyance Allowance (₹)', empMappingForm.yearly_conveyance],
                                            ['Monthly Leave Travel Allowance (LTA) (₹)', empMappingForm.yearly_lta],
                                            ['Monthly Medical Allowance / Insurance (₹)', empMappingForm.yearly_medical],
                                            ['Monthly Special Allowance (₹)', empMappingForm.yearly_special],
                                            ['Monthly PF (₹)', empMappingForm.yearly_pf],
                                            ['Monthly TDS (₹)', empMappingForm.yearly_tds]
                                          ].map(([label, val]) => (
                                            <div className="edit-field" key={label}>
                                              <label>{label}</label>
                                              <input type="number" value={Math.round((Number(val) || 0) / 12)} readOnly style={{ background: '#ffffff', fontWeight: 600 }} />
                                            </div>
                                          ))}
                                        </div>
                                      </div>
                                    </>
                                  )}

                                  <div style={{ gridColumn: '1 / -1', display: 'flex', gap: '10px', marginTop: '8px' }}>
                                    <button type="submit" className="greythr-blue-btn" disabled={savingEmpMapping}>
                                      {savingEmpMapping ? 'Saving...' : 'Save Mapping'}
                                    </button>
                                  </div>
                                </form>
                              </td>
                            </tr>
                          )}
                        </React.Fragment>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          );
        })()}

        {(activeTab === 'edit-employee' || activeTab === 'client-management') && (() => {
          const isClientTab = activeTab === 'client-management';
          const vcMode = isClientTab ? 'client' : 'vendor';
          const vcAction = editEmpForm.vcAction || 'select';
          const isClient = isClientTab;

          const VENDOR_PRESETS = {
            Deltacubes: {
              vendorOrClientName: 'Deltacubes',
              contactPersonName: 'Rohan Sharma',
              contactPersonDesignation: 'Accounts Manager',
              phoneNumber: '+91 9810452310',
              emailAddress: 'accounts@deltacubes.in',
              registeredOfficeAddress: 'Plot 42, Sector 18, Gurugram, Haryana 122015',
              vendorBank: 'HDFC Bank',
              vendorAccountHolderName: 'Deltacubes Technologies Pvt Ltd',
              vendorIfscCode: 'HDFC0001423',
              swift: 'HDFCINBB',
              registrationLegalDetails: 'Private Limited — ROC Delhi',
              panNumber: 'AABCD1234E',
              gstNumber: '06AABCD1234E1Z5',
              tanNumber: 'DELT10492A',
              msmeNumber: 'UDYAM-HR-05-0012345',
              cinNumber: 'U72900HR2020PTC089123'
            },
            Codevyasa: {
              vendorOrClientName: 'Codevyasa',
              contactPersonName: 'Ananya Verma',
              contactPersonDesignation: 'Finance Lead',
              phoneNumber: '+91 9845123789',
              emailAddress: 'accounts@codevyasa.com',
              registeredOfficeAddress: '27th Main Road, HSR Layout Sector 2, Bengaluru, Karnataka 560102',
              vendorBank: 'ICICI Bank',
              vendorAccountHolderName: 'Codevyasa Solutions Pvt Ltd',
              vendorIfscCode: 'ICIC0000482',
              swift: 'ICICINBB',
              registrationLegalDetails: 'Private Limited — ROC Bengaluru',
              panNumber: 'AABCC5678F',
              gstNumber: '29AABCC5678F1Z2',
              tanNumber: 'BLRC20814B',
              msmeNumber: 'UDYAM-KR-03-0045678',
              cinNumber: 'U72200KA2021PTC145678'
            }
          };

          const CLIENT_PRESETS = {
            Martshift: {
              vendorOrClientName: 'Martshift',
              contactPersonName: 'Vikram Mehta',
              contactPersonDesignation: 'VP Finance',
              phoneNumber: '+91 9820112233',
              emailAddress: 'accounts@martshift.com',
              registeredOfficeAddress: 'Level 8, One BKC, Bandra Kurla Complex, Mumbai 400051',
              clientBank: 'Axis Bank',
              clientDetails: 'Martshift Retail Tech Pvt Ltd',
              clientAccountHolderName: 'Martshift Retail Tech Pvt Ltd',
              clientIfscCode: 'UTIB0000231',
              swift: 'AXISINBB',
              registrationLegalDetails: 'Private Limited — ROC Mumbai',
              panNumber: 'AABCM9012K',
              gstNumber: '27AABCM9012K1Z8',
              tanNumber: 'MUMM30912C',
              msmeNumber: 'UDYAM-MH-19-0078901',
              cinNumber: 'U74999MH2019PTC321456'
            },
            Syrencloud: {
              vendorOrClientName: 'Syrencloud',
              contactPersonName: 'Neha Kapoor',
              contactPersonDesignation: 'Head of Procurement',
              phoneNumber: '+91 9910334455',
              emailAddress: 'accounts@syrencloud.io',
              registeredOfficeAddress: 'Tower B, DLF Cyber City, Phase III, Gurugram 122002',
              clientBank: 'Kotak Mahindra Bank',
              clientDetails: 'Syrencloud Systems India Pvt Ltd',
              clientAccountHolderName: 'Syrencloud Systems India Pvt Ltd',
              clientIfscCode: 'KKBK0000172',
              swift: 'KKBKINBB',
              registrationLegalDetails: 'Private Limited — ROC Delhi',
              panNumber: 'AABCS3456L',
              gstNumber: '06AABCS3456L1Z4',
              tanNumber: 'DELS40123D',
              msmeNumber: 'UDYAM-HR-05-0098765',
              cinNumber: 'U72900HR2022PTC102345'
            }
          };

          const clearVcFields = (nextType, nextAction) => ({
            ...editEmpForm,
            vendorOrClientType: nextType,
            vcAction: nextAction,
            vendorOrClientName: '',
            contactPersonName: '',
            contactPersonDesignation: '',
            phoneNumber: '',
            emailAddress: '',
            registeredOfficeAddress: '',
            vendorBank: '',
            vendorAccountHolderName: '',
            vendorIfscCode: '',
            clientBank: '',
            clientDetails: '',
            clientAccountHolderName: '',
            clientIfscCode: '',
            swift: '',
            registrationLegalDetails: '',
            panNumber: '',
            gstNumber: '',
            tanNumber: '',
            msmeNumber: '',
            cinNumber: '',
            billableStatus: 'Billable',
            employmentType: 'FTE',
            mappedClientName: '',
            clientRateInr: '0',
            billingFrequency: '-'
          });

          const vcFields = isClient
            ? [
                ['contactPersonName', 'Client Contact Person', 'Enter Contact Person Name'],
                ['emailAddress', 'Accounts Mail ID', 'Enter Accounts Email Address'],
                ['registeredOfficeAddress', 'Office Address', 'Enter Office Address'],
                ['clientBank', 'Client Bank', 'Enter Client Bank'],
                ['clientAccountHolderName', 'Client Account Holder Name', 'Enter Client Account Holder Name'],
                ['clientIfscCode', 'Client IFSC Code', 'Enter Client IFSC Code'],
                ['clientDetails', 'Client Details', 'Enter Client Details'],
                ['gstNumber', 'GSTIN', 'Enter GSTIN'],
                ['panNumber', 'PAN', 'Enter PAN Number'],
                ['contactPersonDesignation', 'Designation of Contact Person', 'Enter Designation'],
                ['phoneNumber', 'Phone Number', 'Enter Phone Number'],
                ['swift', 'SWIFT', 'Enter SWIFT Code'],
                ['tanNumber', 'TAN Number (if applicable)', 'Enter TAN Number'],
                ['cinNumber', 'CIN Number (if applicable)', 'Enter CIN Number']
              ]
            : [
                ['contactPersonName', 'Vendor Contact Person', 'Enter Contact Person Name'],
                ['emailAddress', 'Accounts Mail ID (Vendor)', 'Enter Accounts Email Address'],
                ['registeredOfficeAddress', 'Office Address', 'Enter Office Address'],
                ['vendorBank', 'Vendor Bank', 'Enter Vendor Bank'],
                ['vendorAccountHolderName', 'Vendor Account Holder Name', 'Enter Vendor Account Holder Name'],
                ['vendorIfscCode', 'Vendor IFSC Code', 'Enter Vendor IFSC Code'],
                ['gstNumber', 'GSTIN', 'Enter GSTIN'],
                ['panNumber', 'PAN', 'Enter PAN Number'],
                ['contactPersonDesignation', 'Designation of Contact Person', 'Enter Designation'],
                ['phoneNumber', 'Phone Number', 'Enter Phone Number'],
                ['tanNumber', 'TAN Number (if applicable)', 'Enter TAN Number'],
                ['cinNumber', 'CIN Number (if applicable)', 'Enter CIN Number']
              ];

          return (
            <div className="admin-wizard-container">
              <div className="admin-card-box">
                <div className="ov-card-header" style={{ marginBottom: '16px' }}>
                  <div>
                    <h3 className="wizard-step-title" style={{ margin: 0 }}>
                      {isClientTab ? 'Client Management — Client Details & Payment Mode' : 'Vendor Management — Vendor Details & Payment Mode'}
                    </h3>
                    <p className="pane-desc" style={{ margin: '4px 0 0 0' }}>
                      {isClientTab ? 'Select or add a Client to configure details and Payment Mode.' : 'Select or add a Vendor to configure details and Payment Mode.'}
                    </p>
                  </div>
                  <div className="welcome-dashboard-switcher" style={{ margin: 0 }}>
                    <button type="button" className={`wd-pill ${editEmpStep === 1 ? 'active' : ''}`} onClick={() => setEditEmpStep(1)}>
                      {isClientTab ? '1. Client Details' : '1. Vendor Details'}
                    </button>
                    <button type="button" className={`wd-pill ${editEmpStep === 2 ? 'active' : ''}`} onClick={() => setEditEmpStep(2)}>
                      2. Payment Mode
                    </button>
                  </div>
                </div>

                {editEmpStep === 1 && (vcMode === 'vendor' || vcMode === 'client') && (
                  <div className="position-fields-grid">
                    <div className="pos-field">
                      <label>{isClient ? 'Client Company Name' : 'Vendor Company Name'}</label>
                      <select
                        value={vcAction === 'edit' ? 'Custom' : (editEmpForm.vendorOrClientName || '')}
                        onChange={(e) => {
                          const chosen = e.target.value;
                          if (chosen === 'Custom') {
                            setEditEmpForm(clearVcFields(vcMode, 'edit'));
                          } else {
                            const savedBucket = isClient ? savedMappings.clients : savedMappings.vendors;
                            const preset =
                              (savedBucket && savedBucket[chosen]) ||
                              (isClient ? CLIENT_PRESETS[chosen] : VENDOR_PRESETS[chosen]);
                            if (preset) {
                              setEditEmpForm({ ...clearVcFields(vcMode, 'select'), ...preset });
                            } else {
                              setEditEmpForm(clearVcFields(vcMode, 'select'));
                            }
                          }
                        }}
                        className="reg-select"
                      >
                        <option value="">{isClient ? '-- Select Client --' : '-- Select Vendor --'}</option>
                        {isClient
                          ? Array.from(new Set(['Martshift', 'Syrencloud', ...Object.keys(savedMappings.clients || {})])).map(c => (
                              <option key={c} value={c}>{c}</option>
                            ))
                          : Array.from(new Set(['Deltacubes', 'Codevyasa', ...Object.keys(savedMappings.vendors || {})])).map(v => (
                              <option key={v} value={v}>{v}</option>
                            ))}
                        <option value="Custom">Custom (Enter New)</option>
                      </select>
                    </div>

                    {vcAction === 'edit' && (
                      <div className="pos-field">
                        <label>{isClient ? 'Custom Client Name *' : 'Custom Vendor Name *'}</label>
                        <input
                          type="text"
                          placeholder={isClient ? 'Enter Client Company Name' : 'Enter Vendor Company Name'}
                          value={editEmpForm.vendorOrClientName || ''}
                          onChange={(e) => setEditEmpForm({ ...editEmpForm, vendorOrClientName: e.target.value })}
                        />
                      </div>
                    )}

                    {vcFields.map(([key, label, placeholder]) => (
                      <div key={key} className="pos-field">
                        <label>{label}</label>
                        <input
                          type={key === 'emailAddress' ? 'email' : 'text'}
                          placeholder={placeholder}
                          value={editEmpForm[key] || ''}
                          onChange={(e) => setEditEmpForm({ ...editEmpForm, [key]: e.target.value })}
                        />
                      </div>
                    ))}
                  </div>
                )}

                {editEmpStep === 2 && (
                  <div className="statutory-form-wrap" style={{ maxWidth: '540px' }}>
                    <h4 style={{ marginBottom: '12px', color: '#1e293b' }}>Step 2: Payment Mode</h4>
                    <div className="w-field-row">
                      <label>Payment Type</label>
                      <select
                        value={editEmpForm.paymentType}
                        onChange={(e) => setEditEmpForm({ ...editEmpForm, paymentType: e.target.value })}
                      >
                        <option value="Bank Transfer">Bank Transfer</option>
                        <option value="Cash">Cash</option>
                        <option value="Cheque">Cheque</option>
                        <option value="Demand Draft">Demand Draft</option>
                      </select>
                    </div>

                    {editEmpForm.paymentType === 'Bank Transfer' && (
                      <>
                        <div className="w-field-row">
                          <label>Bank Name</label>
                          <input
                            type="text"
                            placeholder="e.g. HDFC Bank"
                            value={editEmpForm.bankName}
                            onChange={(e) => setEditEmpForm({ ...editEmpForm, bankName: e.target.value })}
                          />
                        </div>
                        <div className="w-field-row">
                          <label>Account Number</label>
                          <input
                            type="text"
                            placeholder="Bank Account No."
                            value={editEmpForm.accountNumber}
                            onChange={(e) => setEditEmpForm({ ...editEmpForm, accountNumber: e.target.value })}
                          />
                        </div>
                        <div className="w-field-row">
                          <label>IFSC Code</label>
                          <input
                            type="text"
                            placeholder="e.g. HDFC0001234"
                            value={editEmpForm.ifscCode}
                            onChange={(e) => setEditEmpForm({ ...editEmpForm, ifscCode: e.target.value.toUpperCase() })}
                          />
                        </div>
                      </>
                    )}
                  </div>
                )}

                <div className="wizard-bottom-bar" style={{ marginTop: '20px' }}>
                  <button
                    type="button"
                    className="btn-wizard-outline"
                    disabled={editEmpStep === 1}
                    onClick={() => setEditEmpStep(1)}
                  >
                    ← Previous
                  </button>

                  {editEmpStep === 1 ? (
                    <>
                      <button
                        type="button"
                        className="btn-wizard-primary"
                        disabled={vcMode === 'none'}
                        onClick={() => setEditEmpStep(2)}
                      >
                        Next →
                      </button>
                      <button
                        type="button"
                        className="btn-wizard-save"
                        disabled={savingEditEmp || vcMode === 'none'}
                        onClick={handleSaveEditEmployee}
                      >
                        {savingEditEmp ? 'Saving...' : (isClientTab ? '✓ Save Client' : '✓ Save Vendor')}
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      className="btn-wizard-save"
                      disabled={savingEditEmp || vcMode === 'none'}
                      onClick={handleSaveEditEmployee}
                    >
                      {savingEditEmp ? 'Saving...' : (isClientTab ? '✓ Save Client' : '✓ Save Vendor')}
                    </button>
                  )}

                  <button
                    type="button"
                    className="btn-wizard-outline"
                    onClick={() => { setEditEmpId(''); setEditEmpStep(1); setEditEmpForm(initialEditEmpForm); setActiveTab('welcome'); }}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          );
        })()}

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
                  <input
                    type="text"
                    value={sepForm.reason}
                    onChange={(e) => setSepForm({ ...sepForm, reason: e.target.value })}
                    placeholder="Enter reason for leaving"
                    required
                  />
                </div>

                <div className="edit-field">
                  <label>Resignation Submitted Date</label>
                  <input
                    type="date"
                    value={sepForm.resignationDate}
                    onChange={(e) => {
                      const nextDate = e.target.value;
                      setSepForm({
                        ...sepForm,
                        resignationDate: nextDate,
                        lastWorkingDay: addDaysToIso(nextDate, sepForm.noticePeriod)
                      });
                    }}
                  />
                </div>

                <div className="edit-field">
                  <label>Last Working Day (LWD) — Auto-calculated</label>
                  <input
                    type="date"
                    value={sepForm.lastWorkingDay}
                    readOnly
                    disabled
                    style={{ background: '#f1f5f9', color: '#334155', cursor: 'not-allowed', fontWeight: '600' }}
                  />
                </div>

                <div className="edit-field">
                  <label>Notice Period (Days)</label>
                  <input
                    type="number"
                    value={sepForm.noticePeriod}
                    onChange={(e) => {
                      const nextNotice = e.target.value;
                      setSepForm({
                        ...sepForm,
                        noticePeriod: nextNotice,
                        lastWorkingDay: addDaysToIso(sepForm.resignationDate, nextNotice)
                      });
                    }}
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

                <div className="edit-field" style={{ gridColumn: '1 / -1', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '12px 14px' }}>
                  <label style={{ marginBottom: '8px', display: 'block', fontWeight: '700', color: '#0f172a' }}>
                    Exit Clearance Checklist
                  </label>
                  <div style={{ display: 'flex', gap: '18px', flexWrap: 'wrap', alignItems: 'center' }}>
                    <label className="checkbox-opt">
                      <input
                        type="checkbox"
                        checked={sepForm.assetsTaken}
                        onChange={(e) => {
                          const checked = e.target.checked;
                          setSepForm({
                            ...sepForm,
                            assetsTaken: checked,
                            checklistNotNow: checked && sepForm.idBlocked ? false : sepForm.checklistNotNow
                          });
                        }}
                      /> All Assets Taken / Returned
                    </label>
                    <label className="checkbox-opt">
                      <input
                        type="checkbox"
                        checked={sepForm.idBlocked}
                        onChange={(e) => {
                          const checked = e.target.checked;
                          setSepForm({
                            ...sepForm,
                            idBlocked: checked,
                            checklistNotNow: checked && sepForm.assetsTaken ? false : sepForm.checklistNotNow
                          });
                        }}
                      /> Company ID / Access Blocked
                    </label>
                    <label className="checkbox-opt" style={{ color: '#b45309', fontWeight: '600' }}>
                      <input
                        type="checkbox"
                        checked={sepForm.checklistNotNow}
                        onChange={(e) => setSepForm({ ...sepForm, checklistNotNow: e.target.checked })}
                      /> Not Now (Send reminder mail to HR next day until submitted)
                    </label>
                  </div>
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
                      <th>Exit Checklist</th>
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
                          {s.checklist_submitted ? (
                            <span className="status-chip approved">Submitted (Assets &amp; ID)</span>
                          ) : (
                            <span className="status-chip pending">
                              Pending ({s.assets_taken ? 'Assets ✓' : 'Assets ✕'}, {s.id_blocked ? 'ID ✓' : 'ID ✕'})
                            </span>
                          )}
                        </td>
                        <td style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                          {!s.checklist_submitted && (
                            <button className="greythr-blue-btn" style={{ padding: '4px 10px', fontSize: '11.5px' }} onClick={() => handleMarkChecklistSubmitted(s)}>
                              Mark Checklist Submitted
                            </button>
                          )}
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
            <div className="reg-top-bar" style={{ flexWrap: 'wrap', gap: '12px', alignItems: 'center' }}>
              <div className="reg-title-tag" style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                <span className="purple-indicator-square"></span>
                <h2 style={{ margin: 0 }}>Employee Attendance</h2>
                {srTrackMeta && srTrackMeta.dateRecordsCount > 0 && (
                  <span className="status-chip approved" title="Synced from SR TRACK DeskTime API">
                    SR TRACK: {srTrackMeta.matchedCount}/{srTrackMeta.dateRecordsCount} matched
                  </span>
                )}
              </div>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                <span className="status-chip pending" title="Automatically syncs every night at 12:00 AM IST">
                  Auto-Sync: 12:00 AM IST
                </span>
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

            <div className="admin-card-box" style={{ marginBottom: '16px', display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
                <div className="welcome-dashboard-switcher" style={{ margin: 0 }}>
                  <button
                    type="button"
                    className={`wd-pill ${activityViewMode === 'daily' ? 'active' : ''}`}
                    onClick={() => setActivityViewMode('daily')}
                  >
                    Daily
                  </button>
                  <button
                    type="button"
                    className={`wd-pill ${activityViewMode === 'monthly' ? 'active' : ''}`}
                    onClick={() => setActivityViewMode('monthly')}
                  >
                    Monthly
                  </button>
                </div>
                {activityViewMode === 'daily' ? (
                  <input
                    type="date"
                    value={activityDate}
                    onChange={(e) => {
                      setActivityDate(e.target.value);
                      if (e.target.value) setActivityMonth(e.target.value.slice(0, 7));
                    }}
                    className="greythr-date-input"
                    style={{ width: '150px', height: '36px' }}
                  />
                ) : (
                  <input
                    type="month"
                    value={activityMonth}
                    onChange={(e) => setActivityMonth(e.target.value)}
                    className="greythr-date-input"
                    style={{ width: '150px', height: '36px' }}
                  />
                )}
              </div>

              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
                <input
                  type="text"
                  placeholder="Search employee or ID..."
                  value={activitySearch}
                  onChange={(e) => setActivitySearch(e.target.value)}
                  className="reg-input"
                  style={{ width: '210px', height: '36px' }}
                />
                <select
                  value={activityCompanyFilter}
                  onChange={(e) => setActivityCompanyFilter(e.target.value)}
                  className="reg-select"
                  style={{ width: '165px', height: '36px' }}
                >
                  <option value="All">All Companies</option>
                  <option value="Steady Rabbit">Steady Rabbit</option>
                  <option value="Torno Solution">Torno Solution</option>
                </select>
                <select
                  value={activityStatusFilter}
                  onChange={(e) => setActivityStatusFilter(e.target.value)}
                  className="reg-select"
                  style={{ width: '180px', height: '36px' }}
                >
                  <option value="All">All Statuses</option>
                  <option value="Present">Present / Signed In</option>
                  <option value="Late In">Late In</option>
                  <option value="Absent">Absent / Not Signed In</option>
                  <option value="Leave">On Leave</option>
                  <option value="RegAlert">Pending Reg Request</option>
                </select>
              </div>
            </div>

            {activityViewMode === 'monthly' ? (
              <div className="monthly-activity-split">
                <div className="admin-card-box" style={{ padding: 0, overflowX: 'auto' }}>
                  <table className="leave-data-table" style={{ margin: 0 }}>
                    <thead>
                      <tr>
                        <th>Employee</th>
                        <th>Company</th>
                        <th>Present</th>
                        <th>Late</th>
                        <th>Absent</th>
                        <th>SR TRACK Hrs (Month)</th>
                        <th>Avg Efficiency</th>
                        <th>Month Sheet</th>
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
                              {emp.company}
                              <div style={{ fontSize: '11px', color: '#7a869a' }}>{emp.location}</div>
                            </td>
                            <td>
                              <strong style={{ color: '#2e7d32' }}>{emp.monthly_stats?.presentCount || 0}</strong>
                              {(emp.monthly_stats?.desktimePresentCount > 0 || emp.monthly_stats?.greythrPresentCount > 0) && (
                                <div style={{ fontSize: '10.5px', color: '#64748b', whiteSpace: 'nowrap' }}>
                                  DT: {emp.monthly_stats?.desktimePresentCount || 0} · greytHR: {emp.monthly_stats?.greythrPresentCount || 0}
                                </div>
                              )}
                            </td>
                            <td><span style={{ color: emp.monthly_stats?.lateInCount > 0 ? '#d97706' : '#64748b' }}>{emp.monthly_stats?.lateInCount || 0}</span></td>
                            <td><span style={{ color: emp.monthly_stats?.absentCount > 0 ? '#dc2626' : '#64748b' }}>{emp.monthly_stats?.absentCount || 0}</span></td>
                            <td style={{ whiteSpace: 'nowrap' }}>
                              {formatWorkHrs(emp.sr_month_stats?.totalWorkSec || emp.monthly_stats?.totalMonthSeconds || 0)}
                            </td>
                            <td>
                              {emp.sr_month_stats?.avgEfficiencyPct !== null && emp.sr_month_stats?.avgEfficiencyPct !== undefined ? (
                                <span className={`status-chip ${emp.sr_month_stats.avgEfficiencyPct >= 80 ? 'approved' : emp.sr_month_stats.avgEfficiencyPct >= 50 ? 'pending' : 'rejected'}`}>
                                  {emp.sr_month_stats.avgEfficiencyPct}%
                                </span>
                              ) : (
                                <span style={{ color: '#94a3b8', fontSize: '12px' }}>--</span>
                              )}
                            </td>
                            <td>
                              <button
                                type="button"
                                className="btn-mini-approve"
                                onClick={() => setSelectedMonthEmp(emp)}
                              >
                                View Days
                              </button>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>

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
                          <th>Active / Productive</th>
                          <th>Efficiency</th>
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
                            <td>{d.sr_track?.hoursAtWork || formatWorkHrs(d.work_seconds)}</td>
                            <td>
                              {d.sr_track ? (
                                <span style={{ fontSize: '12px' }}>
                                  {d.sr_track.activeTime} / {d.sr_track.productiveTime}
                                </span>
                              ) : '--'}
                            </td>
                            <td>
                              {d.sr_track ? (
                                <span className={`status-chip ${d.sr_track.efficiencyPct >= 80 ? 'approved' : d.sr_track.efficiencyPct >= 50 ? 'pending' : 'rejected'}`}>
                                  {d.sr_track.efficiencyPct}%
                                </span>
                              ) : '--'}
                            </td>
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
              <div className="admin-card-box" style={{ padding: 0, overflowX: 'auto' }}>
                <table className="leave-data-table" style={{ margin: 0 }}>
                  <thead>
                    <tr>
                      <th>Employee</th>
                      <th>Company</th>
                      <th>Shift (10 AM – 7 PM)</th>
                      <th>Hours at Work</th>
                      <th>Active / Productive</th>
                      <th>Efficiency</th>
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
                          {emp.company}
                          <div style={{ fontSize: '11px', color: '#7a869a' }}>{emp.location}</div>
                        </td>
                        <td style={{ minWidth: '200px' }}>
                          {renderShiftBar(emp)}
                          <div style={{ fontSize: '11px', color: '#64748b', marginTop: '3px', whiteSpace: 'nowrap' }}>
                            In: <strong>{emp.sign_in || '--'}</strong> · Out: <strong>{emp.sign_out || '--'}</strong>
                          </div>
                        </td>
                        <td style={{ whiteSpace: 'nowrap' }}>{emp.sr_track?.hoursAtWork || formatWorkHrs(emp.total_work_seconds)}</td>
                        <td style={{ whiteSpace: 'nowrap', fontSize: '12px' }}>
                          {emp.sr_track ? `${emp.sr_track.activeTime} / ${emp.sr_track.productiveTime}` : '--'}
                        </td>
                        <td>
                          {emp.sr_track ? (
                            <span className={`status-chip ${emp.sr_track.efficiencyPct >= 80 ? 'approved' : emp.sr_track.efficiencyPct >= 50 ? 'pending' : 'rejected'}`}>
                              {emp.sr_track.efficiencyPct}%
                            </span>
                          ) : '--'}
                        </td>
                        <td style={{ whiteSpace: 'nowrap' }}>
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
              </div>
            )}

            {srTrackMeta?.unmatchedRows?.length > 0 && (
              <details className="admin-card-box" style={{ marginTop: '14px' }}>
                <summary style={{ cursor: 'pointer', fontSize: '13px', fontWeight: '600', color: '#475569' }}>
                  Unmatched SR TRACK Users ({srTrackMeta.unmatchedRows.length}) — click to expand
                </summary>
                <div style={{ overflowX: 'auto', marginTop: '10px' }}>
                  <table className="leave-data-table" style={{ margin: 0 }}>
                    <thead>
                      <tr>
                        <th>SR TRACK Name</th>
                        <th>Email</th>
                        <th>Team</th>
                        <th>Clock In</th>
                        <th>Clock Out</th>
                        <th>Hours at Work</th>
                        <th>Efficiency</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {srTrackMeta.unmatchedRows.map(u => (
                        <tr key={`${u.email}-${u.date}`}>
                          <td><strong>{u.employeeName}</strong></td>
                          <td>{u.email}</td>
                          <td>{u.teamName || '--'}</td>
                          <td>{u.clockIn}</td>
                          <td>{u.clockOut}</td>
                          <td>{u.hoursAtWork}</td>
                          <td>{u.efficiencyPct}%</td>
                          <td><span className={`status-chip ${u.status === 'Present' ? 'approved' : 'pending'}`}>{u.status}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </details>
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

            {/* All Employee Data Inspector (Dropdown) */}
            <div className="admin-card-box" style={{ padding: '20px 24px', border: '1.5px solid #cbd5e1' }}>
              <div className="ov-card-header" style={{ flexWrap: 'wrap', gap: '14px', marginBottom: 0 }}>
                <div>
                  <div style={{ fontSize: '20px', fontWeight: '700', color: '#0f172a', letterSpacing: '-0.01em' }}>
                    Inspect Complete Employee Data
                  </div>
                  <div style={{ fontSize: '13.5px', fontWeight: '500', color: '#475569', marginTop: '3px' }}>
                    Select any employee to view all Basic, Position, Vendor/Client, Payment, and BGV details
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
                  <select
                    value={overviewInspectEmpId}
                    onChange={(e) => setOverviewInspectEmpId(e.target.value)}
                    className="reg-select"
                    style={{ minWidth: '340px', fontSize: '15px', fontWeight: '600', padding: '10px 14px', border: '1.5px solid #94a3b8' }}
                  >
                    <option value="">-- Select Employee to View All Data --</option>
                    {employees.map(emp => (
                      <option key={emp.employee_id} value={emp.employee_id}>
                        {emp.name} (#{emp.employee_id})
                      </option>
                    ))}
                  </select>
                  {overviewInspectEmpId && (
                    <button
                      type="button"
                      className="btn-mini-approve"
                      onClick={() => {
                        handleSelectEditEmployee(overviewInspectEmpId);
                        setActiveTab('edit-employee');
                      }}
                    >
                      ✏️ Edit Vendor / Payment
                    </button>
                  )}
                </div>
              </div>

              {(() => {
                const emp = employees.find(e => e.employee_id === overviewInspectEmpId);
                if (!emp) return null;
                const basic = emp.onboarding_details?.basic || {};
                const vcType = emp.onboarding_details?.vendorOrClientType || 'none';
                const vc = emp.onboarding_details?.vendorClient || emp.onboarding_details?.position || {};
                const pay = emp.onboarding_details?.payment || {};
                const bgv = emp.bgv_data || null;

                return (
                  <div className="salary-inspect-box" style={{ marginTop: '14px' }}>
                    <div className="inspect-header-bar">
                      <strong>{emp.name} (#{emp.employee_id}) — {emp.employment_status}</strong>
                      <span className="status-chip approved">{emp.company} · {emp.location}</span>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '10px', fontSize: '12.5px', marginTop: '12px' }}>
                      <div><strong>Official Email:</strong> {emp.email || '--'}</div>
                      <div><strong>Mobile Number:</strong> {emp.mobile || basic.mobileNumber || emp.extension_no || '--'}</div>
                      <div><strong>Date of Birth:</strong> {emp.dob || '--'}</div>
                      <div><strong>Gender:</strong> {emp.gender || basic.gender || '--'}</div>
                      <div><strong>Blood Group:</strong> {emp.blood_group || '--'}</div>
                      <div><strong>Aadhaar Number:</strong> {basic.aadhaarNumber || '--'}</div>
                      <div><strong>Date of Joining:</strong> {emp.date_of_joining || '--'}</div>
                      <div><strong>Probation Period:</strong> {basic.probationPeriod || '90'} Days</div>
                      <div><strong>Department:</strong> {emp.department || '--'}</div>
                      <div><strong>Designation:</strong> {emp.designation || '--'}</div>
                      <div><strong>Attendance Scheme:</strong> {emp.attendance_scheme || '--'}</div>
                      <div><strong>Father&apos;s Name:</strong> {emp.father_name || basic.fatherName || '--'}</div>
                      <div><strong>Spouse Name:</strong> {emp.spouse_name || basic.spouseName || '--'}</div>
                      <div><strong>Emergency Contact:</strong> {emp.emergency_contact_name || '--'} ({emp.emergency_contact || '--'})</div>
                      <div><strong>Address:</strong> {emp.address || '--'}</div>
                    </div>

                    <div style={{ borderTop: '1px solid #e2e8f0', marginTop: '12px', paddingTop: '10px', fontSize: '12.5px' }}>
                      <strong>Payment Mode:</strong> {pay.paymentType || 'Bank Transfer'} · <strong>Bank:</strong> {pay.bankName || '--'} · <strong>A/C:</strong> {pay.accountNumber || '--'} · <strong>IFSC:</strong> {pay.ifscCode || '--'}
                    </div>

                    {(vcType === 'vendor' || vcType === 'client') && (
                      <div style={{ borderTop: '1px solid #e2e8f0', marginTop: '10px', paddingTop: '10px' }}>
                        <strong style={{ fontSize: '12.5px', color: '#1e3a8a' }}>{vcType.toUpperCase()} Details:</strong>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '8px', fontSize: '12px', marginTop: '6px' }}>
                          <div><strong>Company Name:</strong> {vc.vendorOrClientName || '--'}</div>
                          <div><strong>Contact Person:</strong> {vc.contactPersonName || '--'} ({vc.contactPersonDesignation || '--'})</div>
                          <div><strong>Phone / Email:</strong> {vc.phoneNumber || '--'} / {vc.emailAddress || '--'}</div>
                          <div><strong>Office Address:</strong> {vc.registeredOfficeAddress || '--'}</div>
                          <div><strong>Vendor Bank / A/C / IFSC:</strong> {vc.vendorBank || '--'} / {vc.vendorAccountHolderName || '--'} / {vc.vendorIfscCode || '--'}</div>
                          <div><strong>Client Bank / A/C / IFSC:</strong> {vc.clientBank || '--'} / {vc.clientAccountHolderName || '--'} / {vc.clientIfscCode || '--'}</div>
                          <div><strong>PAN / GST / SWIFT:</strong> {vc.panNumber || '--'} / {vc.gstNumber || '--'} / {vc.swift || '--'}</div>
                          <div><strong>TAN / MSME / CIN:</strong> {vc.tanNumber || '--'} / {vc.msmeNumber || '--'} / {vc.cinNumber || '--'}</div>
                        </div>
                      </div>
                    )}

                    <div style={{ borderTop: '1px solid #e2e8f0', marginTop: '10px', paddingTop: '10px', fontSize: '12.5px' }}>
                      <strong>Background Verification (BGV):</strong>{' '}
                      <span className={`status-chip ${emp.bgv_status === 'Submitted' ? 'approved' : 'pending'}`}>
                        {emp.bgv_status || 'Not Required'}
                      </span>
                      {bgv && (
                        <>
                          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '8px', fontSize: '12px', marginTop: '8px' }}>
                            <div><strong>Residential Address:</strong> {bgv.residentialAddress || '--'}</div>
                            <div><strong>Current Address:</strong> {bgv.currentAddress || '--'}</div>
                            <div><strong>State &amp; Pin:</strong> {bgv.state || '--'} {bgv.pinCode || ''}</div>
                            <div><strong>Previous Company:</strong> {bgv.prevCompanyName || '--'} ({bgv.prevEmployeeId || '--'})</div>
                            <div><strong>Job Title / Remuneration:</strong> {bgv.jobTitle || '--'} / {bgv.remuneration || '--'}</div>
                            <div><strong>Supervisor:</strong> {bgv.supervisorName || '--'} ({bgv.supervisorPhone || '--'}, {bgv.supervisorEmail || '--'})</div>
                            <div><strong>HR Manager:</strong> {bgv.hrName || '--'} ({bgv.hrPhone || '--'}, {bgv.hrEmail || '--'})</div>
                            <div><strong>Reason for Leaving:</strong> {bgv.reasonForLeaving || '--'}</div>
                          </div>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '10px' }}>
                            {[
                              ['Aadhaar Front', 'aadhaarFront'], ['Aadhaar Back', 'aadhaarBack'],
                              ['PAN Front', 'panFront'], ['PAN Back', 'panBack'],
                              ['Passport Photo', 'passportPhoto'], ['Signature', 'scannedSignature'],
                              ['10th Marksheet', 'tenthMarksheet'], ['12th Marksheet', 'twelfthMarksheet'],
                              ['Graduation', 'graduationMarksheet'], ['Post-Graduation', 'postGraduationMarksheet'],
                              ['Salary Slip 1', 'salarySlip1'], ['Salary Slip 2', 'salarySlip2'], ['Salary Slip 3', 'salarySlip3']
                            ].map(([lbl, key]) => {
                              const f = bgv[key];
                              if (!f?.fileData) return null;
                              return (
                                <a key={key} href={f.fileData} download={f.fileName || `${key}.png`} className="btn-mini-approve" style={{ textDecoration: 'none' }}>
                                  ⬇ {lbl}
                                </a>
                              );
                            })}
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                );
              })()}
            </div>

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

            {/* Employee Leave Granted & Status Table (10 - 1 per leave taken) */}
            <div className="admin-card-box" style={{ marginBottom: '18px' }}>
              <div className="ov-card-header">
                <strong>Employee Leave Granted &amp; Status (Quota: 10 Leaves, -1 per leave)</strong>
                <select
                  value={leaveCategoryFilter}
                  onChange={(e) => setLeaveCategoryFilter(e.target.value)}
                  className="reg-select"
                  style={{ width: '180px' }}
                >
                  <option value="All">Department: All</option>
                  <option value="Engineering & Product">Engineering &amp; Product</option>
                  <option value="Human Resources">Human Resources</option>
                  <option value="Marketing">Marketing</option>
                </select>
              </div>

              <div style={{ overflowX: 'auto', marginTop: '10px' }}>
                <table className="leave-data-table">
                  <thead>
                    <tr>
                      <th>Employee</th>
                      <th>Department</th>
                      <th>Annual Quota</th>
                      <th>Leave Taken</th>
                      <th>Remaining Leave Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(overviewData.leaveOverview.employeeLeaveStatuses || [])
                      .filter(emp => leaveCategoryFilter === 'All' || emp.department === leaveCategoryFilter)
                      .map(emp => (
                        <tr key={emp.employee_id}>
                          <td>
                            <strong>{emp.name}</strong>
                            <div style={{ fontSize: '11px', color: '#7a869a' }}>#{emp.employee_id}</div>
                          </td>
                          <td>{emp.department}</td>
                          <td>{emp.quota}</td>
                          <td>{emp.takenDays}</td>
                          <td>
                            <span className={`status-chip ${emp.remainingDays <= 3 ? 'rejected' : emp.takenDays > 0 ? 'pending' : 'approved'}`}>
                              {emp.formulaLabel}
                            </span>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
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

        {/* ==================== USER MANAGEMENT TAB (ADMIN ROLES & TAB PERMISSIONS) ==================== */}
        {activeTab === 'user-management' && (() => {
          const uq = userMgmtSearch.trim().toLowerCase();
          const filteredUsers = employees
            .filter(e => e.employment_status !== 'Separated')
            .filter(e => userMgmtFilter === 'All' || e.isAdmin || e.is_super_admin)
            .filter(e => !uq || e.name.toLowerCase().includes(uq) || e.employee_id.toLowerCase().includes(uq))
            .slice()
            .sort((a, b) => {
              const aAdm = (a.isAdmin || a.is_super_admin) ? 1 : 0;
              const bAdm = (b.isAdmin || b.is_super_admin) ? 1 : 0;
              if (aAdm !== bAdm) return bAdm - aAdm;
              return a.name.localeCompare(b.name);
            });

          return (
            <div className="admin-payroll-view">
              <div className="reg-top-bar" style={{ flexWrap: 'wrap', gap: '12px', marginBottom: '16px' }}>
                <div className="reg-title-tag">
                  <span className="purple-indicator-square"></span>
                  <div>
                    <h2 style={{ margin: 0 }}>User Management (Admin Access &amp; Permissions)</h2>
                    <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>
                      Click any employee to grant Admin access and select which Admin Portal tabs they can access.
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
                  <select
                    value={userMgmtFilter}
                    onChange={(e) => setUserMgmtFilter(e.target.value)}
                    className="reg-select"
                    style={{ width: '155px' }}
                  >
                    <option value="All">All Employees</option>
                    <option value="Admins">Admins Only</option>
                  </select>
                  <input
                    type="text"
                    placeholder="Search employee or #ID..."
                    value={userMgmtSearch}
                    onChange={(e) => setUserMgmtSearch(e.target.value)}
                    className="greythr-date-input"
                    style={{ width: '230px' }}
                  />
                </div>
              </div>

              <div className="admin-card-box" style={{ overflowX: 'auto' }}>
                <table className="leave-data-table" style={{ width: '100%' }}>
                  <thead>
                    <tr>
                      <th>Employee</th>
                      <th>Department</th>
                      <th>Role</th>
                      <th>Admin Tab Permissions</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.map(emp => {
                      const isRowOpen = selectedUserMgmtEmp?.employee_id === emp.employee_id;
                      const isSuper = Boolean(emp.is_super_admin);
                      const isAdm = Boolean(emp.isAdmin || isSuper);
                      const permList = Array.isArray(emp.admin_permissions) ? emp.admin_permissions : null;
                      return (
                        <React.Fragment key={emp.employee_id}>
                          <tr
                            onClick={() => openUserMgmt(emp)}
                            style={{ cursor: 'pointer', background: isRowOpen ? '#eff6ff' : undefined }}
                          >
                            <td>
                              <strong>{emp.name}</strong>
                              <div style={{ fontSize: '11px', color: '#64748b' }}>#{emp.employee_id} · {emp.designation || 'Employee'}</div>
                            </td>
                            <td>{emp.department || '--'}</td>
                            <td>
                              {isSuper ? (
                                <span className="status-chip approved">Super Admin</span>
                              ) : isAdm ? (
                                <span className="status-chip approved" style={{ background: '#dbeafe', color: '#1d4ed8' }}>Admin</span>
                              ) : (
                                <span className="status-chip pending" style={{ background: '#f1f5f9', color: '#475569' }}>Employee</span>
                              )}
                            </td>
                            <td style={{ fontSize: '12px', color: '#334155' }}>
                              {isSuper
                                ? 'All Tabs (Full Access)'
                                : isAdm
                                  ? (permList ? `${permList.length} / ${ALL_ADMIN_TABS.length} Tabs` : 'All Tabs')
                                  : 'No Admin Access'}
                            </td>
                            <td>
                              <button
                                type="button"
                                className="btn-mini-approve"
                                onClick={(e) => { e.stopPropagation(); openUserMgmt(emp); }}
                              >
                                {isRowOpen ? 'Editing' : 'Manage Access'}
                              </button>
                            </td>
                          </tr>

                          {isRowOpen && (
                            <tr>
                              <td colSpan={5} style={{ background: '#f8fafc', padding: '16px', borderBottom: '2px solid #3b82f6' }}>
                                <div className="ov-card-header" style={{ marginBottom: '12px' }}>
                                  <div>
                                    <strong>Permissions for {emp.name} (#{emp.employee_id})</strong>
                                    {isSuper && (
                                      <span className="status-chip approved" style={{ marginLeft: '10px' }}>
                                        Primary Super Admin (Always Full Access)
                                      </span>
                                    )}
                                  </div>
                                  <button type="button" className="btn-mini-reject" onClick={() => setSelectedUserMgmtEmp(null)}>
                                    ✕ Close
                                  </button>
                                </div>

                                <form onSubmit={handleSaveUserMgmt}>
                                  <label
                                    className="checkbox-opt"
                                    style={{
                                      display: 'inline-flex',
                                      alignItems: 'center',
                                      gap: '8px',
                                      fontSize: '13.5px',
                                      fontWeight: 600,
                                      color: '#0f172a',
                                      background: '#ffffff',
                                      padding: '10px 14px',
                                      borderRadius: '8px',
                                      border: '1px solid #cbd5e1',
                                      cursor: isSuper ? 'not-allowed' : 'pointer',
                                      marginBottom: '14px'
                                    }}
                                  >
                                    <input
                                      type="checkbox"
                                      checked={userMgmtForm.is_admin}
                                      disabled={isSuper}
                                      onChange={(e) => {
                                        const checked = e.target.checked;
                                        setUserMgmtForm(prev => ({
                                          ...prev,
                                          is_admin: checked,
                                          admin_permissions: checked && prev.admin_permissions.length === 0
                                            ? ['welcome']
                                            : prev.admin_permissions
                                        }));
                                      }}
                                    />
                                    <span>Make Admin (Grant Admin Portal Access)</span>
                                  </label>

                                  {userMgmtForm.is_admin && (
                                    <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '14px', marginBottom: '14px' }}>
                                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', flexWrap: 'wrap', gap: '8px' }}>
                                        <strong style={{ fontSize: '13px', color: '#0f172a' }}>Allowed Admin Portal Tabs</strong>
                                        {!isSuper && (
                                          <div style={{ display: 'flex', gap: '8px' }}>
                                            <button
                                              type="button"
                                              className="dir-btn"
                                              style={{ fontSize: '12px', padding: '4px 10px' }}
                                              onClick={() => setUserMgmtForm(prev => ({ ...prev, admin_permissions: ALL_ADMIN_TABS.map(t => t.id) }))}
                                            >
                                              Select All
                                            </button>
                                            <button
                                              type="button"
                                              className="dir-btn"
                                              style={{ fontSize: '12px', padding: '4px 10px' }}
                                              onClick={() => setUserMgmtForm(prev => ({ ...prev, admin_permissions: [] }))}
                                            >
                                              Clear All
                                            </button>
                                          </div>
                                        )}
                                      </div>

                                      {['General', 'PEOPLE', 'PAYROLL'].map(grp => (
                                        <div key={grp} style={{ marginBottom: '12px' }}>
                                          <div style={{ fontSize: '11px', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', marginBottom: '6px' }}>
                                            {grp}
                                          </div>
                                          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(190px, 1fr))', gap: '8px' }}>
                                            {ALL_ADMIN_TABS.filter(t => t.group === grp).map(tab => {
                                              const checked = isSuper || userMgmtForm.admin_permissions.includes(tab.id);
                                              return (
                                                <label
                                                  key={tab.id}
                                                  style={{
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: '8px',
                                                    fontSize: '13px',
                                                    padding: '6px 10px',
                                                    borderRadius: '6px',
                                                    border: checked ? '1px solid #93c5fd' : '1px solid #e2e8f0',
                                                    background: checked ? '#eff6ff' : '#f8fafc',
                                                    cursor: isSuper ? 'not-allowed' : 'pointer'
                                                  }}
                                                >
                                                  <input
                                                    type="checkbox"
                                                    checked={checked}
                                                    disabled={isSuper}
                                                    onChange={() => toggleUserMgmtTab(tab.id)}
                                                  />
                                                  <span>{tab.label}</span>
                                                </label>
                                              );
                                            })}
                                          </div>
                                        </div>
                                      ))}
                                    </div>
                                  )}

                                  {!isSuper && (
                                    <button type="submit" className="greythr-blue-btn" disabled={savingUserMgmt}>
                                      {savingUserMgmt ? 'Saving...' : '✓ Save Permissions'}
                                    </button>
                                  )}
                                </form>
                              </td>
                            </tr>
                          )}
                        </React.Fragment>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          );
        })()}

        {/* ==================== 9. PROCESS PAYROLL TAB ==================== */}
        {activeTab === 'process-payroll' && (
          <div className="admin-payroll-view">
            <div className="reg-top-bar" style={{ flexWrap: 'wrap', gap: '12px', marginBottom: '14px' }}>
              <div className="reg-title-tag">
                <span className="purple-indicator-square"></span>
                <div>
                  <h2 style={{ margin: 0 }}>Process Payroll</h2>
                  <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>
                    Review monthly salaries as configured in Update Payroll and generate employee payslips.
                  </div>
                </div>
                <span className="status-chip pending" style={{ marginLeft: '10px' }}>● Audit Tracker Active</span>
              </div>
              <button
                type="button"
                className="greythr-blue-btn"
                style={{ padding: '10px 18px', fontSize: '13.5px', fontWeight: 700 }}
                disabled={processingPayroll}
                onClick={handleProcessPayroll}
              >
                {processingPayroll ? 'Processing...' : `⚡ Process Payroll (${payrollMonth})`}
              </button>
            </div>

            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '14px',
                alignItems: 'flex-end',
                background: '#f8fafc',
                border: '1px solid #e2e8f0',
                borderRadius: '10px',
                padding: '14px 16px',
                marginBottom: '18px'
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', minWidth: '170px' }}>
                <label style={{ fontSize: '11px', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>Company</label>
                <select
                  value={payrollCompanyFilter}
                  onChange={(e) => setPayrollCompanyFilter(e.target.value)}
                  className="reg-select"
                  style={{ width: '100%' }}
                >
                  <option value="All">All Companies</option>
                  <option value="Steady Rabbit">Steady Rabbit</option>
                  <option value="Torno Solution">Torno Solution</option>
                </select>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', minWidth: '165px' }}>
                <label style={{ fontSize: '11px', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>Payroll Month</label>
                <input
                  type="month"
                  value={payrollMonth}
                  onChange={(e) => setPayrollMonth(e.target.value)}
                  className="greythr-date-input"
                  style={{ width: '100%' }}
                />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', flex: '1 1 200px' }}>
                <label style={{ fontSize: '11px', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>Search Employee</label>
                <input
                  type="text"
                  placeholder="Name or #ID..."
                  value={payrollSearchFilter}
                  onChange={(e) => setPayrollSearchFilter(e.target.value)}
                  className="greythr-date-input"
                  style={{ width: '100%' }}
                />
              </div>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className={payrollConfiguredOnly ? 'greythr-blue-btn' : 'dir-btn'}
                  style={payrollConfiguredOnly ? { background: '#1e293b', borderColor: '#1e293b' } : { fontWeight: 600 }}
                  onClick={() => setPayrollConfiguredOnly(prev => !prev)}
                >
                  {payrollConfiguredOnly ? '✓ Configured Salary Only' : 'Show Configured Salary Only'}
                </button>
              </div>
            </div>

            {statementData && (() => {
              const pq = payrollSearchFilter.trim().toLowerCase();
              const filteredPayrollRows = statementData.rows
                .filter(r => payrollCompanyFilter === 'All' || r.company === payrollCompanyFilter)
                .filter(r => !payrollConfiguredOnly || Number(r.gross_pay || 0) > 0)
                .filter(r => !pq || r.name.toLowerCase().includes(pq) || r.employee_id.toLowerCase().includes(pq))
                .slice()
                .sort((a, b) => {
                  const aHas = Number(a.gross_pay || 0) > 0 ? 1 : 0;
                  const bHas = Number(b.gross_pay || 0) > 0 ? 1 : 0;
                  if (aHas !== bHas) return bHas - aHas;
                  return a.name.localeCompare(b.name);
                });
              return (
              <>
                <div className="att-metrics-grid" style={{ marginBottom: '18px' }}>
                  <div className="metric-box">
                    <div className="metric-title">PAYROLL STATUS ({payrollMonth})</div>
                    <div className="metric-value" style={{ fontSize: '18px', color: statementData.isProcessed ? '#15803d' : '#b45309' }}>
                      {statementData.isProcessed ? 'PROCESSED' : 'READY TO PROCESS'}
                    </div>
                  </div>
                  <div className="metric-box">
                    <div className="metric-title">EMPLOYEES SHOWN</div>
                    <div className="metric-value">{filteredPayrollRows.length}</div>
                  </div>
                  <div className="metric-box">
                    <div className="metric-title">TOTAL GROSS PAY</div>
                    <div className="metric-value" style={{ fontSize: '20px' }}>
                      ₹{filteredPayrollRows.reduce((s, r) => s + r.gross_pay, 0).toLocaleString('en-IN')}
                    </div>
                  </div>
                  <div className="metric-box">
                    <div className="metric-title">TOTAL NET PAYOUT</div>
                    <div className="metric-value" style={{ fontSize: '20px', color: '#2563eb' }}>
                      ₹{filteredPayrollRows.reduce((s, r) => s + r.net_pay, 0).toLocaleString('en-IN')}
                    </div>
                  </div>
                </div>

                <div className="admin-card-box" style={{ overflowX: 'auto', padding: '4px 0' }}>
                  <table className="leave-data-table" style={{ width: '100%' }}>
                    <thead>
                      <tr>
                        <th style={{ whiteSpace: 'nowrap' }}>Employee</th>
                        <th style={{ whiteSpace: 'nowrap' }}>Company</th>
                        <th style={{ whiteSpace: 'nowrap', textAlign: 'center' }}>Paid Days</th>
                        <th style={{ whiteSpace: 'nowrap', textAlign: 'right' }}>Gross Pay</th>
                        <th style={{ whiteSpace: 'nowrap', textAlign: 'right' }}>PF</th>
                        <th style={{ whiteSpace: 'nowrap', textAlign: 'right' }}>TDS</th>
                        <th style={{ whiteSpace: 'nowrap', textAlign: 'right' }}>Net Pay</th>
                        <th style={{ whiteSpace: 'nowrap', textAlign: 'center' }}>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredPayrollRows.map(r => (
                        <tr key={r.employee_id}>
                          <td style={{ whiteSpace: 'nowrap' }}>
                            <div style={{ fontWeight: 600, color: '#0f172a' }}>{r.name}</div>
                            <div style={{ fontSize: '11px', color: '#64748b' }}>#{r.employee_id}</div>
                          </td>
                          <td style={{ whiteSpace: 'nowrap', color: '#334155' }}>{r.company}</td>
                          <td style={{ whiteSpace: 'nowrap', textAlign: 'center' }}>
                            <span>{r.paid_days} / {r.total_days}</span>
                            {Number(r.lop_days || 0) > 0 && (
                              <span style={{ marginLeft: '6px', fontSize: '10.5px', color: '#b91c1c', background: '#fee2e2', padding: '1px 6px', borderRadius: '999px' }}>
                                LOP {r.lop_days}
                              </span>
                            )}
                          </td>
                          <td style={{ whiteSpace: 'nowrap', textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>
                            ₹{r.gross_pay.toLocaleString('en-IN')}
                          </td>
                          <td style={{ whiteSpace: 'nowrap', textAlign: 'right', fontVariantNumeric: 'tabular-nums', color: '#475569' }}>
                            ₹{r.pf_deduction.toLocaleString('en-IN')}
                          </td>
                          <td style={{ whiteSpace: 'nowrap', textAlign: 'right', fontVariantNumeric: 'tabular-nums', color: '#475569' }}>
                            ₹{r.tds_pt.toLocaleString('en-IN')}
                          </td>
                          <td style={{ whiteSpace: 'nowrap', textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>
                            <strong style={{ color: '#0f172a', fontSize: '13.5px' }}>
                              ₹{r.net_pay.toLocaleString('en-IN')}
                            </strong>
                          </td>
                          <td style={{ whiteSpace: 'nowrap', textAlign: 'center' }}>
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
              );
            })()}
          </div>
        )}

        {/* ==================== 10. SALARY BREAKUP TAB ==================== */}
        {activeTab === 'update-payroll' && (() => {
          const q = payrollSearch.trim().toLowerCase();
          const matchedPayrollEmployees = q
            ? payrollEmployees.filter(
                emp => emp.name.toLowerCase().includes(q) || emp.employee_id.toLowerCase().includes(q)
              )
            : [];
          return (
          <div className="admin-payroll-view">
            <div className="reg-top-bar" style={{ flexWrap: 'wrap', gap: '12px' }}>
              <div className="reg-title-tag">
                <span className="purple-indicator-square"></span>
                <h2>Salary Breakup</h2>
                <span className="status-chip pending" style={{ marginLeft: '10px' }}>
                  ● Audit Active{editingPayrollEmp ? `: #${editingPayrollEmp.employee_id}` : ''}
                </span>
              </div>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                <input
                  type="text"
                  placeholder="Search employee name or ID..."
                  value={payrollSearch}
                  onChange={(e) => setPayrollSearch(e.target.value)}
                  className="reg-input"
                  style={{ width: '260px', height: '36px' }}
                />
              </div>
            </div>

            {editingPayrollEmp && (
              <div className="admin-card-box" style={{ marginBottom: '18px', border: '1.5px solid #162d4c' }}>
                <div className="ov-card-header">
                  <h3>Edit Salary Breakup — {editingPayrollEmp.name} (#{editingPayrollEmp.employee_id})</h3>
                  <button
                    type="button"
                    className="btn-mini-reject"
                    onClick={() => {
                      setEditingPayrollEmp(null);
                      startSalaryAuditSession({
                        targetEmployeeId: 'ALL_EMPLOYEES',
                        action: 'Admin Viewed Salary Breakup',
                        docTitle: 'Salary Breakup'
                      });
                    }}
                  >
                    ✕ Cancel
                  </button>
                </div>
                <form onSubmit={handleSavePayrollEdit} className="profile-edit-form-grid">
                  {editingPayrollEmp.worker_type === 'Vendor' ? (
                    <>
                      <div className="edit-field">
                        <label>Monthly Cost (₹) <span className="req">*</span></label>
                        <input
                          type="number"
                          value={payrollForm.monthly_cost ?? '0'}
                          onChange={e => setPayrollForm({ ...payrollForm, monthly_cost: e.target.value })}
                          required
                        />
                      </div>
                      <div className="edit-field">
                        <label>GST % <span className="req">*</span></label>
                        <input
                          type="number"
                          value={payrollForm.gst_pct ?? '18'}
                          onChange={e => setPayrollForm({ ...payrollForm, gst_pct: e.target.value })}
                          required
                        />
                      </div>
                      <div className="edit-field">
                        <label>Calculation Criteria <span className="req">*</span></label>
                        <select
                          value={payrollForm.calculation_criteria ?? 'Monthly'}
                          onChange={e => setPayrollForm({ ...payrollForm, calculation_criteria: e.target.value })}
                          required
                        >
                          <option value="Monthly">Monthly</option>
                          <option value="Hourly">Hourly</option>
                          <option value="Daily">Daily</option>
                          <option value="Fixed">Fixed</option>
                        </select>
                      </div>
                    </>
                  ) : (
                    <>
                  <div className="edit-field">
                    <label>CTC (₹)</label>
                    <input type="number" value={payrollForm.monthly_ctc} onChange={e => setPayrollForm({ ...payrollForm, monthly_ctc: e.target.value })} required />
                  </div>
                  <div className="edit-field">
                    <label>Basic Salary (₹)</label>
                    <input type="number" value={payrollForm.basic} onChange={e => setPayrollForm({ ...payrollForm, basic: e.target.value })} required />
                  </div>
                  <div className="edit-field">
                    <label>House Rent Allowance (HRA) (₹)</label>
                    <input type="number" value={payrollForm.hra} onChange={e => setPayrollForm({ ...payrollForm, hra: e.target.value })} required />
                  </div>
                  <div className="edit-field">
                    <label>Conveyance Allowance (₹)</label>
                    <input type="number" value={payrollForm.conveyance_allowance} onChange={e => setPayrollForm({ ...payrollForm, conveyance_allowance: e.target.value })} />
                  </div>
                  <div className="edit-field">
                    <label>Leave Travel Allowance (LTA) (₹)</label>
                    <input type="number" value={payrollForm.lta} onChange={e => setPayrollForm({ ...payrollForm, lta: e.target.value })} />
                  </div>
                  <div className="edit-field">
                    <label>Medical Allowance / Insurance (₹)</label>
                    <input type="number" value={payrollForm.medical_allowance} onChange={e => setPayrollForm({ ...payrollForm, medical_allowance: e.target.value })} />
                  </div>
                  <div className="edit-field">
                    <label>Special Allowance (₹)</label>
                    <input type="number" value={payrollForm.special_allowance} onChange={e => setPayrollForm({ ...payrollForm, special_allowance: e.target.value })} required />
                  </div>
                  <div className="edit-field">
                    <label>PF (₹)</label>
                    <input type="number" value={payrollForm.pf_deduction} onChange={e => setPayrollForm({ ...payrollForm, pf_deduction: e.target.value })} />
                  </div>
                  <div className="edit-field">
                    <label>TDS (₹)</label>
                    <input type="number" value={payrollForm.tds_pt} onChange={e => setPayrollForm({ ...payrollForm, tds_pt: e.target.value })} />
                  </div>
                  <div className="edit-field">
                    <label>Bank Name</label>
                    <input type="text" value={payrollForm.bank_name} onChange={e => setPayrollForm({ ...payrollForm, bank_name: e.target.value })} />
                  </div>
                  <div className="edit-field">
                    <label>Account Holder Name</label>
                    <input type="text" value={payrollForm.account_holder_name} onChange={e => setPayrollForm({ ...payrollForm, account_holder_name: e.target.value })} placeholder="Enter Account Holder Name" />
                  </div>
                  <div className="edit-field">
                    <label>Account Number</label>
                    <input type="text" value={payrollForm.account_number} onChange={e => setPayrollForm({ ...payrollForm, account_number: e.target.value })} />
                  </div>
                  <div className="edit-field">
                    <label>IFSC Code</label>
                    <input type="text" value={payrollForm.ifsc_code} onChange={e => setPayrollForm({ ...payrollForm, ifsc_code: e.target.value })} />
                  </div>

                  <div style={{ gridColumn: '1 / -1', marginTop: '14px', paddingTop: '14px', borderTop: '1px solid #e2e8f0' }}>
                    <h4 style={{ margin: '0 0 12px 0', color: '#0f172a', fontSize: '15px', fontWeight: 700 }}>
                      Review Monthly Breakup <span style={{ fontWeight: 400, fontSize: '12px', color: '#64748b' }}>(Auto-calculated: Yearly / 12)</span>
                    </h4>
                    <div className="profile-edit-form-grid">
                      {[
                        ['Monthly CTC (₹)', payrollForm.monthly_ctc],
                        ['Monthly Basic Salary (₹)', payrollForm.basic],
                        ['Monthly House Rent Allowance (HRA) (₹)', payrollForm.hra],
                        ['Monthly Conveyance Allowance (₹)', payrollForm.conveyance_allowance],
                        ['Monthly Leave Travel Allowance (LTA) (₹)', payrollForm.lta],
                        ['Monthly Medical Allowance / Insurance (₹)', payrollForm.medical_allowance],
                        ['Monthly Special Allowance (₹)', payrollForm.special_allowance],
                        ['Monthly PF (₹)', payrollForm.pf_deduction],
                        ['Monthly TDS (₹)', payrollForm.tds_pt],
                      ].map(([label, val]) => (
                        <div className="edit-field" key={label}>
                          <label>{label}</label>
                          <input
                            type="number"
                            value={Math.round((Number(val) || 0) / 12)}
                            readOnly
                            style={{ background: '#f8fafc', color: '#334155', fontWeight: 600 }}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                    </>
                  )}

                  <div style={{ gridColumn: '1 / -1', display: 'flex', gap: '10px', marginTop: '8px' }}>
                    <button type="submit" className="greythr-blue-btn">Save Salary Breakup</button>
                  </div>
                </form>
              </div>
            )}

            <div className="admin-card-box" style={{ overflowX: 'auto' }}>
              {!q ? (
                <div style={{ padding: '32px 16px', textAlign: 'center', color: '#64748b', fontSize: '13.5px' }}>
                  Search by employee name or ID above to view and edit their Salary Breakup.
                </div>
              ) : matchedPayrollEmployees.length === 0 ? (
                <div style={{ padding: '24px 16px', textAlign: 'center', color: '#64748b', fontSize: '13.5px' }}>
                  No employee found matching &quot;{payrollSearch}&quot;.
                </div>
              ) : (() => {
                const vendorMatches = matchedPayrollEmployees.filter(e => e.worker_type === 'Vendor');
                const regularMatches = matchedPayrollEmployees.filter(e => e.worker_type !== 'Vendor');
                return (
                  <>
                    {vendorMatches.length > 0 && (
                      <table className="leave-data-table" style={{ marginBottom: regularMatches.length > 0 ? '18px' : 0 }}>
                        <thead>
                          <tr>
                            <th>Employee</th>
                            <th>Monthly Cost</th>
                            <th>GST %</th>
                            <th>Calculation Criteria</th>
                            <th>Action</th>
                          </tr>
                        </thead>
                        <tbody>
                          {vendorMatches.map(emp => (
                            <tr key={emp.employee_id}>
                              <td>
                                <strong>{emp.name}</strong>
                                <div style={{ fontSize: '11px', color: '#64748b' }}>#{emp.employee_id} · {emp.designation}</div>
                              </td>
                              <td>₹{Number(emp.monthly_cost ?? emp.monthly_ctc ?? 0).toLocaleString('en-IN')}</td>
                              <td>{Number(emp.gst_pct ?? 18)}%</td>
                              <td>{emp.calculation_criteria || 'Monthly'}</td>
                              <td>
                                <button type="button" className="btn-mini-approve" onClick={() => openEditPayroll(emp)}>
                                  Edit Salary
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                    {regularMatches.length > 0 && (
                      <table className="leave-data-table">
                        <thead>
                          <tr>
                            <th>Employee</th>
                            <th>CTC</th>
                            <th>Basic Salary</th>
                            <th>House Rent Allowance (HRA)</th>
                            <th>Conveyance Allowance</th>
                            <th>Leave Travel Allowance (LTA)</th>
                            <th>Medical Allowance / Insurance</th>
                            <th>Special Allowance</th>
                            <th>PF</th>
                            <th>Action</th>
                          </tr>
                        </thead>
                        <tbody>
                          {regularMatches.map(emp => (
                            <tr key={emp.employee_id}>
                              <td>
                                <strong>{emp.name}</strong>
                                <div style={{ fontSize: '11px', color: '#64748b' }}>#{emp.employee_id} · {emp.designation}</div>
                              </td>
                              <td>₹{Number(emp.monthly_ctc || 0).toLocaleString('en-IN')}</td>
                              <td>₹{Number(emp.basic || 0).toLocaleString('en-IN')}</td>
                              <td>₹{Number(emp.hra || 0).toLocaleString('en-IN')}</td>
                              <td>₹{Number(emp.conveyance_allowance || 0).toLocaleString('en-IN')}</td>
                              <td>₹{Number(emp.lta || 0).toLocaleString('en-IN')}</td>
                              <td>₹{Number(emp.medical_allowance || 0).toLocaleString('en-IN')}</td>
                              <td>₹{Number(emp.special_allowance || 0).toLocaleString('en-IN')}</td>
                              <td>₹{Number(emp.pf_deduction || 0).toLocaleString('en-IN')}</td>
                              <td>
                                <button type="button" className="btn-mini-approve" onClick={() => openEditPayroll(emp)}>
                                  Edit Salary
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </>
                );
              })()}
            </div>
          </div>
          );
        })()}

        {/* ==================== 11. SALARY STATEMENT FOR A MONTH TAB ==================== */}
        {activeTab === 'salary-statement' && (
          <div className="admin-payroll-view">
            <div className="reg-top-bar" style={{ flexWrap: 'wrap', gap: '12px' }}>
              <div className="reg-title-tag">
                <span className="purple-indicator-square"></span>
                <h2>Salary Statement for a Month</h2>
                <span className="status-chip pending" style={{ marginLeft: '10px' }}>● Audit Tracker Active</span>
              </div>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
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
                        <th>TDS</th>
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
                          <td>
                            <strong>₹{r.net_pay.toLocaleString('en-IN')}</strong>
                          </td>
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
