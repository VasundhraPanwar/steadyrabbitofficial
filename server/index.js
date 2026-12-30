import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import db, { getLocalDateStr } from './db.js';
import { sendHrNotificationEmail } from './mailer.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;
const JWT_SECRET = process.env.JWT_SECRET || 'steadyrabbit-secret-key-2024';

app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: '100mb' }));
app.use(express.urlencoded({ extended: true, limit: '100mb' }));
app.use(cookieParser());

// Auth middleware
function authenticate(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Not authenticated' });
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired session token' });
  }
}

// =============== AUTH ROUTES ===============

app.post('/api/auth/login', (req, res) => {
  const { employeeId, password } = req.body;
  if (!employeeId) {
    return res.status(400).json({ error: 'Official Email or Employee ID is required' });
  }

  const employee = db.findEmployee(employeeId);
  if (!employee) {
    return res.status(404).json({ error: 'Employee not found. Please enter a valid SteadyRabbit ID or Email.' });
  }
  if (employee.employment_status === 'Separated') {
    return res.status(403).json({ error: 'Your account has been deactivated following separation.' });
  }

  if (!employee.is_password_set) {
    return res.json({ 
      requiresPasswordSetup: true, 
      employeeId: employee.employee_id,
      name: employee.name 
    });
  }

  if (!password) {
    return res.json({
      requiresPassword: true,
      employeeId: employee.employee_id,
      name: employee.name
    });
  }

  const valid = bcrypt.compareSync(password, employee.password);
  if (!valid) {
    return res.status(401).json({ error: 'Invalid password. Please try again.' });
  }

  const token = jwt.sign(
    { employeeId: employee.employee_id, name: employee.name, id: employee.id },
    JWT_SECRET,
    { expiresIn: '7d' }
  );

  res.json({
    token,
    user: db.sanitizeEmployee(employee)
  });
});

app.post('/api/auth/set-password', (req, res) => {
  const { employeeId, password } = req.body;
  if (!employeeId || !password) {
    return res.status(400).json({ error: 'Employee ID and password are required' });
  }
  
  const employee = db.findEmployee(employeeId);
  if (!employee) {
    return res.status(404).json({ error: 'Employee not found' });
  }

  const hashed = bcrypt.hashSync(password, 10);
  db.updateEmployeePassword(employee.employee_id, hashed);

  const token = jwt.sign(
    { employeeId: employee.employee_id, name: employee.name, id: employee.id },
    JWT_SECRET,
    { expiresIn: '7d' }
  );

  res.json({
    token,
    user: db.sanitizeEmployee(employee)
  });
});

app.post('/api/auth/signup', async (req, res) => {
  const { employeeId, name, email, password } = req.body;
  if ((!employeeId && !email) || !password) {
    return res.status(400).json({ error: 'Employee ID or Official Email and password are required' });
  }
  if (password.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters' });
  }

  const hashed = bcrypt.hashSync(password, 10);
  const result = db.registerEmployee({ employeeId, name, email, hashedPassword: hashed });

  if (result.error) {
    return res.status(409).json({ error: result.error });
  }

  const employee = result.employee;
  const mailPayload = await sendHrNotificationEmail({
    eventType: 'ONBOARDING',
    employeeId: employee.employee_id,
    employeeName: employee.name,
    subject: `[SteadyRabbit HR] Employee Onboarded / Registered: ${employee.name} (#${employee.employee_id})`,
    body: `Hello HR Team,\n\nA new employee account has been onboarded on SteadyRabbit Portal:\n- Name: ${employee.name}\n- Employee ID: #${employee.employee_id}\n- Email: ${employee.email}\n- Department: ${employee.department}\n- Date of Joining: ${employee.date_of_joining}\n\nRegards,\nSteadyRabbit HR System`,
    triggeredBy: employee.employee_id
  });
  db.logHrEmail(mailPayload);

  const token = jwt.sign(
    { employeeId: employee.employee_id, name: employee.name, id: employee.id },
    JWT_SECRET,
    { expiresIn: '7d' }
  );

  res.json({
    token,
    user: db.sanitizeEmployee(employee)
  });
});

app.get('/api/auth/me', authenticate, (req, res) => {
  const employee = db.findEmployee(req.user.employeeId);
  if (!employee) return res.status(404).json({ error: 'User not found' });

  res.json(db.sanitizeEmployee(employee));
});

// Managers list
app.get('/api/managers', authenticate, (req, res) => {
  res.json(db.getManagers());
});

