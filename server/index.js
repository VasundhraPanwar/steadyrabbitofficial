import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import db, { getLocalDateStr } from './db.js';

const app = express();
const PORT = 3001;
const JWT_SECRET = 'steadyrabbit-secret-key-2024';

app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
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
    user: { 
      employeeId: employee.employee_id,
      employee_id: employee.employee_id,
      name: employee.name, 
      email: employee.email,
      department: employee.department,
      designation: employee.designation,
      location: employee.location,
      dob: employee.dob,
      extension_no: employee.extension_no,
      date_of_joining: employee.date_of_joining,
      photo: employee.photo || null,
      profile_completed: !!employee.profile_completed
    } 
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
    user: { 
      employeeId: employee.employee_id,
      employee_id: employee.employee_id,
      name: employee.name, 
      email: employee.email,
      department: employee.department,
      designation: employee.designation,
      location: employee.location,
      dob: employee.dob,
      extension_no: employee.extension_no,
      date_of_joining: employee.date_of_joining,
      photo: employee.photo || null,
      profile_completed: !!employee.profile_completed
    } 
  });
});

app.post('/api/auth/signup', (req, res) => {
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
  const token = jwt.sign(
    { employeeId: employee.employee_id, name: employee.name, id: employee.id },
    JWT_SECRET,
    { expiresIn: '7d' }
  );

  res.json({
    token,
    user: {
      employeeId: employee.employee_id,
      employee_id: employee.employee_id,
      name: employee.name,
      email: employee.email,
      department: employee.department,
      designation: employee.designation,
      location: employee.location,
      dob: employee.dob,
      extension_no: employee.extension_no,
      date_of_joining: employee.date_of_joining,
      photo: employee.photo || null,
      profile_completed: !!employee.profile_completed
    }
  });
});

app.get('/api/auth/me', authenticate, (req, res) => {
  const employee = db.findEmployee(req.user.employeeId);
  if (!employee) return res.status(404).json({ error: 'User not found' });
  
  res.json({
    employee_id: employee.employee_id,
    name: employee.name,
    email: employee.email,
    department: employee.department,
    designation: employee.designation,
    date_of_joining: employee.date_of_joining,
    location: employee.location,
    dob: employee.dob,
    extension_no: employee.extension_no,
    photo: employee.photo || null,
    starred: !!employee.starred,
    profile_completed: !!employee.profile_completed
  });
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

app.post('/api/employees/:id/photo', authenticate, (req, res) => {
  const { photo } = req.body;
  const empId = req.params.id;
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

app.listen(PORT, () => {
  console.log(`🐇 SteadyRabbit server running on http://localhost:${PORT}`);
});
