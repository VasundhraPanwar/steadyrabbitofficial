import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_FILE = path.join(__dirname, 'data.json');

export function getLocalDateStr(d = new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

const INITIAL_EMPLOYEES = [
  { id: 'TN-0002', name: 'A Nikhil Naresh', location: 'Ghaziabad', dob: '24 Jun', ext: '2402', doj: '02 Jan, 2024', designation: 'Ad Monetization Manager' },
  { id: 'SR-0005', name: 'Aastha Dhanai', location: 'Noida', dob: '14 Mar', ext: '2405', doj: '15 Jan, 2024', designation: 'Marketing Associate' },
  { id: 'SR-0017C', name: 'Adil Hussain', location: 'Delhi', dob: '19 Aug', ext: '2417', doj: '01 Feb, 2024' },
  { id: 'SR-0006', name: 'Afsheen Zahra Abidi', location: 'Lucknow', dob: '05 Sep', ext: '2406', doj: '15 Jan, 2024', designation: 'Marketing Executive' },
  { id: 'TN-0034', name: 'Akhilesh Darjee', location: 'Jaipur', dob: '11 Dec', ext: '2434', doj: '10 Feb, 2024', designation: 'Tech Lead' },
  { id: 'SR-0074C', name: 'Akula Sai Srujana', location: 'Hyderabad', dob: '22 Jul', ext: '2474', doj: '01 Mar, 2024', designation: 'Data Engineer' },
  { id: 'SR-0076C', name: 'Baskar Sundaram', location: 'Chennai', dob: '18 Nov', ext: '2476', doj: '01 Mar, 2024', designation: 'Quality Engineer' },
  { id: 'SR-0035C', name: 'Bhanu Pratap Sharma', location: 'Noida', dob: '03 Feb', ext: '2435', doj: '15 Feb, 2024' },
  { id: 'SR-0049C', name: 'Gothula Murali', location: 'Bengaluru', dob: '28 Oct', ext: '2449', doj: '20 Feb, 2024' },
  { id: 'SR-0014', name: 'Himani Dhembre', location: 'Pune', dob: '12 May', ext: '2414', doj: '01 Jan, 2024' },
  { id: 'TN-0007', name: 'Jaya Ahuja', location: 'Delhi', dob: '30 Apr', ext: '2407', doj: '05 Jan, 2024', designation: 'Engagement Manager' },
  { id: 'SR-0032C', name: 'Jayesh Lande', location: 'Mumbai', dob: '16 Jun', ext: '2432', doj: '15 Feb, 2024' },
  { id: 'SR-0002', name: 'Kishan Movaliya', location: 'Surat', dob: '08 Jan', ext: '2402', doj: '01 Jan, 2024' },
  { id: 'SR-0052C', name: 'Kolluru Sai Manoj Skandha', location: 'Vijayawada', dob: '17 Sep', ext: '2452', doj: '25 Feb, 2024' },
  { id: 'SR-0045C', name: 'Krishna Kambampati', location: 'Hyderabad', dob: '09 Oct', ext: '2445', doj: '20 Feb, 2024' },
  { id: 'SR-0065', name: 'Lucky Soni', location: 'Delhi', dob: '21 Dec', ext: '2465', doj: '01 Mar, 2024' },
  { id: 'SR-0008', name: 'Manali Arya', location: 'Gurgaon', dob: '15 Aug', ext: '2408', doj: '08 Jan, 2024', department: 'Marketing', designation: 'Marketing Manager' },
  { id: 'SR-0060', name: 'Manav Oza', location: 'Ahmedabad', dob: '04 Apr', ext: '2460', doj: '01 Mar, 2024' },
  { id: 'TN-0024', name: 'Manoj Kumar Himanshu', location: 'Patna', dob: '26 Oct', ext: '2424', doj: '12 Feb, 2024' },
  { id: 'SR-0132', name: 'Mudit Aggarwal', location: 'Noida', dob: '13 Jan', ext: '2532', doj: '15 Apr, 2024', department: 'Leadership', designation: 'COO' },
  { id: 'TN-0011', name: 'Navya Rastogi', location: 'Delhi', dob: '29 Nov', ext: '2411', doj: '10 Jan, 2024', department: 'Human Resources', designation: 'HR Head' },
  { id: 'SR-0031', name: 'Nitin Singla', location: 'Chandigarh', dob: '07 Mar', ext: '2431', doj: '15 Feb, 2024' },
  { id: 'SR-0075', name: 'Pala V V Satyanarayana Murthy Reddy', location: 'Visakhapatnam', dob: '19 Jun', ext: '2475', doj: '01 Mar, 2024', designation: 'Data Engineer' },
  { id: 'SR-0059', name: 'Palak Chhabra', location: 'Delhi', dob: '23 May', ext: '2459', doj: '01 Mar, 2024' },
  { id: 'SR-0009', name: 'Prachi Sharma', location: 'Noida', dob: '11 Jul', ext: '2409', doj: '10 Jan, 2024', designation: 'Marketing Associate' },
  { id: 'SR-0032', name: 'Sachin Bansal', location: 'Delhi', dob: '02 Aug', ext: '2432', doj: '01 Dec, 2023', department: 'Leadership', designation: 'CEO' },
  { id: 'SR-0055', name: 'Sahil Teotia', location: 'Meerut', dob: '14 Sep', ext: '2455', doj: '28 Feb, 2024' },
  { id: 'SR-0023C', name: 'Sai Prathap reddy', location: 'Hyderabad', dob: '06 Dec', ext: '2423', doj: '10 Feb, 2024' },
  { id: 'SR-0063', name: 'Saif Ur Rehman Khan', location: 'Bhopal', dob: '27 Feb', ext: '2463', doj: '01 Mar, 2024' },
  { id: 'SR-0044', name: 'Sangi Vishnu Priya', location: 'Hyderabad', dob: '18 Jan', ext: '2444', doj: '20 Feb, 2024' },
  { id: 'SR-0004', name: 'Saran Dasgupta', location: 'Kolkata', dob: '25 Nov', ext: '2404', doj: '01 Jan, 2024', department: 'Marketing', designation: 'Sr. Marketing Executive' },
  { id: 'SR-0066', name: 'Saransh Agarwal', location: 'Noida', dob: '30 Oct', ext: '2466', doj: '05 Mar, 2024' },
  { id: 'SR-0048', name: 'Shaik Hafeez', location: 'Bengaluru', dob: '12 Jun', ext: '2448', doj: '20 Feb, 2024' },
  { id: 'SR-0007', name: 'Shinjini Bandyopadhyay', location: 'Kolkata', dob: '08 Aug', ext: '2407', doj: '05 Jan, 2024', designation: 'Content Strategist' },
  { id: 'SR-0030', name: 'Shiv Kumar', location: 'Delhi', dob: '16 Apr', ext: '2430', doj: '12 Feb, 2024', department: 'Finance', designation: 'Accounts Head' },
  { id: 'TN-0035', name: 'Shivrag Shukla', location: 'Kanpur', dob: '01 Jul', ext: '2435', doj: '15 Feb, 2024' },
  { id: 'SR-0042', name: 'Siddhi Agarwal', location: 'Noida', dob: '20 May', ext: '2442', doj: '18 Feb, 2024' },
  { id: 'NM-0001', name: 'Sonal Gupta', location: 'Delhi', dob: '04 Sep', ext: '2401', doj: '01 Jan, 2024', department: 'Leadership', designation: 'CTO' },
  { id: 'SR-0024C', name: 'Spoorthi K R', location: 'Bengaluru', dob: '19 Jan', ext: '2424', doj: '10 Feb, 2024' },
  { id: 'SR-0021C', name: 'Subhi Kumari', location: 'Patna', dob: '28 Feb', ext: '2421', doj: '08 Feb, 2024' },
  { id: 'SR-0057', name: 'Vaibhav Sankrit', location: 'Delhi', dob: '15 Mar', ext: '2457', doj: '01 Mar, 2024' },
  { id: 'SR-0019', name: 'Varun Siddinaboyiina', location: 'Hyderabad', dob: '22 Oct', ext: '2419', doj: '01 Feb, 2024' },
  { id: 'SR-0047', name: 'Vasundhra Panwar', location: 'Delhi', dob: '17 Nov', ext: '2447', doj: '01 Jan, 2024', department: 'Engineering & Product', designation: 'Technical Lead' },
  { id: 'TN-0032', name: 'Vijay Reddy Gaddam', location: 'Hyderabad', dob: '09 May', ext: '2432', doj: '15 Feb, 2024', designation: 'Devops Engineer' },
  { id: 'SR-0051C', name: 'Yagnesh Majeti', location: 'Bengaluru', dob: '31 Aug', ext: '2451', doj: '22 Feb, 2024' },
  { id: 'SR-0020', name: 'Zakiya Khan', location: 'Mumbai', dob: '13 Dec', ext: '2420', doj: '05 Feb, 2024' }
];

const MANAGERS_LIST = [
  { id: 'TN-0011', name: 'Navya Rastogi', role: 'HR Manager', department: 'Human Resources' },
  { id: 'SR-0032', name: 'Sachin Bansal', role: 'Engineering Manager', department: 'Engineering & Product' },
  { id: 'SR-0047', name: 'Vasundhra Panwar', role: 'Technical Lead', department: 'Engineering & Product' }
];

const INITIAL_LEAVE_TYPES = [
  { id: 1, name: 'Casual Leave', code: 'CL', default_balance: 12 },
  { id: 2, name: 'Sick Leave', code: 'SL', default_balance: 6 },
  { id: 3, name: 'Earned Leave', code: 'EL', default_balance: 15 },
  { id: 4, name: 'Compensatory Off', code: 'CO', default_balance: 0 },
  { id: 5, name: 'Restricted Holiday', code: 'RH', default_balance: 2 },
  { id: 6, name: 'Leave Without Pay', code: 'LWP', default_balance: 0 }
];

const INITIAL_HOLIDAYS_2026 = [
  { id: 101, year: 2026, month: 1, monthName: 'JAN 2026', date: '2026-01-01', name: "New Year Day", day: 'Thu', type: 'General Holiday' },
  { id: 102, year: 2026, month: 1, monthName: 'JAN 2026', date: '2026-01-26', name: "Republic Day", day: 'Mon', type: 'General Holiday' },
  { id: 103, year: 2026, month: 3, monthName: 'MAR 2026', date: '2026-03-04', name: "Holi", day: 'Wed', type: 'General Holiday' },
  { id: 104, year: 2026, month: 3, monthName: 'MAR 2026', date: '2026-03-21', name: "Eid-ul Fitr", day: 'Sat', type: 'Restricted Holiday', canApply: true },
  { id: 105, year: 2026, month: 5, monthName: 'MAY 2026', date: '2026-05-28', name: "Eid-ul Adha", day: 'Thu', type: 'Restricted Holiday', canApply: true },
  { id: 106, year: 2026, month: 8, monthName: 'AUG 2026', date: '2026-08-15', name: "Independence Day", day: 'Sat', type: 'General Holiday' },
  { id: 107, year: 2026, month: 8, monthName: 'AUG 2026', date: '2026-08-28', name: "Rakshabandhan", day: 'Fri', type: 'General Holiday' },
  { id: 108, year: 2026, month: 10, monthName: 'OCT 2026', date: '2026-10-02', name: "Mahatma Gandhi Jayanti", day: 'Fri', type: 'General Holiday' },
  { id: 109, year: 2026, month: 10, monthName: 'OCT 2026', date: '2026-10-20', name: "Dussehra", day: 'Tue', type: 'General Holiday' },
  { id: 110, year: 2026, month: 11, monthName: 'NOV 2026', date: '2026-11-08', name: "Diwali / Deepavali", day: 'Sun', type: 'General Holiday' },
  { id: 111, year: 2026, month: 11, monthName: 'NOV 2026', date: '2026-11-09', name: "Govardhan Puja", day: 'Mon', type: 'Festival' },
  { id: 112, year: 2026, month: 12, monthName: 'DEC 2026', date: '2026-12-25', name: "Christmas", day: 'Fri', type: 'General Holiday' }
];

const INITIAL_HOLIDAYS_2027 = [
  { id: 1, year: 2027, month: 1, monthName: 'JAN 2027', date: '2027-01-01', name: "New Year's Day", day: 'Friday', type: 'General Holiday' },
  { id: 2, year: 2027, month: 1, monthName: 'JAN 2027', date: '2027-01-26', name: 'Republic Day', day: 'Tuesday', type: 'General Holiday' },
  { id: 3, year: 2027, month: 3, monthName: 'MAR 2027', date: '2027-03-22', name: 'Holi', day: 'Monday', type: 'General Holiday' },
  { id: 4, year: 2027, month: 8, monthName: 'AUG 2027', date: '2027-08-15', name: 'Independence Day', day: 'Sunday', type: 'General Holiday' },
  { id: 5, year: 2027, month: 8, monthName: 'AUG 2027', date: '2027-08-17', name: 'Raksha Bandhan (Rakhi)', day: 'Tuesday', type: 'Restricted Holiday', canApply: true },
  { id: 6, year: 2027, month: 10, monthName: 'OCT 2027', date: '2027-10-02', name: 'Mahatma Gandhi Jayanti', day: 'Saturday', type: 'General Holiday' },
  { id: 7, year: 2027, month: 10, monthName: 'OCT 2027', date: '2027-10-09', name: 'Dussehra', day: 'Saturday', type: 'General Holiday' },
  { id: 8, year: 2027, month: 10, monthName: 'OCT 2027', date: '2027-10-29', name: 'Diwali/Deepavali', day: 'Friday', type: 'General Holiday' },
  { id: 9, year: 2027, month: 10, monthName: 'OCT 2027', date: '2027-10-30', name: 'Govardhan Puja', day: 'Saturday', type: 'Festival' },
  { id: 10, year: 2027, month: 12, monthName: 'DEC 2027', date: '2027-12-25', name: 'Christmas', day: 'Saturday', type: 'General Holiday' }
];

const INITIAL_REGULARIZATIONS = [
  {
    id: 1,
    employee_id: 'TN-0002',
    employee_name: 'A Nikhil Naresh',
    manager_id: 'TN-0011',
    reviewer: 'NAVYA RASTOGI',
    total_days: 1,
    permission_type: 'Regularization',
    applied_dates: '23 Nov 2026 (10:00 - 20:15)',
    total_hours: '10:15 hrs',
    remarks: 'Critical build release work completed past 7:00 PM',
    status: 'Pending',
    applied_on: '23 Nov, 2026'
  },
  {
    id: 2,
    employee_id: 'SR-0005',
    employee_name: 'Aastha Dhanai',
    manager_id: 'SR-0032',
    reviewer: 'SACHIN BANSAL',
    total_days: 1,
    permission_type: 'Regularization',
    applied_dates: '23 Nov 2026 (10:20 - 19:30)',
    total_hours: '09:10 hrs',
    remarks: 'Metro transit delay in the morning. Completed full working hours.',
    status: 'Pending',
    applied_on: '23 Nov, 2026'
  },
  {
    id: 3,
    employee_id: 'SR-0017C',
    employee_name: 'Adil Hussain',
    manager_id: 'SR-0047',
    reviewer: 'VASUNDHRA PANWAR',
    total_days: 1,
    permission_type: 'Regularization',
    applied_dates: '22 Nov 2026 (10:00 - 19:45)',
    total_hours: '09:45 hrs',
    remarks: 'Database patching & smoke testing past 7:00 PM',
    status: 'Pending',
    applied_on: '22 Nov, 2026'
  },
  {
    id: 4,
    employee_id: 'SR-0047',
    employee_name: 'Vasundhra Panwar',
    manager_id: 'SR-0032',
    reviewer: 'SACHIN BANSAL',
    total_days: 14,
    permission_type: 'Regularization',
    applied_dates: '1 Sep 2026 (10:00 - 19:32), 2 Sep 2026 (10:00 - 19:32)...',
    total_hours: '136:51 hrs',
    remarks: 'Shift extension & client deployments',
    status: 'Approved',
    applied_on: '30 Sep, 2026'
  }
];

const INITIAL_LEAVE_REQUESTS = [
  {
    id: 1,
    employee_id: 'TN-0002',
    employee_name: 'A Nikhil Naresh',
    manager_id: 'TN-0011',
    manager_name: 'Navya Rastogi',
    leave_type_id: 1,
    leave_type_name: 'Casual Leave',
    leave_type_code: 'CL',
    from_date: '2026-11-26',
    to_date: '2026-11-27',
    from_session: 'Session 1',
    to_session: 'Session 2',
    days: 2,
    reason: 'Family function out of station',
    contact_details: '+91 9876543210',
    status: 'Pending',
    applied_on: '2026-11-23T05:00:00.000Z'
  },
  {
    id: 2,
    employee_id: 'SR-0005',
    employee_name: 'Aastha Dhanai',
    manager_id: 'SR-0032',
    manager_name: 'Sachin Bansal',
    leave_type_id: 2,
    leave_type_name: 'Sick Leave',
    leave_type_code: 'SL',
    from_date: '2026-11-25',
    to_date: '2026-11-25',
    from_session: 'Session 1',
    to_session: 'Session 2',
    days: 1,
    reason: 'Medical checkup and consultation',
    contact_details: 'aastha@steadyrabbit.in',
    status: 'Pending',
    applied_on: '2026-11-23T05:30:00.000Z'
  }
];

function generateDefaultData() {
  const employees = INITIAL_EMPLOYEES.map((emp, index) => {
    const parts = emp.name.toLowerCase().split(' ').filter(Boolean);
    const email = `${parts[0]}.${parts[parts.length - 1]}@steadyrabbit.in`;
    return {
      id: index + 1,
      employee_id: emp.id,
      name: emp.name,
      email: email,
      password: null,
      is_password_set: 0,
      department: emp.department || 'Engineering & Product',
      designation: emp.designation || 'Software Associate',
      location: emp.location || 'Delhi',
      dob: emp.dob || '15 Aug',
      extension_no: emp.ext || '2400',
      date_of_joining: emp.doj || '15 Jan, 2024',
      photo: null,
      starred: false
    };
  });

  const leave_balances = [];
  let balanceId = 1;
  for (const emp of employees) {
    for (const lt of INITIAL_LEAVE_TYPES) {
      leave_balances.push({
        id: balanceId++,
        employee_id: emp.employee_id,
        leave_type_id: lt.id,
        total: lt.default_balance,
        used: 0,
        pending: emp.employee_id === 'TN-0002' && lt.id === 1 ? 2 : (emp.employee_id === 'SR-0005' && lt.id === 2 ? 1 : 0)
      });
    }
  }

  // Pre-seed past attendance
  const pastAttendance = [];
  let attId = 1;
  for (let d = 1; d <= 22; d++) {
    const dayStr = d < 10 ? `0${d}` : `${d}`;
    const date = `2026-11-${dayStr}`;
    const dayOfWeek = new Date(date).getDay();
    const isWeekend = (dayOfWeek === 0 || dayOfWeek === 6);
    
    pastAttendance.push({
      id: attId++,
      employee_id: 'SR-0047',
      date: date,
      sign_in: isWeekend ? null : '10:00:15',
      sign_out: isWeekend ? null : '19:02:40',
      status: isWeekend ? 'Off Day' : 'Present',
      total_work_seconds: isWeekend ? 0 : 32545,
      requires_regularization: false,
      regularization_reason: null
    });
  }

  return {
    employees,
    leave_types: INITIAL_LEAVE_TYPES,
    leave_balances,
    leave_requests: INITIAL_LEAVE_REQUESTS,
    holidays: [...INITIAL_HOLIDAYS_2026, ...INITIAL_HOLIDAYS_2027],
    attendance: pastAttendance,
    regularizations: INITIAL_REGULARIZATIONS,
    documents: [],
    salary_docs: [],
    engage_wishes: []
  };
}

class DatabaseStore {
  constructor() {
    this.data = null;
    this.init();
  }

  init() {
    if (fs.existsSync(DATA_FILE)) {
      try {
        const raw = fs.readFileSync(DATA_FILE, 'utf-8');
        this.data = JSON.parse(raw);
        // Ensure new structures exist if migrating
        if (!this.data.regularizations) this.data.regularizations = INITIAL_REGULARIZATIONS;
        if (!this.data.leave_requests || this.data.leave_requests.length === 0) {
          this.data.leave_requests = INITIAL_LEAVE_REQUESTS;
        }
        if (!this.data.holidays || this.data.holidays.length < 15) {
          this.data.holidays = [...INITIAL_HOLIDAYS_2026, ...INITIAL_HOLIDAYS_2027];
        }
        if (!this.data.engage_wishes) {
          this.data.engage_wishes = [];
        }
        if (!this.data.documents) {
          this.data.documents = [];
        }
        if (!this.data.salary_docs) {
          this.data.salary_docs = [];
        }
        // Ensure all employees have extra profile fields & designations
        for (const emp of this.data.employees) {
          const match = INITIAL_EMPLOYEES.find(e => e.id === emp.employee_id);
          if (match) {
            if (match.designation) emp.designation = match.designation;
            if (match.department) emp.department = match.department;
            if (!emp.location) emp.location = match.location;
            if (!emp.dob) emp.dob = match.dob;
            if (!emp.extension_no) emp.extension_no = match.ext;
            if (!emp.date_of_joining || (emp.date_of_joining === '2024-01-15' && match.doj && !emp.profile_completed)) {
              emp.date_of_joining = match.doj;
            }
          }
          if (emp.starred === undefined) emp.starred = false;
        }
        this.save();
      } catch (e) {
        console.error('Error reading data.json, reinitializing...', e);
        this.data = generateDefaultData();
        this.save();
      }
    } else {
      this.data = generateDefaultData();
      this.save();
    }
  }

  save() {
    fs.writeFileSync(DATA_FILE, JSON.stringify(this.data, null, 2), 'utf-8');
  }

  getManagers() {
    return MANAGERS_LIST;
  }

  // Employees
  findEmployee(query) {
    if (!query) return null;
    const clean = query.trim().toUpperCase().replace(/^#/, '');
    const cleanEmail = query.trim().toLowerCase();
    return this.data.employees.find(e => 
      e.employee_id.toUpperCase() === clean || 
      e.email.toLowerCase() === cleanEmail ||
      e.name.toLowerCase() === cleanEmail
    ) || null;
  }

  updateEmployeePassword(employee_id, hashedPassword) {
    const emp = this.data.employees.find(e => e.employee_id === employee_id);
    if (emp) {
      emp.password = hashedPassword;
      emp.is_password_set = 1;
      this.save();
      return true;
    }
    return false;
  }

  registerEmployee({ employeeId, name, email, hashedPassword }) {
    const cleanId = employeeId ? employeeId.trim().toUpperCase().replace(/^#/, '') : '';
    const cleanEmail = email ? email.trim().toLowerCase() : '';

    // Check if employee already exists by ID or email
    const existing = this.data.employees.find(e =>
      (cleanId && e.employee_id.toUpperCase() === cleanId) ||
      (cleanEmail && e.email.toLowerCase() === cleanEmail)
    );

    if (existing) {
      if (existing.is_password_set) {
        return { error: 'Account already exists for this Employee ID or Email. Please sign in.' };
      }
      existing.password = hashedPassword;
      existing.is_password_set = 1;
      if (name && name.trim()) existing.name = name.trim();
      this.save();
      return { employee: existing };
    }

    const newNumericId = (this.data.employees.length > 0 ? Math.max(...this.data.employees.map(e => e.id)) : 0) + 1;
    const assignedId = cleanId || `SR-${String(1000 + newNumericId)}`;
    const fullName = name ? name.trim() : assignedId;
    const nameParts = fullName.toLowerCase().split(' ').filter(Boolean);
    const assignedEmail = cleanEmail || `${nameParts[0] || 'user'}.${nameParts[nameParts.length - 1] || newNumericId}@steadyrabbit.in`;

    const newEmployee = {
      id: newNumericId,
      employee_id: assignedId,
      name: fullName,
      email: assignedEmail,
      password: hashedPassword,
      is_password_set: 1,
      department: 'Engineering & Product',
      designation: 'Software Associate',
      location: 'Delhi',
      dob: '01 Jan',
      extension_no: String(2400 + newNumericId),
      date_of_joining: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      photo: null,
      starred: false,
      profile_completed: false
    };

    this.data.employees.push(newEmployee);

    let maxBalId = this.data.leave_balances.length > 0 ? Math.max(...this.data.leave_balances.map(b => b.id)) : 0;
    for (const lt of this.data.leave_types) {
      this.data.leave_balances.push({
        id: ++maxBalId,
        employee_id: newEmployee.employee_id,
        leave_type_id: lt.id,
        total: lt.default_balance,
        used: 0,
        pending: 0
      });
    }

    this.save();
    return { employee: newEmployee };
  }

  updateEmployeePhoto(employee_id, photoDataUri) {
    const emp = this.data.employees.find(e => e.employee_id === employee_id);
    if (emp) {
      emp.photo = photoDataUri;
      this.save();
      return true;
    }
    return false;
  }

  updateEmployeeProfile(employee_id, updates) {
    const emp = this.data.employees.find(e => e.employee_id === employee_id);
    if (!emp) return null;

    const allowed = ['name', 'email', 'extension_no', 'location', 'department', 'designation', 'date_of_joining', 'dob'];
    for (const key of allowed) {
      if (updates[key] !== undefined && updates[key] !== null) {
        emp[key] = String(updates[key]).trim();
      }
    }
    emp.profile_completed = true;
    this.save();
    return {
      employee_id: emp.employee_id,
      name: emp.name,
      email: emp.email,
      department: emp.department,
      designation: emp.designation,
      location: emp.location,
      dob: emp.dob,
      extension_no: emp.extension_no,
      date_of_joining: emp.date_of_joining,
      photo: emp.photo || null,
      starred: !!emp.starred,
      profile_completed: !!emp.profile_completed
    };
  }

  toggleEmployeeStarred(employee_id) {
    const emp = this.data.employees.find(e => e.employee_id === employee_id);
    if (emp) {
      emp.starred = !emp.starred;
      this.save();
      return emp.starred;
    }
    return false;
  }

  getAllEmployees() {
    return this.data.employees.map(e => ({
      employee_id: e.employee_id,
      name: e.name,
      email: e.email,
      department: e.department,
      designation: e.designation,
      location: e.location || 'Delhi',
      dob: e.dob || '15 Aug',
      extension_no: e.extension_no || '2400',
      date_of_joining: e.date_of_joining || '15 Jan, 2024',
      photo: e.photo || null,
      starred: !!e.starred
    }));
  }

  // Leave
  getLeaveTypes() {
    return this.data.leave_types;
  }

  getLeaveBalances(employee_id) {
    return this.data.leave_balances
      .filter(b => b.employee_id === employee_id)
      .map(b => {
        const lt = this.data.leave_types.find(t => t.id === b.leave_type_id) || {};
        return {
          ...b,
          leave_type_name: lt.name,
          leave_type_code: lt.code
        };
      });
  }

  applyLeave(reqData) {
    const newId = (this.data.leave_requests.length > 0 ? Math.max(...this.data.leave_requests.map(r => r.id)) : 0) + 1;
    const emp = this.data.employees.find(e => e.employee_id === reqData.employee_id) || {};
    
    // Resolve manager ID
    let managerId = reqData.manager_id || 'SR-0032';
    let managerName = 'Sachin Bansal';
    if (reqData.applying_to) {
      if (reqData.applying_to.includes('TN-0011') || reqData.applying_to.toLowerCase().includes('navya')) {
        managerId = 'TN-0011';
        managerName = 'Navya Rastogi';
      } else if (reqData.applying_to.includes('SR-0047') || reqData.applying_to.toLowerCase().includes('vasundhra')) {
        managerId = 'SR-0047';
        managerName = 'Vasundhra Panwar';
      } else if (reqData.applying_to.includes('SR-0032') || reqData.applying_to.toLowerCase().includes('sachin')) {
        managerId = 'SR-0032';
        managerName = 'Sachin Bansal';
      }
    }

    const start = new Date(reqData.from_date);
    const end = new Date(reqData.to_date);
    let diffDays = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;
    if (isNaN(diffDays) || diffDays < 1) diffDays = 1;
    if (reqData.from_session === 'Session 2') diffDays -= 0.5;
    if (reqData.to_session === 'Session 1') diffDays -= 0.5;
    if (diffDays <= 0) diffDays = 0.5;

    const lt = this.data.leave_types.find(t => t.id === Number(reqData.leave_type_id)) || {};

    const newReq = {
      id: newId,
      employee_id: reqData.employee_id,
      employee_name: emp.name || reqData.employee_id,
      manager_id: managerId,
      manager_name: managerName,
      leave_type_id: Number(reqData.leave_type_id),
      leave_type_name: lt.name || 'Leave',
      leave_type_code: lt.code || 'LV',
      from_date: reqData.from_date,
      to_date: reqData.to_date,
      from_session: reqData.from_session || 'Session 1',
      to_session: reqData.to_session || 'Session 2',
      days: diffDays,
      reason: reqData.reason || '',
      contact_details: reqData.contact_details || '',
      status: 'Pending',
      applied_on: new Date().toISOString()
    };
    this.data.leave_requests.unshift(newReq);

    // Update pending in balance
    const balance = this.data.leave_balances.find(
      b => b.employee_id === reqData.employee_id && b.leave_type_id === Number(reqData.leave_type_id)
    );
    if (balance) {
      balance.pending = (balance.pending || 0) + diffDays;
    }

    this.save();
    return { success: true, id: newId, days: diffDays };
  }

  getLeaveRequests(employee_id, status) {
    return this.data.leave_requests
      .filter(r => (!employee_id || r.employee_id === employee_id) && (!status || r.status === status))
      .sort((a, b) => new Date(b.applied_on) - new Date(a.applied_on))
      .map(r => {
        const lt = this.data.leave_types.find(t => t.id === r.leave_type_id) || {};
        const emp = this.data.employees.find(e => e.employee_id === r.employee_id) || {};
        return {
          ...r,
          employee_name: emp.name || r.employee_name || r.employee_id,
          leave_type_name: lt.name || r.leave_type_name,
          leave_type_code: lt.code || r.leave_type_code
        };
      });
  }

  approveLeave(leaveId, managerId) {
    const req = this.data.leave_requests.find(r => r.id === Number(leaveId));
    if (!req) return { error: 'Leave request not found' };
    
    req.status = 'Approved';
    req.reviewed_by = managerId;
    req.reviewed_on = new Date().toISOString();

    // Deduct from pending, add to used
    const balance = this.data.leave_balances.find(
      b => b.employee_id === req.employee_id && b.leave_type_id === Number(req.leave_type_id)
    );
    if (balance) {
      const days = req.days || 1;
      balance.pending = Math.max(0, (balance.pending || 0) - days);
      balance.used = (balance.used || 0) + days;
    }

    this.save();
    return { success: true, record: req };
  }

  rejectLeave(leaveId, managerId, reason) {
    const req = this.data.leave_requests.find(r => r.id === Number(leaveId));
    if (!req) return { error: 'Leave request not found' };

    req.status = 'Rejected';
    req.rejection_reason = reason || 'Rejected by Manager';
    req.reviewed_by = managerId;
    req.reviewed_on = new Date().toISOString();

    // Release pending balance
    const balance = this.data.leave_balances.find(
      b => b.employee_id === req.employee_id && b.leave_type_id === Number(req.leave_type_id)
    );
    if (balance) {
      const days = req.days || 1;
      balance.pending = Math.max(0, (balance.pending || 0) - days);
    }

    this.save();
    return { success: true, record: req };
  }

  // Holidays
  getHolidays(year) {
    if (year) {
      return this.data.holidays.filter(h => h.year === Number(year));
    }
    return this.data.holidays;
  }

  // Attendance
  getTodayAttendance(employee_id, dateStr) {
    return this.data.attendance.find(a => a.employee_id === employee_id && a.date === dateStr) || null;
  }

  getAttendanceHistory(employee_id, monthStr) {
    let records = this.data.attendance.filter(a => a.employee_id === employee_id);
    if (monthStr) {
      records = records.filter(a => a.date.startsWith(monthStr));
    }
    return records.sort((a, b) => a.date.localeCompare(b.date));
  }

  getAttendanceSummary(employee_id, monthStr) {
    const now = new Date();
    const todayStr = getLocalDateStr(now);
    const currentHour = now.getHours();

    const targetMonth = monthStr || todayStr.slice(0, 7);
    const [yearNum, monthNum] = targetMonth.split('-').map(Number);
    const daysInMonth = new Date(yearNum, monthNum, 0).getDate();
    const firstDayOfWeek = new Date(yearNum, monthNum - 1, 1).getDay();

    const empAttendance = this.data.attendance.filter(
      a => a.employee_id === employee_id && a.date.startsWith(targetMonth)
    );
    const empLeaves = this.data.leave_requests.filter(
      r => r.employee_id === employee_id && r.status !== 'Rejected'
    );
    const empRegs = this.data.regularizations.filter(
      r => r.employee_id === employee_id
    );

    const days = [];
    let absentCount = 0;
    let lateInCount = 0;
    let exceptionCount = 0;
    let presentCount = 0;
    let totalWorkSecondsSum = 0;
    let workedDaysWithSeconds = 0;

    const toMinutes = (hhmmss) => {
      if (!hhmmss) return null;
      const parts = hhmmss.split(':').map(Number);
      return (parts[0] || 0) * 60 + (parts[1] || 0);
    };

    const formatDurationHM = (mins) => {
      if (!mins || mins <= 0) return '00:00';
      const h = String(Math.floor(mins / 60)).padStart(2, '0');
      const m = String(mins % 60).padStart(2, '0');
      return `${h}:${m}`;
    };

    for (let d = 1; d <= daysInMonth; d++) {
      const dayPadded = String(d).padStart(2, '0');
      const dateStr = `${targetMonth}-${dayPadded}`;
      const dateObj = new Date(yearNum, monthNum - 1, d);
      const dayOfWeek = dateObj.getDay();
      const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
      const isToday = dateStr === todayStr;
      const isFuture = dateStr > todayStr;

      const holiday = this.data.holidays.find(
        h => h.date === dateStr && (h.type === 'General Holiday' || h.type === 'Festival')
      );
      const leave = empLeaves.find(
        l => l.from_date <= dateStr && dateStr <= l.to_date
      );
      const att = empAttendance.find(a => a.date === dateStr) || null;
      const reg = empRegs.find(r => r.applied_dates && r.applied_dates.includes(dateStr)) || null;

      let statusType = '-';
      let label = 'Upcoming';
      let isAbsent = false;
      let isLateIn = false;
      let lateInStr = '00:00';
      let earlyOutStr = '00:00';
      let needsRegularization = false;
      let regStatus = reg ? reg.status : (att?.regularization_status || null);

      if (isFuture) {
        statusType = '-';
        label = 'Upcoming';
      } else if (isWeekend) {
        statusType = 'O';
        label = 'Off Day';
      } else if (holiday) {
        statusType = 'H';
        label = holiday.name;
      } else if (leave && leave.status === 'Approved') {
        statusType = 'L';
        label = `${leave.leave_type_name} (Approved)`;
      } else if (att && (att.regularization_status === 'Approved' || reg?.status === 'Approved')) {
        statusType = 'P';
        label = 'Present (Regularized)';
        regStatus = 'Approved';
        presentCount++;
        const secs = att.total_work_seconds || 32400;
        totalWorkSecondsSum += secs;
        workedDaysWithSeconds++;
      } else if (att && att.sign_in) {
        statusType = 'P';
        presentCount++;
        const inMins = toMinutes(att.sign_in);
        const shiftStartMins = 10 * 60; // 10:00 AM
        if (inMins !== null && inMins > shiftStartMins) {
          isLateIn = true;
          lateInStr = formatDurationHM(inMins - shiftStartMins);
        }

        if (att.sign_out) {
          const outMins = toMinutes(att.sign_out);
          const shiftEndMins = 19 * 60; // 7:00 PM
          if (outMins !== null && outMins < shiftEndMins) {
            earlyOutStr = formatDurationHM(shiftEndMins - outMins);
          }
        }

        if (att.total_work_seconds > 0) {
          totalWorkSecondsSum += att.total_work_seconds;
          workedDaysWithSeconds++;
        }

        const hasException = isLateIn || !!att.requires_regularization;
        if (isLateIn) lateInCount++;

        if (hasException && reg?.status !== 'Pending') {
          needsRegularization = true;
          exceptionCount++;
        }

        label = isLateIn
          ? `Late In (${lateInStr} after 10:00 AM)`
          : att.requires_regularization
            ? (att.regularization_reason || 'Shift Exception')
            : 'Present (GEN1 Shift)';
      } else if (leave && leave.status === 'Pending') {
        statusType = 'L';
        label = `${leave.leave_type_name} (Pending Approval)`;
      } else {
        // Working day, NOT signed in, and NO leave applied
        if (dateStr < todayStr || (isToday && currentHour >= 10)) {
          statusType = 'A';
          isAbsent = true;
          absentCount++;
          if (reg?.status !== 'Pending') {
            needsRegularization = true;
            exceptionCount++;
          }
          label = isToday
            ? 'Not Signed In (No Leave Applied)'
            : 'Absent (Not Signed In & No Leave Applied)';
        } else {
          statusType = '-';
          label = 'Shift starts 10:00 AM';
        }
      }

      days.push({
        date: dateStr,
        dateNum: d,
        dayOfWeek,
        isWeekend,
        isToday,
        isFuture,
        statusType,
        shift: (isWeekend || isFuture || holiday) ? null : 'GEN1',
        label,
        isAbsent,
        isLateIn,
        lateInStr,
        earlyOutStr,
        needsRegularization,
        regStatus,
        record: att
      });
    }

    const avgSecs = workedDaysWithSeconds > 0 ? Math.floor(totalWorkSecondsSum / workedDaysWithSeconds) : 0;
    const avgWorkHrs = `${String(Math.floor(avgSecs / 3600)).padStart(2, '0')}:${String(Math.floor((avgSecs % 3600) / 60)).padStart(2, '0')}`;

    return {
      month: targetMonth,
      year: yearNum,
      monthNumber: monthNum,
      firstDayOfWeek,
      daysInMonth,
      todayStr,
      stats: {
        avgWorkHrs,
        absentCount,
        lateInCount,
        exceptionCount,
        presentCount
      },
      days
    };
  }

  signIn(employee_id, dateStr, isoTimestamp) {
    let rec = this.getTodayAttendance(employee_id, dateStr);
    if (rec && rec.sign_in && !rec.sign_out) {
      return { error: 'Already signed in today' };
    }

    const timeStr = new Date(isoTimestamp).toLocaleTimeString('en-IN', { hour12: false });
    const shiftStart = new Date(`${dateStr}T10:00:00`);
    const actualSign = new Date(isoTimestamp);
    const isLate = actualSign > shiftStart;

    if (!rec) {
      const newId = (this.data.attendance.length > 0 ? Math.max(...this.data.attendance.map(a => a.id)) : 0) + 1;
      rec = {
        id: newId,
        employee_id,
        date: dateStr,
        sign_in: timeStr,
        sign_in_iso: isoTimestamp,
        sign_out: null,
        sign_out_iso: null,
        total_work_seconds: 0,
        status: isLate ? 'Present (Late)' : 'Present',
        requires_regularization: isLate,
        regularization_reason: isLate ? 'Late in after 10:00 AM' : null
      };
      this.data.attendance.push(rec);
    } else {
      rec.sign_in = timeStr;
      rec.sign_in_iso = isoTimestamp;
      rec.sign_out = null;
      rec.sign_out_iso = null;
      if (isLate) {
        rec.requires_regularization = true;
        rec.regularization_reason = 'Late in after 10:00 AM';
      }
    }

    this.save();
    return { success: true, record: rec };
  }

  signOut(employee_id, dateStr, isoTimestamp) {
    const rec = this.getTodayAttendance(employee_id, dateStr);
    if (!rec || !rec.sign_in) return { error: 'Not signed in today' };
    
    const timeStr = new Date(isoTimestamp).toLocaleTimeString('en-IN', { hour12: false });
    rec.sign_out = timeStr;
    rec.sign_out_iso = isoTimestamp;

    const inTime = rec.sign_in_iso ? new Date(rec.sign_in_iso) : new Date(`${dateStr}T${rec.sign_in}`);
    const outTime = new Date(isoTimestamp);
    const seconds = Math.max(0, Math.floor((outTime - inTime) / 1000));
    rec.total_work_seconds = seconds;

    const shiftEnd = new Date(`${dateStr}T19:00:00`);
    if (outTime > shiftEnd) {
      rec.requires_regularization = true;
      rec.regularization_reason = (rec.regularization_reason ? rec.regularization_reason + '; ' : '') + 'Work extended beyond 7:00 PM';
    } else if (outTime < shiftEnd && seconds < 9 * 3600) {
      rec.requires_regularization = true;
      rec.regularization_reason = (rec.regularization_reason ? rec.regularization_reason + '; ' : '') + 'Early sign-out before 7:00 PM';
    }

    this.save();
    return { success: true, record: rec };
  }

  // Regularization
  getRegularizations(employee_id) {
    if (employee_id) {
      return this.data.regularizations.filter(r => r.employee_id === employee_id);
    }
    return this.data.regularizations;
  }

  applyRegularization(reqData) {
    const newId = (this.data.regularizations.length > 0 ? Math.max(...this.data.regularizations.map(r => r.id)) : 0) + 1;
    const emp = this.data.employees.find(e => e.employee_id === reqData.employee_id) || {};

    let managerId = reqData.manager_id || 'SR-0032';
    let reviewerName = reqData.reviewer || 'SACHIN BANSAL';

    if (reviewerName.includes('TN-0011') || reviewerName.toUpperCase().includes('NAVYA')) {
      managerId = 'TN-0011';
      reviewerName = 'NAVYA RASTOGI';
    } else if (reviewerName.includes('SR-0047') || reviewerName.toUpperCase().includes('VASUNDHRA')) {
      managerId = 'SR-0047';
      reviewerName = 'VASUNDHRA PANWAR';
    } else if (reviewerName.includes('SR-0032') || reviewerName.toUpperCase().includes('SACHIN')) {
      managerId = 'SR-0032';
      reviewerName = 'SACHIN BANSAL';
    }

    const item = {
      id: newId,
      employee_id: reqData.employee_id,
      employee_name: emp.name || reqData.employee_id,
      manager_id: managerId,
      reviewer: reviewerName,
      total_days: reqData.total_days || 1,
      permission_type: 'Regularization',
      applied_dates: reqData.applied_dates || reqData.from_date,
      total_hours: reqData.total_hours || '09:00 hrs',
      remarks: reqData.remarks || reqData.reason || '-',
      status: 'Pending',
      applied_on: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
    };
    this.data.regularizations.unshift(item);

    // Update attendance record if date provided
    if (reqData.date) {
      const att = this.getTodayAttendance(reqData.employee_id, reqData.date);
      if (att) {
        att.requires_regularization = false;
        att.regularization_status = 'Pending Approval';
      }
    }

    this.save();
    return { success: true, item };
  }

  approveRegularization(regId, managerId) {
    const reg = this.data.regularizations.find(r => r.id === Number(regId));
    if (!reg) return { error: 'Regularization not found' };

    reg.status = 'Approved';
    reg.reviewed_by = managerId;
    reg.reviewed_on = new Date().toISOString();

    // Update or create attendance record as Regularized Present
    if (reg.applied_dates) {
      const dateMatch = reg.applied_dates.match(/\d{4}-\d{2}-\d{2}/);
      if (dateMatch) {
        const regDate = dateMatch[0];
        let att = this.getTodayAttendance(reg.employee_id, regDate);
        if (att) {
          att.status = 'Present (Regularized)';
          att.requires_regularization = false;
          att.regularization_status = 'Approved';
        } else {
          const newId = (this.data.attendance.length > 0 ? Math.max(...this.data.attendance.map(a => a.id)) : 0) + 1;
          this.data.attendance.push({
            id: newId,
            employee_id: reg.employee_id,
            date: regDate,
            sign_in: '10:00:00',
            sign_out: '19:00:00',
            total_work_seconds: 32400,
            status: 'Present (Regularized)',
            requires_regularization: false,
            regularization_status: 'Approved',
            regularization_reason: reg.remarks || 'Regularized'
          });
        }
      }
    }

    this.save();
    return { success: true, record: reg };
  }

  rejectRegularization(regId, managerId, reason) {
    const reg = this.data.regularizations.find(r => r.id === Number(regId));
    if (!reg) return { error: 'Regularization not found' };

    reg.status = 'Rejected';
    reg.rejection_reason = reason || 'Rejected by Manager';
    reg.reviewed_by = managerId;
    reg.reviewed_on = new Date().toISOString();

    this.save();
    return { success: true, record: reg };
  }

  // Pending Approvals For Logged-In User/Manager
  getPendingApprovalsForUser(userId) {
    const emp = this.data.employees.find(e => e.employee_id === userId);
    const empName = emp ? emp.name.toUpperCase() : '';

    const pendingLeaves = this.data.leave_requests.filter(r => 
      r.status === 'Pending' && 
      (r.manager_id === userId || (r.manager_name && r.manager_name.toUpperCase().includes(empName)))
    );

    const pendingRegs = this.data.regularizations.filter(r => 
      r.status === 'Pending' && 
      (r.manager_id === userId || (r.reviewer && r.reviewer.toUpperCase().includes(empName)))
    );

    return {
      leaves: pendingLeaves,
      regularizations: pendingRegs,
      totalCount: pendingLeaves.length + pendingRegs.length
    };
  }

  // =============== ENGAGE: BIRTHDAYS & WORK ANNIVERSARIES ===============

  parseDateParts(str) {
    if (!str || typeof str !== 'string') return null;
    const clean = str.trim();
    const months = {
      jan: 1, january: 1, feb: 2, february: 2, mar: 3, march: 3,
      apr: 4, april: 4, may: 5, jun: 6, june: 6, jul: 7, july: 7,
      aug: 8, august: 8, sep: 9, sept: 9, september: 9, oct: 10, october: 10,
      nov: 11, november: 11, dec: 12, december: 12
    };

    // Format: YYYY-MM-DD
    const isoMatch = clean.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
    if (isoMatch) {
      return { year: Number(isoMatch[1]), month: Number(isoMatch[2]), day: Number(isoMatch[3]) };
    }

    // Format: DD/MM/YYYY or DD-MM-YYYY
    const dmyNum = clean.match(/^(\d{1,2})[\/\-](\d{1,2})(?:[\/\-](\d{2,4}))?$/);
    if (dmyNum) {
      let yr = dmyNum[3] ? Number(dmyNum[3]) : null;
      if (yr && yr < 100) yr += 2000;
      return { year: yr, month: Number(dmyNum[2]), day: Number(dmyNum[1]) };
    }

    // Format: "24 Jun" or "02 Jan, 2024" or "Jun 24, 1998"
    const textMatch = clean.match(/^(\d{1,2})\s+([A-Za-z]+)(?:[,\s]+(\d{4}))?$/);
    if (textMatch) {
      const m = months[textMatch[2].toLowerCase()];
      if (m) {
        return {
          day: Number(textMatch[1]),
          month: m,
          year: textMatch[3] ? Number(textMatch[3]) : null
        };
      }
    }

    const revMatch = clean.match(/^([A-Za-z]+)\s+(\d{1,2})(?:[,\s]+(\d{4}))?$/);
    if (revMatch) {
      const m = months[revMatch[1].toLowerCase()];
      if (m) {
        return {
          day: Number(revMatch[2]),
          month: m,
          year: revMatch[3] ? Number(revMatch[3]) : null
        };
      }
    }

    return null;
  }

  getEngageNotifications() {
    const now = new Date();
    const todayMid = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const currentYear = now.getFullYear();

    const todayEvents = [];
    const upcomingEvents = [];
    const recentEvents = [];

    const calcDaysOffset = (month, day) => {
      const candidates = [
        new Date(currentYear - 1, month - 1, day),
        new Date(currentYear, month - 1, day),
        new Date(currentYear + 1, month - 1, day)
      ];
      let bestDiff = null;
      let bestTarget = null;
      for (const c of candidates) {
        const diff = Math.round((c - todayMid) / (1000 * 60 * 60 * 24));
        if (bestDiff === null || Math.abs(diff) < Math.abs(bestDiff)) {
          bestDiff = diff;
          bestTarget = c;
        }
      }
      return { daysOffset: bestDiff, eventDate: bestTarget };
    };

    const monthShort = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    for (const emp of this.data.employees) {
      // 1. Check Birthday
      const dobParts = this.parseDateParts(emp.dob);
      if (dobParts && dobParts.month && dobParts.day) {
        const { daysOffset } = calcDaysOffset(dobParts.month, dobParts.day);
        const dateLabel = `${String(dobParts.day).padStart(2, '0')} ${monthShort[dobParts.month - 1]}`;
        const item = {
          event_id: `bday-${emp.employee_id}`,
          type: 'birthday',
          employee_id: emp.employee_id,
          name: emp.name,
          designation: emp.designation,
          department: emp.department,
          photo: emp.photo || null,
          dateLabel,
          daysOffset,
          title: daysOffset === 0 ? `Happy Birthday, ${emp.name}! 🎂` : `${emp.name}'s Birthday`,
          description: daysOffset === 0
            ? `${emp.name} is celebrating their birthday today! Send them warm wishes.`
            : daysOffset > 0
              ? `Celebrating birthday on ${dateLabel} (in ${daysOffset} day${daysOffset === 1 ? '' : 's'})`
              : `Celebrated birthday on ${dateLabel} (${Math.abs(daysOffset)} day${Math.abs(daysOffset) === 1 ? '' : 's'} ago)`
        };

        if (daysOffset === 0) todayEvents.push(item);
        else if (daysOffset > 0 && daysOffset <= 30) upcomingEvents.push(item);
        else if (daysOffset < 0 && daysOffset >= -14) recentEvents.push(item);
      }

      // 2. Check Work Anniversary (1, 2, 3... years completed)
      const dojParts = this.parseDateParts(emp.date_of_joining);
      if (dojParts && dojParts.month && dojParts.day && dojParts.year) {
        const { daysOffset, eventDate } = calcDaysOffset(dojParts.month, dojParts.day);
        const yearsCompleted = eventDate.getFullYear() - dojParts.year;

        if (yearsCompleted >= 1) {
          const dateLabel = `${String(dojParts.day).padStart(2, '0')} ${monthShort[dojParts.month - 1]}`;
          const yrText = `${yearsCompleted} Year${yearsCompleted > 1 ? 's' : ''}`;
          const item = {
            event_id: `anniv-${emp.employee_id}-${yearsCompleted}`,
            type: 'anniversary',
            years: yearsCompleted,
            employee_id: emp.employee_id,
            name: emp.name,
            designation: emp.designation,
            department: emp.department,
            photo: emp.photo || null,
            dateLabel,
            daysOffset,
            title: daysOffset === 0
              ? `Happy ${yrText} Work Anniversary, ${emp.name}! 🏆`
              : `${emp.name} — ${yrText} Work Anniversary`,
            description: daysOffset === 0
              ? `${emp.name} completed ${yrText} at SteadyRabbit today! Congratulations on the milestone.`
              : daysOffset > 0
                ? `Completes ${yrText} on ${dateLabel} (in ${daysOffset} day${daysOffset === 1 ? '' : 's'})`
                : `Completed ${yrText} on ${dateLabel} (${Math.abs(daysOffset)} day${Math.abs(daysOffset) === 1 ? '' : 's'} ago)`
          };

          if (daysOffset === 0) todayEvents.push(item);
          else if (daysOffset > 0 && daysOffset <= 30) upcomingEvents.push(item);
          else if (daysOffset < 0 && daysOffset >= -14) recentEvents.push(item);
        }
      }
    }

    upcomingEvents.sort((a, b) => a.daysOffset - b.daysOffset);
    recentEvents.sort((a, b) => b.daysOffset - a.daysOffset);

    return {
      today: todayEvents,
      upcoming: upcomingEvents,
      recent: recentEvents,
      wishes: this.data.engage_wishes || [],
      todayCount: todayEvents.length
    };
  }

  addEngageWish({ fromEmployeeId, fromName, targetEmployeeId, targetName, eventType, message }) {
    if (!this.data.engage_wishes) this.data.engage_wishes = [];
    const newId = (this.data.engage_wishes.length > 0 ? Math.max(...this.data.engage_wishes.map(w => w.id)) : 0) + 1;
    const sender = this.data.employees.find(e => e.employee_id === fromEmployeeId);

    const wish = {
      id: newId,
      from_employee_id: fromEmployeeId,
      from_name: fromName || sender?.name || fromEmployeeId,
      from_photo: sender?.photo || null,
      target_employee_id: targetEmployeeId || null,
      target_name: targetName || null,
      event_type: eventType || 'shoutout',
      message,
      likes: [],
      created_at: new Date().toISOString()
    };

    this.data.engage_wishes.unshift(wish);
    this.save();
    return wish;
  }

  toggleEngageLike(wishId, employeeId) {
    if (!this.data.engage_wishes) return null;
    const wish = this.data.engage_wishes.find(w => w.id === Number(wishId));
    if (!wish) return null;
    if (!wish.likes) wish.likes = [];

    const idx = wish.likes.indexOf(employeeId);
    if (idx >= 0) {
      wish.likes.splice(idx, 1);
    } else {
      wish.likes.push(employeeId);
    }
    this.save();
    return wish;
  }

  // =============== DOCUMENTS & SALARY DOCS ===============

  isAdmin(employeeId) {
    return String(employeeId || '').toUpperCase() === 'TN-0011';
  }

  getDocumentsForUser(employeeId, isAdminUser) {
    const docs = this.data.documents || [];
    if (isAdminUser) {
      return docs;
    }
    return docs.filter(
      d => d.uploaded_by_id === employeeId ||
           d.target_employee_id === employeeId ||
           d.target_employee_id === 'ALL'
    );
  }

  addDocument({ title, category, fileName, fileType, fileSize, fileData, uploadedById, uploadedByName, targetEmployeeId }) {
    if (!this.data.documents) this.data.documents = [];
    const newId = (this.data.documents.length > 0 ? Math.max(...this.data.documents.map(d => d.id)) : 0) + 1;
    const isAdminUser = this.isAdmin(uploadedById);
    const resolvedTarget = isAdminUser ? (targetEmployeeId || 'ALL') : uploadedById;

    const targetEmp = resolvedTarget === 'ALL'
      ? null
      : this.data.employees.find(e => e.employee_id === resolvedTarget);

    const doc = {
      id: newId,
      title,
      category: category || 'Documents',
      file_name: fileName,
      file_type: fileType || 'application/octet-stream',
      file_size: fileSize || 0,
      file_data: fileData,
      uploaded_by_id: uploadedById,
      uploaded_by_name: uploadedByName,
      target_employee_id: resolvedTarget,
      target_employee_name: resolvedTarget === 'ALL' ? 'All Employees' : (targetEmp?.name || resolvedTarget),
      uploaded_on: new Date().toISOString()
    };

    this.data.documents.unshift(doc);
    this.save();
    return doc;
  }

  deleteDocument(docId, requesterId) {
    if (!this.data.documents) return { error: 'Not found' };
    const idx = this.data.documents.findIndex(d => d.id === Number(docId));
    if (idx === -1) return { error: 'Document not found' };

    const doc = this.data.documents[idx];
    if (!this.isAdmin(requesterId) && doc.uploaded_by_id !== requesterId) {
      return { error: 'Permission denied' };
    }

    this.data.documents.splice(idx, 1);
    this.save();
    return { success: true };
  }

  getSalaryDocs(employeeId, isAdminUser) {
    const docs = this.data.salary_docs || [];
    const myDocs = docs.filter(d => d.target_employee_id === employeeId || d.target_employee_id === 'ALL');
    return {
      myDocs,
      allDocs: isAdminUser ? docs : []
    };
  }

  addSalaryDoc({ targetEmployeeId, docType, monthYear, paidDays, grossPay, deduction, netPay, fileName, fileType, fileSize, fileData, uploadedById, uploadedByName }) {
    if (!this.isAdmin(uploadedById)) {
      return { error: 'Only Admin (Navya Rastogi) can upload salary documents.' };
    }
    if (!this.data.salary_docs) this.data.salary_docs = [];
    const newId = (this.data.salary_docs.length > 0 ? Math.max(...this.data.salary_docs.map(d => d.id)) : 0) + 1;
    const targetEmp = this.data.employees.find(e => e.employee_id === targetEmployeeId);

    const doc = {
      id: newId,
      target_employee_id: targetEmployeeId,
      target_employee_name: targetEmp?.name || targetEmployeeId,
      doc_type: docType || 'Payslip',
      month_year: monthYear || 'Nov 2026',
      paid_days: paidDays ? Number(paidDays) : 22,
      gross_pay: grossPay || '',
      deduction: deduction || '',
      net_pay: netPay || '',
      file_name: fileName,
      file_type: fileType || 'application/pdf',
      file_size: fileSize || 0,
      file_data: fileData,
      uploaded_by_id: uploadedById,
      uploaded_by_name: uploadedByName,
      uploaded_on: new Date().toISOString()
    };

    this.data.salary_docs.unshift(doc);
    this.save();
    return { success: true, doc };
  }

  deleteSalaryDoc(docId, requesterId) {
    if (!this.isAdmin(requesterId)) {
      return { error: 'Only Admin (Navya Rastogi) can delete salary documents.' };
    }
    if (!this.data.salary_docs) return { error: 'Not found' };
    const idx = this.data.salary_docs.findIndex(d => d.id === Number(docId));
    if (idx === -1) return { error: 'Salary document not found' };

    this.data.salary_docs.splice(idx, 1);
    this.save();
    return { success: true };
  }
}

const db = new DatabaseStore();
export default db;