// =============== APPROVALS WORKFLOW (MANAGER REVIEW) ===============

app.get('/api/approvals/pending', authenticate, (req, res) => {
  const pendingData = db.getPendingApprovalsForUser(req.user.employeeId);
  res.json(pendingData);
});

app.post('/api/approvals/leave/:id/approve', authenticate, (req, res) => {
  const result = db.approveLeave(req.params.id, req.user.employeeId);
  if (result.error) return res.status(400).json({ error: result.error });
  res.json(result);
});

app.post('/api/approvals/leave/:id/reject', authenticate, (req, res) => {
  const { reason } = req.body;
  const result = db.rejectLeave(req.params.id, req.user.employeeId, reason);
  if (result.error) return res.status(400).json({ error: result.error });
  res.json(result);
});

app.post('/api/approvals/regularization/:id/approve', authenticate, (req, res) => {
  const result = db.approveRegularization(req.params.id, req.user.employeeId);
  if (result.error) return res.status(400).json({ error: result.error });
  res.json(result);
});

app.post('/api/approvals/regularization/:id/reject', authenticate, (req, res) => {
  const { reason } = req.body;
  const result = db.rejectRegularization(req.params.id, req.user.employeeId, reason);
  if (result.error) return res.status(400).json({ error: result.error });
  res.json(result);
});

// =============== EMPLOYEE DIRECTORY & PROFILE ===============

app.get('/api/employees', authenticate, (req, res) => {
  res.json(db.getAllEmployees());
});

app.get('/api/org-chart', authenticate, (req, res) => {
  res.json({ orgChart: db.getOrgChart() });
});

app.put('/api/org-chart', authenticate, (req, res) => {
  const result = db.saveOrgChart(req.body || {}, req.user.employeeId);
  if (result.error) return res.status(403).json({ error: result.error });
  res.json(result);
});

app.post('/api/employees/:id/photo', authenticate, (req, res) => {
  const { photo } = req.body;
  const empId = req.params.id;
  if (String(req.user.employeeId || '').toUpperCase() !== String(empId || '').toUpperCase()) {
    return res.status(403).json({ error: 'You can only change your own profile picture.' });
  }
  if (!photo) return res.status(400).json({ error: 'Photo data required' });

  const success = db.updateEmployeePhoto(empId, photo);
  if (!success) return res.status(404).json({ error: 'Employee not found' });
  res.json({ success: true, photo });
});

app.put('/api/employees/:id/profile', authenticate, (req, res) => {
  const empId = req.params.id;
  const updated = db.updateEmployeeProfile(empId, req.body);
  if (!updated) return res.status(404).json({ error: 'Employee not found' });
  res.json({ success: true, employee: updated });
});

app.post('/api/employees/:id/star', authenticate, (req, res) => {
  const empId = req.params.id;
  const starred = db.toggleEmployeeStarred(empId);
  res.json({ success: true, starred });
});

// =============== ATTENDANCE & REGULARIZATION ===============

app.get('/api/attendance/today', authenticate, (req, res) => {
  const today = getLocalDateStr();
  const att = db.getTodayAttendance(req.user.employeeId, today);
  res.json(att || { signed_in: false });
});

app.get('/api/attendance/history', authenticate, (req, res) => {
  const month = req.query.month || getLocalDateStr().slice(0, 7);
  const records = db.getAttendanceHistory(req.user.employeeId, month);
  res.json(records);
});

app.get('/api/attendance/summary', authenticate, (req, res) => {
  const month = req.query.month || getLocalDateStr().slice(0, 7);
  const summary = db.getAttendanceSummary(req.user.employeeId, month);
  res.json(summary);
});

app.post('/api/attendance/sign-in', authenticate, (req, res) => {
  const today = getLocalDateStr();
  const nowIso = new Date().toISOString();
  
  const result = db.signIn(req.user.employeeId, today, nowIso);
  if (result.error) {
    return res.status(400).json({ error: result.error });
  }
  res.json(result);
});

app.post('/api/attendance/sign-out', authenticate, (req, res) => {
  const today = getLocalDateStr();
  const nowIso = new Date().toISOString();
  
  const result = db.signOut(req.user.employeeId, today, nowIso);
  if (result.error) {
    return res.status(400).json({ error: result.error });
  }
  res.json(result);
});

app.get('/api/attendance/regularizations', authenticate, (req, res) => {
  const empId = req.query.all === 'true' ? null : req.user.employeeId;
  res.json(db.getRegularizations(empId));
});

app.post('/api/attendance/regularizations', authenticate, (req, res) => {
  const { date, appliedDates, totalDays, totalHours, reason, remarks, reviewer, manager_id } = req.body;
  if (!reason && !remarks) {
    return res.status(400).json({ error: 'Reason is required for regularization' });
  }

  const result = db.applyRegularization({
    employee_id: req.user.employeeId,
    date,
    applied_dates: appliedDates || date,
    total_days: totalDays || 1,
    total_hours: totalHours || '09:00 hrs',
    reason,
    remarks,
    reviewer: reviewer || 'SACHIN BANSAL',
    manager_id: manager_id
  });

  res.json(result);
});

// =============== LEAVE ROUTES ===============

app.get('/api/leave/types', authenticate, (req, res) => {
  res.json(db.getLeaveTypes());
});

app.get('/api/leave/balances', authenticate, (req, res) => {
  res.json(db.getLeaveBalances(req.user.employeeId));
});

app.post('/api/leave/apply', authenticate, (req, res) => {
  const { leaveTypeId, fromDate, toDate, fromSession, toSession, reason, contactDetails, applyingTo, manager_id } = req.body;
  if (!leaveTypeId || !fromDate || !toDate) {
    return res.status(400).json({ error: 'Leave type, from date, and to date are required' });
  }

  const result = db.applyLeave({
    employee_id: req.user.employeeId,
    leave_type_id: leaveTypeId,
    from_date: fromDate,
    to_date: toDate,
    from_session: fromSession,
    to_session: toSession,
    reason,
    contact_details: contactDetails,
    applying_to: applyingTo,
    manager_id: manager_id
  });

  res.json(result);
});

app.get('/api/leave/requests', authenticate, (req, res) => {
  const { status, all } = req.query;
  const empId = all === 'true' ? null : req.user.employeeId;
  const requests = db.getLeaveRequests(empId, status);
  res.json(requests);
});

// =============== HOLIDAY ROUTES ===============

app.get('/api/holidays', authenticate, (req, res) => {
  const year = req.query.year;
  res.json(db.getHolidays(year));
});

// =============== ENGAGE (BIRTHDAYS & ANNIVERSARIES) ===============

app.get('/api/engage', authenticate, (req, res) => {
  res.json(db.getEngageNotifications());
});

app.post('/api/engage/wish', authenticate, (req, res) => {
  const { targetEmployeeId, targetName, eventType, message } = req.body;
  if (!message || !message.trim()) {
    return res.status(400).json({ error: 'Wish message is required' });
  }
  const wish = db.addEngageWish({
    fromEmployeeId: req.user.employeeId,
    fromName: req.user.name,
    targetEmployeeId,
    targetName,
    eventType,
    message: message.trim()
  });
  res.json({ success: true, wish });
});

app.post('/api/engage/wish/:id/like', authenticate, (req, res) => {
  const wish = db.toggleEngageLike(req.params.id, req.user.employeeId);
  if (!wish) return res.status(404).json({ error: 'Post not found' });
  res.json({ success: true, wish });
});

// =============== DOCUMENT CENTER ROUTES ===============

app.get('/api/documents', authenticate, (req, res) => {
  const isAdminUser = db.isAdmin(req.user.employeeId);
  res.json({
    documents: db.getDocumentsForUser(req.user.employeeId, isAdminUser),
    isAdmin: isAdminUser
  });
});

app.post('/api/documents', authenticate, (req, res) => {
  const { title, category, fileName, fileType, fileSize, fileData, targetEmployeeId } = req.body;
  if (!title || !fileName || !fileData) {
    return res.status(400).json({ error: 'Document title and file are required' });
  }
  const doc = db.addDocument({
    title: title.trim(),
    category: category || 'Documents',
    fileName,
    fileType,
    fileSize,
    fileData,
    uploadedById: req.user.employeeId,
    uploadedByName: req.user.name,
    targetEmployeeId
  });
  res.json({ success: true, doc });
});

app.delete('/api/documents/:id', authenticate, (req, res) => {
  const result = db.deleteDocument(req.params.id, req.user.employeeId);
  if (result.error) return res.status(403).json({ error: result.error });
  res.json(result);
});

// =============== SALARY DOCUMENTS ROUTES ===============

app.get('/api/salary/docs', authenticate, (req, res) => {
  const isAdminUser = db.isAdmin(req.user.employeeId);
  const data = db.getSalaryDocs(req.user.employeeId, isAdminUser);
  res.json({ ...data, isAdmin: isAdminUser });
});

app.post('/api/salary/upload', authenticate, (req, res) => {
  if (!db.isAdmin(req.user.employeeId)) {
    return res.status(403).json({ error: 'Access denied: Only Admin (Navya Rastogi) can upload salary documents.' });
  }
  const { targetEmployeeId, docType, monthYear, paidDays, grossPay, deduction, netPay, fileName, fileType, fileSize, fileData } = req.body;
  if (!targetEmployeeId || !fileName || !fileData) {
    return res.status(400).json({ error: 'Target employee and salary document file are required.' });
  }
  const result = db.addSalaryDoc({
    targetEmployeeId,
    docType,
    monthYear,
    paidDays,
    grossPay,
    deduction,
    netPay,
    fileName,
    fileType,
    fileSize,
    fileData,
    uploadedById: req.user.employeeId,
    uploadedByName: req.user.name
  });
  if (result.error) return res.status(403).json({ error: result.error });
  res.json(result);
});

app.get('/api/salary/my-summary', authenticate, (req, res) => {
  const summary = db.getEmployeeSalarySummary(req.user.employeeId);
  if (!summary) return res.status(404).json({ error: 'Salary profile not found' });
  res.json(summary);
});

app.delete('/api/salary/:id', authenticate, (req, res) => {
  const result = db.deleteSalaryDoc(req.params.id, req.user.employeeId);
  if (result.error) return res.status(403).json({ error: result.error });
  res.json(result);
});

// Admin inspects a specific employee's salary docs & live payroll summary
app.get('/api/salary/employee/:id', authenticate, (req, res) => {
  if (!db.isAdmin(req.user.employeeId)) {
    return res.status(403).json({ error: 'Admin access required' });
  }
  const data = db.getSalaryDocs(req.params.id, false);
  const payrollSummary = db.getEmployeeSalarySummary(req.params.id);
  res.json({ docs: data.myDocs, payrollSummary });
});

// =============== SALARY VIEW AUDIT TRACKER ===============

app.get('/api/salary/audit', authenticate, (req, res) => {
  const isAdminUser = db.isAdmin(req.user.employeeId);
  if (!isAdminUser) {
    return res.json({ myLogs: [], allLogs: [] });
  }
  res.json(db.getSalaryViewLogs(req.user.employeeId, isAdminUser));
});

app.post('/api/salary/audit/start', authenticate, (req, res) => {
  const { targetEmployeeId, action, docTitle } = req.body;
  if (!targetEmployeeId) return res.status(400).json({ error: 'targetEmployeeId required' });

  const log = db.startSalaryViewLog({
    targetEmployeeId,
    viewerId: req.user.employeeId,
    viewerName: req.user.name,
    action,
    docTitle
  });
  res.json({ success: true, log });
});

app.post('/api/salary/audit/ping', authenticate, (req, res) => {
  const { logId, durationSeconds } = req.body;
  const log = db.updateSalaryViewLog(logId, durationSeconds);
  res.json({ success: !!log, log });
});

// =============== ADMIN PORTAL ROUTES (NAVYA & VASUNDHRA) ===============

app.get('/api/admin/employees/next-code', authenticate, (req, res) => {
  if (!db.isAdmin(req.user.employeeId)) return res.status(403).json({ error: 'Admin access required' });
  const company = req.query.company || 'Steady Rabbit';
  const workerType = req.query.workerType || 'Employee';
  res.json({ employeeNo: db.getNextEmployeeCode(company, workerType) });
});

app.post('/api/admin/employees', authenticate, async (req, res) => {
  const result = db.adminAddEmployee(req.body, req.user.employeeId);
  if (result.error) return res.status(400).json({ error: result.error });

  const emp = result.employee;
  const portalUrl = process.env.APP_URL || req.headers.origin || 'https://steadyrabbit.in';

  // 1. Send login credentials & welcome mail to the newly added employee's email
  const candidateMailPayload = await sendHrNotificationEmail({
    to: emp.email,
    eventType: 'CANDIDATE_LOGIN',
    employeeId: emp.employee_id,
    employeeName: emp.name,
    subject: `Welcome to ${emp.company} — Your SteadyRabbit Login Details (#${emp.employee_id})`,
    body: `Hello ${emp.name},\n\nWelcome to ${emp.company}! Your SteadyRabbit HRMS account has been created.\n\nLogin Details:\n- Portal URL: ${portalUrl}/login\n- Employee No (Login ID): ${emp.employee_id}\n- Registered Email: ${emp.email}\n- Engagement Type: ${emp.worker_type || 'Employee'}\n\nPlease log in using your Employee No (${emp.employee_id}) on the SteadyRabbit portal, set your password, and complete your mandatory onboarding details.\n\nRegards,\nSteadyRabbit HR Team`,
    triggeredBy: `${req.user.name} (#${req.user.employeeId})`
  });
  const candidateEmailLog = db.logHrEmail(candidateMailPayload);

  // 2. Also notify hr@steadyrabbit.in and accounts@steadyrabbit.in (Shiv)
  const mailPayload = await sendHrNotificationEmail({
    to: 'hr@steadyrabbit.in, accounts@steadyrabbit.in',
    eventType: 'ONBOARDING',
    employeeId: emp.employee_id,
    employeeName: emp.name,
    subject: `[SteadyRabbit HR] New Employee Onboarded: ${emp.name} (#${emp.employee_id})`,
    body: `Hello HR Team,\n\nA new ${emp.worker_type || 'Employee'} has been onboarded:\n- Name: ${emp.name}\n- Employee ID: #${emp.employee_id}\n- Email: ${emp.email}\n- Company: ${emp.company}\n- Type: ${emp.worker_type || 'Employee'}\n- Added By: ${req.user.name} (#${req.user.employeeId})\n\nLogin details were dispatched to ${emp.email}.\n\nRegards,\nSteadyRabbit HR Portal`,
    triggeredBy: `${req.user.name} (#${req.user.employeeId})`
  });
  const emailLog = db.logHrEmail(mailPayload);

  res.json({
    ...result,
    candidateEmailSentTo: emp.email,
    candidateEmailLog,
    hrEmailSentTo: 'hr@steadyrabbit.in',
    emailLog
  });
});

app.get('/api/admin/separations', authenticate, (req, res) => {
  if (!db.isAdmin(req.user.employeeId)) return res.status(403).json({ error: 'Admin access required' });
  res.json({ separations: db.getSeparations() });
});

app.post('/api/admin/separations', authenticate, async (req, res) => {
  const result = db.saveSeparation(req.body, req.user.employeeId);
  if (result.error) return res.status(400).json({ error: result.error });

  const rec = result.record;
  const mailPayload = await sendHrNotificationEmail({
    eventType: 'SEPARATION',
    employeeId: rec.employee_id,
    employeeName: rec.employee_name,
    subject: `[SteadyRabbit HR] Employee Separation Notice: ${rec.employee_name} (#${rec.employee_id})`,
    body: `Hello HR Team,\n\nAn employee separation has been recorded:\n- Name: ${rec.employee_name}\n- Employee ID: #${rec.employee_id}\n- Department: ${rec.department}\n- Designation: ${rec.designation}\n- Separation Mode: ${rec.separation_mode}\n- Reason: ${rec.reason}\n- Resignation Date: ${rec.resignation_date}\n- Last Working Day: ${rec.last_working_day}\n- All Assets Taken: ${rec.assets_taken ? 'Yes' : 'No'}\n- ID Blocked: ${rec.id_blocked ? 'Yes' : 'No'}\n- Exit Checklist Status: ${rec.checklist_submitted ? 'Submitted' : 'Pending (Daily HR reminder scheduled from next day)'}\n- Remarks: ${rec.remarks || 'N/A'}\n- Processed By: ${req.user.name} (#${req.user.employeeId})\n\nRegards,\nSteadyRabbit HR Portal`,
    triggeredBy: `${req.user.name} (#${req.user.employeeId})`
  });
  const emailLog = db.logHrEmail(mailPayload);

  res.json({ ...result, hrEmailSentTo: 'hr@steadyrabbit.in', emailLog });
});

app.put('/api/admin/separations/:id/checklist', authenticate, (req, res) => {
  const result = db.updateSeparationChecklist(req.params.id, req.body || {}, req.user.employeeId);
  if (result.error) return res.status(400).json({ error: result.error });
  res.json(result);
});

app.post('/api/admin/separations/:id/reactivate', authenticate, (req, res) => {
  const result = db.reactivateEmployee(req.params.id, req.user.employeeId);
  if (result.error) return res.status(400).json({ error: result.error });
  res.json(result);
});

app.get('/api/admin/activity', authenticate, (req, res) => {
  if (!db.isAdmin(req.user.employeeId)) return res.status(403).json({ error: 'Admin access required' });
  const dateStr = req.query.date || getLocalDateStr();
  const monthStr = req.query.month || dateStr.slice(0, 7);
  res.json(db.getAdminEmployeeActivity(dateStr, monthStr));
});

app.post('/api/admin/regularize-exception', authenticate, (req, res) => {
  const { employeeId, date, dates, action, remarks } = req.body;
  const result = db.adminResolveException({
    employeeId,
    dateStr: date,
    dates,
    action,
    remarks,
    adminId: req.user.employeeId
  });
  if (result.error) return res.status(400).json({ error: result.error });
  res.json(result);
});

app.get('/api/admin/overview', authenticate, (req, res) => {
  if (!db.isAdmin(req.user.employeeId)) return res.status(403).json({ error: 'Admin access required' });
  const year = req.query.year;
  const month = req.query.month;
  res.json(db.getAdminOverview(year, month));
});

app.get('/api/admin/dashboard-analytics', authenticate, (req, res) => {
  if (!db.isAdmin(req.user.employeeId)) return res.status(403).json({ error: 'Admin access required' });
  res.json(db.getAdminDashboardAnalytics());
});

app.get('/api/admin/email-logs', authenticate, (req, res) => {
  if (!db.isAdmin(req.user.employeeId)) return res.status(403).json({ error: 'Admin access required' });
  res.json({ logs: db.getHrEmailLogs() });
});

// =============== ADMIN PAYROLL ROUTES ===============

app.get('/api/admin/payroll/data', authenticate, (req, res) => {
  if (!db.isAdmin(req.user.employeeId)) return res.status(403).json({ error: 'Admin access required' });
  res.json({ employees: db.getPayrollData() });
});

app.put('/api/admin/payroll/data/:id', authenticate, async (req, res) => {
  const result = db.updateEmployeePayrollData(req.params.id, req.body, req.user.employeeId);
  if (result.error) return res.status(400).json({ error: result.error });

  const emp = db.data.employees.find(e => e.employee_id === req.params.id) || {};
  const prof = result.profile || {};
  const mailPayload = await sendHrNotificationEmail({
    to: 'mudit@steadyrabbit.in, sachin@steadyrabbit.in, accounts@steadyrabbit.in',
    eventType: 'SALARY_UPDATE',
    employeeId: req.params.id,
    employeeName: emp.name || req.params.id,
    subject: `[SteadyRabbit Payroll] Salary Updated: ${emp.name || req.params.id} (#${req.params.id})`,
    body: `Hello Mudit, Sachin & Shiv,\n\nSalary / Payroll details have been updated:\n- Employee: ${emp.name || req.params.id} (#${req.params.id})\n- Company: ${emp.company || 'Steady Rabbit'}\n- Monthly CTC: ₹${Number(prof.monthly_ctc || 0).toLocaleString('en-IN')}\n- Basic Pay: ₹${Number(prof.basic || 0).toLocaleString('en-IN')}\n- HRA: ₹${Number(prof.hra || 0).toLocaleString('en-IN')}\n- Special Allowance: ₹${Number(prof.special_allowance || 0).toLocaleString('en-IN')}\n- PF Deduction: ₹${Number(prof.pf_deduction || 0).toLocaleString('en-IN')}\n- TDS: ₹${Number(prof.tds_pt || 0).toLocaleString('en-IN')}\n- Updated By: ${req.user.name} (#${req.user.employeeId})\n\nRegards,\nSteadyRabbit Payroll System`,
    triggeredBy: `${req.user.name} (#${req.user.employeeId})`
  });
  db.logHrEmail(mailPayload);

  res.json(result);
});

app.post('/api/admin/payroll/process', authenticate, (req, res) => {
  const month = req.body.month || getLocalDateStr().slice(0, 7);
  const result = db.processPayrollForMonth(month, req.user.employeeId);
  if (result.error) return res.status(400).json({ error: result.error });
  res.json(result);
});

app.get('/api/admin/payroll/statement', authenticate, (req, res) => {
  if (!db.isAdmin(req.user.employeeId)) return res.status(403).json({ error: 'Admin access required' });
  const month = req.query.month || getLocalDateStr().slice(0, 7);
  res.json(db.getSalaryStatementForMonth(month));
});

app.get('/api/admin/payroll/formulas', authenticate, (req, res) => {
  if (!db.isAdmin(req.user.employeeId)) return res.status(403).json({ error: 'Admin access required' });
  res.json({ formulas: db.getPayrollFormulas() });
});

app.post('/api/admin/payroll/formulas', authenticate, (req, res) => {
  const result = db.savePayrollFormula(req.body, req.user.employeeId);
  if (result.error) return res.status(400).json({ error: result.error });
  res.json(result);
});

app.delete('/api/admin/payroll/formulas/:id', authenticate, (req, res) => {
  const result = db.deletePayrollFormula(req.params.id, req.user.employeeId, req.query.month || null);
  if (result.error) return res.status(400).json({ error: result.error });
  res.json(result);
});

// =============== CANDIDATE ONBOARDING & BGV ROUTES ===============

app.post('/api/onboarding/save', authenticate, (req, res) => {
  const result = db.saveCandidateOnboarding(req.user.employeeId, req.body);
  if (result.error) return res.status(400).json({ error: result.error });
  res.json(result);
});

app.post('/api/onboarding/bgv/file', authenticate, (req, res) => {
  const { fieldKey, fileObj } = req.body || {};
  const result = db.saveCandidateBgvFile(req.user.employeeId, fieldKey, fileObj);
  if (result.error) return res.status(400).json({ error: result.error });
  res.json(result);
});

app.post('/api/onboarding/bgv', authenticate, (req, res) => {
  const { action, bgvData } = req.body;
  const result = db.saveCandidateBgv(req.user.employeeId, { action, bgvData });
  if (result.error) return res.status(400).json({ error: result.error });
  res.json(result);
});

app.get('/api/admin/bgv', authenticate, (req, res) => {
  if (!db.isAdmin(req.user.employeeId)) return res.status(403).json({ error: 'Admin access required' });
  res.json({ list: db.getAdminBgvList() });
});

app.get('/api/admin/mappings', authenticate, (req, res) => {
  if (!db.isAdmin(req.user.employeeId)) return res.status(403).json({ error: 'Admin access required' });
  res.json({ mappings: db.getMappings() });
});

app.post('/api/admin/mappings', authenticate, (req, res) => {
  const result = db.saveMapping(req.body || {}, req.user.employeeId);
  if (result.error) return res.status(400).json({ error: result.error });
  res.json(result);
});

app.put('/api/admin/employees/:id/mapping', authenticate, (req, res) => {
  const result = db.updateEmployeeBillingMapping(req.params.id, req.body || {}, req.user.employeeId);
  if (result.error) return res.status(400).json({ error: result.error });
  res.json(result);
});

app.put('/api/admin/users/:id/permissions', authenticate, (req, res) => {
  const result = db.updateUserAdminPermissions(req.params.id, req.body || {}, req.user.employeeId);
  if (result.error) return res.status(400).json({ error: result.error });
  res.json(result);
});

app.put('/api/admin/employees/:id/edit', authenticate, (req, res) => {
  const result = db.adminEditEmployeeDetails(req.params.id, req.body, req.user.employeeId);
  if (result.error) return res.status(400).json({ error: result.error });
  res.json(result);
});

// =============== SR TRACK (DESKTIME) ATTENDANCE INTEGRATION ===============

const SR_TRACK_API_URL = process.env.SR_TRACK_API_URL || 'https://steadyrabbit.duckdns.org/api/integrations/attendance';
const SR_TRACK_API_KEY = process.env.SR_TRACK_API_KEY || 'b1417b60b52a48c604e9d5c4ee4323216519d795ab03a3bdcb7a61b0ea5b06f4';

async function syncSrTrackAttendance({ date, startDate, endDate } = {}) {
  const params = new URLSearchParams();
  if (startDate && endDate) {
    params.set('startDate', startDate);
    params.set('endDate', endDate);
  } else if (date) {
    params.set('date', date);
  } else {
    params.set('date', 'today');
  }

  const url = `${SR_TRACK_API_URL}?${params.toString()}`;
  const resp = await fetch(url, {
    headers: { 'x-api-key': SR_TRACK_API_KEY }
  });
  if (!resp.ok) {
    const errText = await resp.text().catch(() => '');
    throw new Error(`SR TRACK API ${resp.status}: ${errText || resp.statusText}`);
  }
  const json = await resp.json();
  const rows = Array.isArray(json.data) ? json.data : [];
  const syncRes = db.upsertSrTrackAttendance(rows, json.date || date || getLocalDateStr());
  return {
    success: true,
    date: json.date || date || getLocalDateStr(),
    count: rows.length,
    ...syncRes
  };
}

app.post('/api/admin/sr-track/sync', authenticate, async (req, res) => {
  if (!db.isAdmin(req.user.employeeId)) return res.status(403).json({ error: 'Admin access required' });
  try {
    const { date, startDate, endDate } = req.body || {};
    const result = await syncSrTrackAttendance({ date: date || getLocalDateStr(), startDate, endDate });
    res.json(result);
  } catch (err) {
    console.error('SR TRACK sync error:', err.message);
    res.status(502).json({ error: err.message || 'Failed to sync from SR TRACK' });
  }
});

// Serve built frontend in production / hosting
const distDir = path.join(__dirname, '../dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

async function sendPendingSeparationChecklistReminders() {
  const todayStr = getLocalDateStr();
  const pending = db.getPendingSeparationChecklistReminders(todayStr);
  for (const rec of pending) {
    const mailPayload = await sendHrNotificationEmail({
      to: 'hr@steadyrabbit.in, accounts@steadyrabbit.in',
      eventType: 'SEPARATION_CHECKLIST_REMINDER',
      employeeId: rec.employee_id,
      employeeName: rec.employee_name,
      subject: `[SteadyRabbit HR Reminder] Exit Clearance Pending: ${rec.employee_name} (#${rec.employee_id})`,
      body: `Hello HR Team,\n\nThis is a daily reminder that the exit clearance checklist is still pending for:\n- Employee: ${rec.employee_name} (#${rec.employee_id})\n- Resignation Date: ${rec.resignation_date}\n- Last Working Day: ${rec.last_working_day}\n\nChecklist Status:\n- All Assets Taken: ${rec.assets_taken ? 'Yes' : 'No'}\n- Company ID Blocked: ${rec.id_blocked ? 'Yes' : 'No'}\n\nPlease open Admin Portal -> Separation and mark the checklist as submitted once completed to stop these daily reminders.\n\nRegards,\nSteadyRabbit HR Portal`,
      triggeredBy: 'Daily Separation Checklist Scheduler'
    });
    db.logHrEmail(mailPayload);
    db.markSeparationReminderSent(rec.id, todayStr);
  }
}

function scheduleMidnightSrTrackSync() {
  // Schedule daily sync & separation checklist reminders at 12:00 AM IST (UTC+5:30)
  const nowUtcMs = Date.now();
  const istOffsetMs = 5.5 * 60 * 60 * 1000;
  const nowIst = new Date(nowUtcMs + istOffsetMs);
  const nextMidnightIst = new Date(nowIst);
  nextMidnightIst.setUTCHours(24, 0, 5, 0); // 00:00:05 IST next day
  const delayMs = Math.max(1000, nextMidnightIst.getTime() - nowIst.getTime());

  setTimeout(() => {
    const todayStr = getLocalDateStr();
    const monthStart = `${todayStr.slice(0, 7)}-01`;
    syncSrTrackAttendance({ date: 'yesterday' }).catch(e => console.warn('SR TRACK 12AM yesterday sync:', e.message));
    syncSrTrackAttendance({ startDate: monthStart, endDate: todayStr }).catch(e => console.warn('SR TRACK 12AM month sync:', e.message));
    sendPendingSeparationChecklistReminders().catch(e => console.warn('Separation reminder error:', e.message));
    scheduleMidnightSrTrackSync();
  }, delayMs);
}

app.listen(PORT, () => {
  console.log(`🐇 SteadyRabbit server running on http://localhost:${PORT}`);
  // Initial background sync + 12:00 AM IST nightly sync + 10-min live attendance poll
  setTimeout(() => {
    const todayStr = getLocalDateStr();
    const monthStart = `${todayStr.slice(0, 7)}-01`;
    syncSrTrackAttendance({ startDate: monthStart, endDate: todayStr }).catch(e =>
      console.warn('SR TRACK month sync:', e.message)
    );
    sendPendingSeparationChecklistReminders().catch(e => console.warn('Separation reminder startup check:', e.message));
  }, 2000);
  scheduleMidnightSrTrackSync();
  setInterval(() => {
    syncSrTrackAttendance({ date: 'today' }).catch(e => console.warn('SR TRACK poll sync:', e.message));
  }, 10 * 60 * 1000);
});
