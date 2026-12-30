import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_FILE = path.join(__dirname, 'data.json');

export function getLocalDateStr(d = new Date()) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(d);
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
  { id: 1, name: 'Annual Leave', code: 'AL', default_balance: 10 },
  { id: 2, name: 'Loss of Pay', code: 'LOP', default_balance: 0 }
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
  { id: 1, year: 2027, month: 1, monthName: 'JAN 2027', date: '2027-01-01', displayDate: '01 January 2027', name: "New Year's Day", day: 'Fri', type: 'General Holiday', toBeDeclared: false },
  { id: 2, year: 2027, month: 1, monthName: 'JAN 2027', date: '2027-01-26', displayDate: '26 January 2027', name: 'Republic Day', day: 'Tue', type: 'General Holiday', toBeDeclared: false },
  { id: 3, year: 2027, month: null, monthName: 'TBD', date: 'To be declared', displayDate: 'To be declared', name: 'Holi', day: 'TBD', type: 'General Holiday', toBeDeclared: true },
  { id: 4, year: 2027, month: null, monthName: 'TBD', date: 'To be declared', displayDate: 'To be declared', name: 'Raksha Bandhan', day: 'TBD', type: 'Restricted Holiday', canApply: false, toBeDeclared: true },
  { id: 5, year: 2027, month: 8, monthName: 'AUG 2027', date: '2027-08-15', displayDate: '15 August 2027', name: 'Independence Day', day: 'Sun', type: 'General Holiday', toBeDeclared: false },
  { id: 6, year: 2027, month: 10, monthName: 'OCT 2027', date: '2027-10-02', displayDate: '02 October 2027', name: 'Mahatma Gandhi Jayanti', day: 'Sat', type: 'General Holiday', toBeDeclared: false },
  { id: 7, year: 2027, month: null, monthName: 'TBD', date: 'To be declared', displayDate: 'To be declared', name: 'Dussehra', day: 'TBD', type: 'General Holiday', toBeDeclared: true },
  { id: 8, year: 2027, month: null, monthName: 'TBD', date: 'To be declared', displayDate: 'To be declared', name: 'Diwali', day: 'TBD', type: 'General Holiday', toBeDeclared: true },
  { id: 9, year: 2027, month: null, monthName: 'TBD', date: 'To be declared', displayDate: 'To be declared', name: 'Govardhan Puja', day: 'TBD', type: 'Festival', toBeDeclared: true },
  { id: 10, year: 2027, month: 12, monthName: 'DEC 2027', date: '2027-12-25', displayDate: '25 December 2027', name: 'Christmas', day: 'Sat', type: 'General Holiday', toBeDeclared: false }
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
    leave_type_name: 'Annual Leave',
    leave_type_code: 'AL',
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
    leave_type_id: 1,
    leave_type_name: 'Annual Leave',
    leave_type_code: 'AL',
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
        pending: emp.employee_id === 'TN-0002' && lt.id === 1 ? 2 : (emp.employee_id === 'SR-0005' && lt.id === 1 ? 1 : 0)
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
    engage_wishes: [],
    separations: [],
    salary_view_logs: [],
    payroll_profiles: {},
    payroll_runs: {},
    payroll_formulas: [],
    sr_track_attendance: {},
    sr_track_last_sync: null,
    email_logs: [],
    helpdesk_tickets: []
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
        // Only keep 2 leave types: Annual Leave (10) and Loss of Pay (0)
        this.data.leave_types = [...INITIAL_LEAVE_TYPES];
        if (Array.isArray(this.data.leave_balances)) {
          const validBalances = [];
          let maxBalId = this.data.leave_balances.length > 0 ? Math.max(...this.data.leave_balances.map(b => b.id || 0)) : 0;
          const employeesList = Array.isArray(this.data.employees) ? this.data.employees : [];
          for (const emp of employeesList) {
            const empBals = this.data.leave_balances.filter(b => b.employee_id === emp.employee_id);
            const al = empBals.find(b => b.leave_type_id === 1);
            validBalances.push({
              id: al?.id || ++maxBalId,
              employee_id: emp.employee_id,
              leave_type_id: 1,
              total: 10,
              used: Number((al?.used || 0).toFixed(2)),
              pending: Number((al?.pending || 0).toFixed(2))
            });
            const oldLwp = empBals.find(b => b.leave_type_id === 6);
            const existingLop = empBals.find(b => b.leave_type_id === 2 && b.total === 0);
            const lopSource = existingLop || oldLwp;
            validBalances.push({
              id: lopSource?.id || ++maxBalId,
              employee_id: emp.employee_id,
              leave_type_id: 2,
              total: 0,
              used: Number((lopSource?.used || 0).toFixed(2)),
              pending: Number((lopSource?.pending || 0).toFixed(2))
            });
          }
          this.data.leave_balances = validBalances;
        }
        if (!this.data.holidays || this.data.holidays.length < 15) {
          this.data.holidays = [...INITIAL_HOLIDAYS_2026, ...INITIAL_HOLIDAYS_2027];
        } else {
          // Sync 2027 calendar so lunar holidays stay 'To be declared' unless explicitly updated by admin
          const hasOld2027 = this.data.holidays.some(h => h.year === 2027 && h.name === 'Holi' && h.date === '2027-03-22');
          if (hasOld2027) {
            this.data.holidays = [
              ...this.data.holidays.filter(h => h.year !== 2027),
              ...INITIAL_HOLIDAYS_2027
            ];
          }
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
        if (!this.data.separations) {
          this.data.separations = [];
        }
        if (!this.data.salary_view_logs) {
          this.data.salary_view_logs = [];
        }
        if (!this.data.payroll_profiles) {
          this.data.payroll_profiles = {};
        }
        if (!this.data.payroll_runs) {
          this.data.payroll_runs = {};
        }
        if (!Array.isArray(this.data.payroll_formulas)) {
          this.data.payroll_formulas = [];
        }
        if (!this.data.mappings || typeof this.data.mappings !== 'object') {
          this.data.mappings = { vendors: {}, clients: {} };
        }
        if (!this.data.mappings.vendors) this.data.mappings.vendors = {};
        if (!this.data.mappings.clients) this.data.mappings.clients = {};
        if (!this.data.sr_track_attendance || typeof this.data.sr_track_attendance !== 'object') {
          this.data.sr_track_attendance = {};
        }
        if (!this.data.sr_track_last_sync) {
          this.data.sr_track_last_sync = null;
        }
        if (!this.data.email_logs) {
          this.data.email_logs = [];
        }
        if (!this.data.helpdesk_tickets) {
          this.data.helpdesk_tickets = [];
        }
        if (!this.data.org_chart || typeof this.data.org_chart !== 'object') {
          this.data.org_chart = {
            tier1: ['SR-0032', 'SR-0132', 'NM-0001'],
            tier2: ['TN-0011', 'SR-0030'],
            reports: {}
          };
        }
        // Populate missing default fields ONLY (never overwrite user-saved changes!)
        for (const emp of this.data.employees) {
          const match = INITIAL_EMPLOYEES.find(e => e.id === emp.employee_id);
          if (match) {
            if (!emp.designation && match.designation) emp.designation = match.designation;
            if (!emp.department && match.department) emp.department = match.department;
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
  _emailVariants(email) {
    const low = String(email || '').trim().toLowerCase();
    if (!low.includes('@')) return [low];
    const [local, domain] = low.split('@');
    if (domain === 'steadyrabbit.in' || domain === 'steady-rabbit.com') {
      return [`${local}@steadyrabbit.in`, `${local}@steady-rabbit.com`];
    }
    return [low];
  }

  findEmployee(query) {
    if (!query) return null;
    const clean = query.trim().toUpperCase().replace(/^#/, '');
    const cleanEmail = query.trim().toLowerCase();
    const queryEmails = this._emailVariants(cleanEmail);
    return this.data.employees.find(e => 
      e.employee_id.toUpperCase() === clean || 
      queryEmails.includes((e.email || '').toLowerCase()) ||
      (e.name || '').toLowerCase() === cleanEmail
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
    const emailOpts = cleanEmail ? this._emailVariants(cleanEmail) : [];

    // Check if employee already exists by ID or email
    const existing = this.data.employees.find(e =>
      (cleanId && e.employee_id.toUpperCase() === cleanId) ||
      (emailOpts.length > 0 && emailOpts.includes((e.email || '').toLowerCase()))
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

  sanitizeEmployee(emp) {
    if (!emp) return null;
    return {
      employeeId: emp.employee_id,
      employee_id: emp.employee_id,
      name: emp.name,
      email: emp.email,
      department: emp.department,
      designation: emp.designation,
      location: emp.location ?? 'Delhi',
      company: emp.company ?? 'Steady Rabbit',
      attendance_scheme: emp.attendance_scheme ?? '10:00 AM to 07:00 PM (GEN1)',
      employment_status: emp.employment_status ?? 'Active',
      dob: emp.dob ?? '',
      extension_no: emp.extension_no ?? '',
      date_of_joining: emp.date_of_joining ?? '',
      mobile: emp.mobile || '',
      gender: emp.gender || '',
      blood_group: emp.blood_group || '',
      emergency_contact: emp.emergency_contact || '',
      emergency_contact_name: emp.emergency_contact_name || '',
      father_name: emp.father_name || '',
      spouse_name: emp.spouse_name || '',
      address: emp.address || '',
      photo: emp.photo || null,
      starred: !!emp.starred,
      profile_completed: !!emp.profile_completed,
      onboarding_pending: !!emp.onboarding_pending,
      send_bgv: !!emp.send_bgv,
      bgv_status: emp.bgv_status || 'Not Required',
      bgv_submitted_at: emp.bgv_submitted_at || null,
      bgv_data: emp.bgv_data || null,
      onboarding_details: emp.onboarding_details || null,
      worker_type: emp.worker_type || 'Employee',
      mapped_partner: emp.mapped_partner || '',
      billing_mapping: emp.billing_mapping || null,
      reporting_manager_id: this.getReportingManagerForEmployee(emp.employee_id)?.employee_id || null,
      reporting_manager_name: this.getReportingManagerForEmployee(emp.employee_id)?.name || null,
      reporting_manager_label: this.getReportingManagerForEmployee(emp.employee_id)?.label || null,
      isAdmin: this.isAdmin(emp.employee_id),
      is_super_admin: ['TN-0011', 'SR-0047', 'SR-0030'].includes(String(emp.employee_id || '').toUpperCase()),
      admin_permissions: Array.isArray(emp.admin_permissions) ? emp.admin_permissions : null
    };
  }

  updateEmployeeProfile(employee_id, updates) {
    const cleanId = String(employee_id || '').trim().toUpperCase().replace(/^#/, '');
    const emp = this.data.employees.find(e => e.employee_id.toUpperCase() === cleanId);
    if (!emp) return null;

    const allowed = [
      'name', 'email', 'extension_no', 'location', 'department', 'designation',
      'date_of_joining', 'dob', 'mobile', 'gender', 'blood_group',
      'emergency_contact', 'emergency_contact_name', 'father_name', 'spouse_name', 'address'
    ];
    for (const key of allowed) {
      if (updates[key] !== undefined && updates[key] !== null) {
        emp[key] = String(updates[key]).trim();
      }
    }
    emp.profile_completed = true;
    this.save();
    return this.sanitizeEmployee(emp);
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
    return this.data.employees
      .filter(e => e.employment_status !== 'Separated')
      .map(e => this.sanitizeEmployee(e));
  }

  getReportingManagerForEmployee(employeeId) {
    const oc = this.getOrgChart();
    const cleanId = String(employeeId || '').trim();
    if (!cleanId) return null;

    let mgrId = null;
    for (const [mId, list] of Object.entries(oc.reports || {})) {
      if (Array.isArray(list) && list.includes(cleanId)) {
        mgrId = mId;
        break;
      }
    }
    if (!mgrId) {
      if ((oc.tier2 || []).includes(cleanId)) {
        mgrId = 'SR-0032';
      } else if (!(oc.tier1 || []).includes(cleanId)) {
        mgrId = 'TN-0011';
      }
    }
    if (!mgrId) return null;
    const mgr = (this.data.employees || []).find(e => e.employee_id === mgrId);
    if (!mgr) return null;
    return {
      employee_id: mgr.employee_id,
      name: mgr.name,
      designation: mgr.designation || 'Reporting Manager',
      label: `${mgr.name} (#${mgr.employee_id}) - ${mgr.designation || 'Reporting Manager'}`
    };
  }

  getOrgChart() {
    if (!this.data.org_chart || typeof this.data.org_chart !== 'object') {
      this.data.org_chart = {
        tier1: ['SR-0032', 'SR-0132', 'NM-0001'],
        tier2: ['TN-0011', 'SR-0030'],
        reports: {}
      };
    }
    return this.data.org_chart;
  }

  saveOrgChart(orgChartData, adminId) {
    if (!this.isAdmin(adminId)) return { error: 'Admin access required.' };
    const tier1 = Array.isArray(orgChartData?.tier1) ? orgChartData.tier1 : ['SR-0032', 'SR-0132', 'NM-0001'];
    const tier2 = Array.isArray(orgChartData?.tier2) ? orgChartData.tier2 : ['TN-0011', 'SR-0030'];
    const reports = orgChartData?.reports && typeof orgChartData.reports === 'object' ? orgChartData.reports : {};
    this.data.org_chart = {
      tier1,
      tier2,
      reports,
      updated_by: adminId,
      updated_at: new Date().toISOString()
    };
    this.save();
    return { success: true, orgChart: this.data.org_chart };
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
          total: Number((b.total || 0).toFixed(2)),
          used: Number((b.used || 0).toFixed(2)),
          pending: Number((b.pending || 0).toFixed(2)),
          leave_type_name: lt.name,
          leave_type_code: lt.code
        };
      });
  }

  applyLeave(reqData) {
    const newId = (this.data.leave_requests.length > 0 ? Math.max(...this.data.leave_requests.map(r => r.id)) : 0) + 1;
    const emp = this.data.employees.find(e => e.employee_id === reqData.employee_id) || {};
    
    // Resolve manager ID dynamically from (#ID) or name
    const orgMgr = this.getReportingManagerForEmployee(reqData.employee_id);
    let managerId = reqData.manager_id || orgMgr?.employee_id || 'SR-0032';
    let managerName = orgMgr?.name || 'Sachin Bansal';
    if (reqData.applying_to) {
      const idMatch = String(reqData.applying_to).match(/\(#([^)]+)\)/);
      if (idMatch) {
        const mEmp = this.data.employees.find(e => e.employee_id === idMatch[1]);
        if (mEmp) {
          managerId = mEmp.employee_id;
          managerName = mEmp.name;
        }
      } else if (reqData.applying_to.toLowerCase().includes('navya')) {
        managerId = 'TN-0011';
        managerName = 'Navya Rastogi';
      } else if (reqData.applying_to.toLowerCase().includes('vasundhra')) {
        managerId = 'SR-0047';
        managerName = 'Vasundhra Panwar';
      } else if (reqData.applying_to.toLowerCase().includes('sachin')) {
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
      const deducted = Number(diffDays) || 1;
      balance.pending = Number(((balance.pending || 0) + deducted).toFixed(2));
    }

    this.save();
    return { success: true, id: newId, days: diffDays };
  }

  getLeaveRequests(employee_id, status) {
    return this.data.leave_requests
      .filter(r => (!employee_id || r.employee_id === employee_id) && (!status || r.status === status))
      .filter(r => {
        if (employee_id) return true;
        const emp = this.data.employees.find(e => e.employee_id === r.employee_id);
        return !emp || emp.employment_status !== 'Separated';
      })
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
      const days = Number(req.days) || 1;
      const deducted = days;
      balance.pending = Math.max(0, Number(((balance.pending || 0) - deducted).toFixed(2)));
      balance.used = Number(((balance.used || 0) + deducted).toFixed(2));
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
      const days = Number(req.days) || 1;
      const deducted = days;
      balance.pending = Math.max(0, Number(((balance.pending || 0) - deducted).toFixed(2)));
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

        let isEarlyOut = false;
        if (att.sign_out) {
          const outMins = toMinutes(att.sign_out);
          const shiftEndMins = 19 * 60; // 7:00 PM
          if (outMins !== null && outMins < shiftEndMins) {
            isEarlyOut = true;
            earlyOutStr = formatDurationHM(shiftEndMins - outMins);
          }
        }
        const forgotSignOut = Boolean(att.sign_in && !att.sign_out && dateStr < todayStr);

        if (att.total_work_seconds > 0) {
          totalWorkSecondsSum += att.total_work_seconds;
          workedDaysWithSeconds++;
        }

        const legacyLateOutOnly = Boolean(att.requires_regularization && String(att.regularization_reason || '').trim() === 'Work extended beyond 7:00 PM');
        const hasException = isLateIn || isEarlyOut || forgotSignOut || (Boolean(att.requires_regularization) && !legacyLateOutOnly);
        if (isLateIn) lateInCount++;

        const isAlreadyHandled =
          reg?.status === 'Pending' ||
          reg?.status === 'Rejected' ||
          att?.regularization_status === 'Rejected';

        if (hasException && !isAlreadyHandled) {
          needsRegularization = true;
          exceptionCount++;
        }

        label = isLateIn && isEarlyOut
          ? `Late In & Early Out`
          : isLateIn
            ? `Late In (${lateInStr} after 10:00 AM)`
            : isEarlyOut
              ? `Early Out (${earlyOutStr} before 7:00 PM)`
              : forgotSignOut
                ? 'Forgot to Sign Out (Regularization Required)'
                : hasException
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
          const isAlreadyHandled =
            reg?.status === 'Pending' ||
            reg?.status === 'Rejected' ||
            att?.regularization_status === 'Rejected';
          if (!isAlreadyHandled) {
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
        forgotSignOut: Boolean(att?.sign_in && !att?.sign_out && dateStr < todayStr && !(att?.regularization_status === 'Approved' || reg?.status === 'Approved')),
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

    const timeStr = new Date(isoTimestamp).toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour12: false });
    const shiftStart = new Date(`${dateStr}T10:00:00+05:30`);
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
        current_sign_in_iso: isoTimestamp,
        sign_out: null,
        sign_out_iso: null,
        accumulated_work_seconds: 0,
        total_work_seconds: 0,
        status: isLate ? 'Present (Late)' : 'Present',
        requires_regularization: isLate,
        regularization_reason: isLate ? 'Late in after 10:00 AM' : null
      };
      this.data.attendance.push(rec);
    } else {
      const prevOut = rec.sign_out_iso
        ? new Date(rec.sign_out_iso)
        : (rec.sign_out ? new Date(`${dateStr}T${rec.sign_out}+05:30`) : actualSign);
      const gapSeconds = Math.max(0, Math.floor((actualSign - prevOut) / 1000));

      rec.current_sign_in_iso = isoTimestamp;
      rec.sign_out = null;
      rec.sign_out_iso = null;

      const reasons = String(rec.regularization_reason || '')
        .split(';')
        .map(s => s.trim())
        .filter(s => s && s !== 'Early sign-out before 7:00 PM');

      if (gapSeconds > 3600) {
        rec.gap_over_1hr = true;
        if (!reasons.includes('Logged out for more than 1 hour before 7:00 PM')) {
          reasons.push('Logged out for more than 1 hour before 7:00 PM');
        }
      }

      rec.regularization_reason = reasons.length > 0 ? reasons.join('; ') : null;
      rec.requires_regularization = reasons.length > 0;
    }

    this.save();
    return { success: true, record: rec };
  }

  signOut(employee_id, dateStr, isoTimestamp) {
    const rec = this.getTodayAttendance(employee_id, dateStr);
    if (!rec || !rec.sign_in) return { error: 'Not signed in today' };
    
    const timeStr = new Date(isoTimestamp).toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour12: false });
    rec.sign_out = timeStr;
    rec.sign_out_iso = isoTimestamp;

    const inTime = rec.current_sign_in_iso
      ? new Date(rec.current_sign_in_iso)
      : (rec.sign_in_iso ? new Date(rec.sign_in_iso) : new Date(`${dateStr}T${rec.sign_in}+05:30`));
    const outTime = new Date(isoTimestamp);
    const sessionSeconds = Math.max(0, Math.floor((outTime - inTime) / 1000));
    rec.accumulated_work_seconds = (Number(rec.accumulated_work_seconds) || 0) + sessionSeconds;
    rec.total_work_seconds = rec.accumulated_work_seconds;

    const shiftEnd = new Date(`${dateStr}T19:00:00+05:30`);
    if (outTime < shiftEnd) {
      rec.requires_regularization = true;
      const reasons = String(rec.regularization_reason || '')
        .split(';')
        .map(s => s.trim())
        .filter(Boolean);
      if (!reasons.includes('Early sign-out before 7:00 PM')) {
        reasons.push('Early sign-out before 7:00 PM');
      }
      rec.regularization_reason = reasons.join('; ');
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

    const orgMgr = this.getReportingManagerForEmployee(reqData.employee_id);
    let managerId = reqData.manager_id || orgMgr?.employee_id || 'SR-0032';
    let reviewerName = reqData.reviewer || orgMgr?.name || 'SACHIN BANSAL';

    const revIdMatch = String(reviewerName).match(/\(#([^)]+)\)/);
    if (revIdMatch) {
      const mEmp = this.data.employees.find(e => e.employee_id === revIdMatch[1]);
      if (mEmp) {
        managerId = mEmp.employee_id;
        reviewerName = mEmp.name.toUpperCase();
      }
    } else if (reviewerName.includes('TN-0011') || reviewerName.toUpperCase().includes('NAVYA')) {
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

    if (reg.applied_dates) {
      const dateMatch = reg.applied_dates.match(/\d{4}-\d{2}-\d{2}/);
      if (dateMatch) {
        const regDate = dateMatch[0];
        const att = this.getTodayAttendance(reg.employee_id, regDate);
        if (att) {
          att.requires_regularization = false;
          att.regularization_status = 'Rejected';
        }
      }
    }

    this.save();
    return { success: true, record: reg };
  }

  adminResolveException({ employeeId, dateStr, dates, action, remarks, adminId }) {
    if (!this.isAdmin(adminId)) return { error: 'Admin access required.' };
    const emp = this.data.employees.find(e => e.employee_id === employeeId);
    if (!emp) return { error: 'Employee not found.' };

    const fallbackDate = (dateStr || '').match(/\d{4}-\d{2}-\d{2}/)?.[0] || getLocalDateStr();
    const targetDates = Array.isArray(dates) && dates.length > 0 ? dates : [fallbackDate];
    const isApprove = action === 'approve';
    const newStatus = isApprove ? 'Approved' : 'Rejected';

    // Also resolve any existing Pending regularization for this employee covering any target date
    let resolvedReg = (this.data.regularizations || []).find(
      r => r.employee_id === employeeId && r.status === 'Pending' && r.applied_dates && targetDates.some(dt => r.applied_dates.includes(dt))
    );
    if (resolvedReg) {
      resolvedReg.status = newStatus;
      resolvedReg.reviewed_by = adminId;
      resolvedReg.reviewed_on = new Date().toISOString();
      if (!isApprove) resolvedReg.rejection_reason = remarks || 'Rejected by Admin';
    } else {
      const newId = (this.data.regularizations.length > 0 ? Math.max(...this.data.regularizations.map(r => r.id)) : 0) + 1;
      const adminEmp = this.data.employees.find(e => e.employee_id === adminId);
      resolvedReg = {
        id: newId,
        employee_id: employeeId,
        employee_name: emp.name,
        manager_id: adminId,
        reviewer: adminEmp ? adminEmp.name.toUpperCase() : adminId,
        total_days: targetDates.length,
        permission_type: 'Regularization',
        applied_dates: targetDates.length > 1
          ? `${targetDates[0]} to ${targetDates[targetDates.length - 1]} (${targetDates.length} days)`
          : targetDates[0],
        total_hours: `${String(targetDates.length * 9).padStart(2, '0')}:00 hrs`,
        remarks: remarks || (isApprove ? 'Approved by Admin' : 'Rejected by Admin'),
        rejection_reason: isApprove ? undefined : (remarks || 'Rejected by Admin'),
        status: newStatus,
        applied_on: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }),
        reviewed_by: adminId,
        reviewed_on: new Date().toISOString()
      };
      this.data.regularizations.unshift(resolvedReg);
    }

    for (const cleanDate of targetDates) {
      let att = this.getTodayAttendance(employeeId, cleanDate);
      if (att) {
        att.requires_regularization = false;
        att.regularization_status = newStatus;
        if (isApprove) att.status = 'Present (Regularized)';
      } else if (isApprove) {
        const newAttId = (this.data.attendance.length > 0 ? Math.max(...this.data.attendance.map(a => a.id)) : 0) + 1;
        this.data.attendance.push({
          id: newAttId,
          employee_id: employeeId,
          date: cleanDate,
          sign_in: '10:00:00',
          sign_out: '19:00:00',
          total_work_seconds: 32400,
          status: 'Present (Regularized)',
          requires_regularization: false,
          regularization_status: 'Approved',
          regularization_reason: resolvedReg.remarks
        });
      } else {
        const newAttId = (this.data.attendance.length > 0 ? Math.max(...this.data.attendance.map(a => a.id)) : 0) + 1;
        this.data.attendance.push({
          id: newAttId,
          employee_id: employeeId,
          date: cleanDate,
          sign_in: null,
          sign_out: null,
          total_work_seconds: 0,
          status: 'Absent',
          requires_regularization: false,
          regularization_status: 'Rejected',
          regularization_reason: remarks || 'Rejected by Admin'
        });
      }
    }

    this.save();
    return { success: true, record: resolvedReg };
  }

  getEmployeeExceptionAlerts(monthStr) {
    const targetMonth = monthStr || getLocalDateStr().slice(0, 7);
    const pendingRegs = (this.data.regularizations || []).filter(r => r.status === 'Pending');
    const alerts = [];

    for (const emp of this.data.employees) {
      if (emp.employment_status === 'Separated') continue;
      const empPendingRegs = pendingRegs.filter(r => r.employee_id === emp.employee_id);
      if (empPendingRegs.length > 0) continue;

      const summary = this.getAttendanceSummary(emp.employee_id, targetMonth);
      const empExceptions = (summary.days || []).filter(d => d.needsRegularization);
      if (empExceptions.length === 0) continue;

      const latestEx = empExceptions[empExceptions.length - 1];
      alerts.push({
        id: `exc-${emp.employee_id}`,
        isException: true,
        type: 'exception_detected',
        reg_id: null,
        employee_id: emp.employee_id,
        employee_name: emp.name,
        department: emp.department || 'Engineering & Product',
        designation: emp.designation || '',
        dates: empExceptions.map(d => d.date),
        date: `${latestEx.date} (${empExceptions.length} exception day(s) in ${targetMonth})`,
        applied_dates: `${latestEx.date} (${empExceptions.length} exception day(s) in ${targetMonth})`,
        total_hours: `${String(empExceptions.length * 9).padStart(2, '0')}:00 hrs`,
        remarks: latestEx.label || 'Late-In / Absent day requiring regularization',
        reviewer: emp.reporting_manager || 'Admin',
        status: 'Needs Regularization',
        applied_on: latestEx.date
      });
    }
    return alerts;
  }

  // Pending & Completed Approvals For Logged-In User/Manager (Synced 1:1 with Admin Portal Regularization Notifications)
  getPendingApprovalsForUser(userId) {
    const emp = this.data.employees.find(e => e.employee_id === userId);
    const empName = emp ? emp.name.toUpperCase() : '';
    const adminView = this.isAdmin(userId);

    const matchesScope = (item, nameField) =>
      adminView ||
      item.manager_id === userId ||
      (item[nameField] && item[nameField].toUpperCase().includes(empName));

    const enrichReviewer = (item) => {
      const revEmp = item.reviewed_by ? this.data.employees.find(e => e.employee_id === item.reviewed_by) : null;
      return {
        ...item,
        reviewed_by_name: revEmp ? `${revEmp.name} (#${revEmp.employee_id})` : item.reviewed_by || ''
      };
    };

    const pendingLeaves = this.data.leave_requests.filter(r => r.status === 'Pending' && matchesScope(r, 'manager_name'));
    const pendingRegs = this.data.regularizations.filter(r => r.status === 'Pending' && matchesScope(r, 'reviewer'));

    const doneLeaves = this.data.leave_requests
      .filter(r => (r.status === 'Approved' || r.status === 'Rejected') && matchesScope(r, 'manager_name'))
      .map(enrichReviewer)
      .sort((a, b) => new Date(b.reviewed_on || 0) - new Date(a.reviewed_on || 0));

    const doneRegs = this.data.regularizations
      .filter(r => (r.status === 'Approved' || r.status === 'Rejected') && matchesScope(r, 'reviewer'))
      .map(enrichReviewer)
      .sort((a, b) => new Date(b.reviewed_on || 0) - new Date(a.reviewed_on || 0));

    const myBgvTask = (emp && emp.send_bgv && emp.bgv_status === 'Pending')
      ? {
          id: `bgv-${emp.employee_id}`,
          employee_id: emp.employee_id,
          employee_name: emp.name,
          title: 'Complete Background Verification & Submit Documents',
          status: 'Pending',
          created_at: emp.date_of_joining || new Date().toISOString()
        }
      : null;

    const myBgvDone = (emp && emp.send_bgv && emp.bgv_status === 'Submitted')
      ? {
          id: `bgv-${emp.employee_id}`,
          employee_id: emp.employee_id,
          employee_name: emp.name,
          title: 'Background Verification & Documents',
          status: 'Submitted',
          reviewed_on: emp.bgv_submitted_at || new Date().toISOString()
        }
      : null;

    const myAttSummary = this.getAttendanceSummary(userId, getLocalDateStr().slice(0, 7));
    const forgotSignOutReminders = (myAttSummary.days || [])
      .filter(d => d.forgotSignOut && d.needsRegularization)
      .map(d => ({
        date: d.date,
        sign_in: d.record?.sign_in || '--',
        label: d.label || 'Forgot to Sign Out'
      }));

    return {
      leaves: pendingLeaves,
      regularizations: pendingRegs,
      forgotSignOutReminders,
      myBgvTask,
      totalCount: pendingLeaves.length + pendingRegs.length + (myBgvTask ? 1 : 0),
      done: {
        leaves: doneLeaves,
        regularizations: doneRegs,
        myBgvDone,
        totalCount: doneLeaves.length + doneRegs.length + (myBgvDone ? 1 : 0)
      }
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
      if (emp.employment_status === 'Separated') continue;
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
    const code = String(employeeId || '').toUpperCase();
    if (['TN-0011', 'SR-0047', 'SR-0030'].includes(code)) return true;
    const emp = (this.data.employees || []).find(e => String(e.employee_id || '').toUpperCase() === code);
    return Boolean(emp && emp.is_admin && emp.employment_status !== 'Separated');
  }

  updateUserAdminPermissions(employeeId, payload, adminId) {
    if (!this.isAdmin(adminId)) return { error: 'Admin access required.' };
    const code = String(employeeId || '').toUpperCase();
    const emp = this.data.employees.find(e => String(e.employee_id || '').toUpperCase() === code);
    if (!emp) return { error: 'Employee not found.' };

    const isSuper = ['TN-0011', 'SR-0047', 'SR-0030'].includes(code);
    if (isSuper) {
      emp.is_admin = true;
      emp.admin_permissions = null;
    } else {
      emp.is_admin = Boolean(payload.is_admin);
      emp.admin_permissions = emp.is_admin
        ? (Array.isArray(payload.admin_permissions) ? payload.admin_permissions : [])
        : [];
    }
    emp.permissions_updated_by = adminId;
    emp.permissions_updated_at = new Date().toISOString();
    this.save();
    return { success: true, employee: this.sanitizeEmployee(emp) };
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

  // =============== ADMIN: ADD EMPLOYEE, SEPARATION, ACTIVITY, SALARY TRACKER ===============

  getMappings() {
    if (!this.data.mappings) this.data.mappings = { vendors: {}, clients: {} };
    return this.data.mappings;
  }

  saveMapping(payload, adminId) {
    if (!this.isAdmin(adminId)) return { error: 'Admin access required.' };
    if (!this.data.mappings) this.data.mappings = { vendors: {}, clients: {} };
    const type = payload.vendorOrClientType === 'client' ? 'client' : 'vendor';
    const name = String(payload.vendorOrClientName || '').trim();
    if (!name) return { error: `${type === 'client' ? 'Client' : 'Vendor'} Company Name is required.` };

    const bucket = type === 'client' ? 'clients' : 'vendors';
    if (!this.data.mappings[bucket]) this.data.mappings[bucket] = {};
    this.data.mappings[bucket][name] = {
      ...payload,
      vendorOrClientType: type,
      vendorOrClientName: name,
      updated_by: adminId,
      updated_at: new Date().toISOString()
    };
    this.save();
    return { success: true, name, type, mappings: this.data.mappings };
  }

  updateEmployeeBillingMapping(employeeId, payload, adminId) {
    if (!this.isAdmin(adminId)) return { error: 'Admin access required.' };
    const emp = this.data.employees.find(e => e.employee_id === employeeId);
    if (!emp) return { error: 'Employee not found.' };

    if (payload.company !== undefined) {
      emp.company = payload.company || emp.company;
    }
    if (payload.email !== undefined && String(payload.email).includes('@')) {
      emp.email = String(payload.email).trim();
    }
    if (payload.send_bgv !== undefined) {
      emp.send_bgv = !!payload.send_bgv;
      if (emp.send_bgv && emp.bgv_status === 'Not Required') emp.bgv_status = 'Pending';
    }
    if (payload.worker_type !== undefined) {
      emp.worker_type = payload.worker_type || 'Employee';
    }
    if (payload.mapped_partner !== undefined) {
      emp.mapped_partner = (emp.worker_type === 'Vendor' || emp.worker_type === 'Client')
        ? String(payload.mapped_partner || '').trim()
        : '';
    }

    if (payload.billable_status !== undefined) {
      const billableStatus = payload.billable_status === 'Billable' ? 'Billable' : 'Non Billable';
      emp.billing_mapping = {
        billable_status: billableStatus,
        client_name: billableStatus === 'Billable' ? String(payload.client_name || '').trim() : '',
        client_rate: billableStatus === 'Billable' ? (Number(payload.client_rate) || 0) : 0,
        vendor_name: billableStatus === 'Billable' ? String(payload.vendor_name || emp.mapped_partner || '').trim() : '',
        vendor_rate: billableStatus === 'Billable' ? (Number(payload.vendor_rate) || 0) : 0,
        rate_frequency: billableStatus === 'Billable' ? String(payload.rate_frequency || 'Monthly') : '',
        updated_by: adminId,
        updated_at: new Date().toISOString()
      };

      if (billableStatus === 'Non Billable' && payload.payroll) {
        const pRes = this.updateEmployeePayrollData(employeeId, payload.payroll, adminId);
        if (pRes.error) return pRes;
        return { success: true, employee: this.sanitizeEmployee(emp) };
      }
    }

    this.save();
    return { success: true, employee: this.sanitizeEmployee(emp) };
  }

  getNextEmployeeCode(company = 'Steady Rabbit', workerType = 'Employee') {
    const prefix = company === 'Torno Solution' ? 'TN-' : 'SR-';
    let maxNum = 0;
    const regex = new RegExp(`^${prefix}(\\d+)`, 'i');
    for (const emp of this.data.employees || []) {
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
    let candidate = `${prefix}${String(maxNum + 1).padStart(4, '0')}${suffix}`;
    while (this.data.employees.some(e => e.employee_id.toUpperCase() === candidate)) {
      maxNum++;
      candidate = `${prefix}${String(maxNum + 1).padStart(4, '0')}${suffix}`;
    }
    return candidate;
  }

  adminAddEmployee(payload, adminId) {
    if (!this.isAdmin(adminId)) {
      return { error: 'Admin access required.' };
    }

    const company = (payload.company || 'Steady Rabbit').trim();
    const workerType = (payload.workerType || 'Employee').trim();
    const mappedPartner = (payload.mappedPartner || '').trim();
    const fullName = (payload.name || '').trim();
    const email = (payload.email || '').trim().toLowerCase();

    if (!fullName) {
      return { error: 'Full Name is required.' };
    }
    if (!email || !email.includes('@')) {
      return { error: 'Valid Email Address is required.' };
    }

    const empNo = (payload.employeeNo || '').trim().toUpperCase().replace(/^#/, '') || this.getNextEmployeeCode(company, workerType);

    const exists = this.data.employees.find(e => e.employee_id.toUpperCase() === empNo);
    if (exists) {
      return { error: `Employee with ID #${empNo} already exists.` };
    }

    const newNumericId = (this.data.employees.length > 0 ? Math.max(...this.data.employees.map(e => e.id)) : 0) + 1;
    const series = company === 'Torno Solution' ? 'TN-' : 'SR-';
    const sendBgv = !!payload.sendBgv;

    const newEmployee = {
      id: newNumericId,
      employee_id: empNo,
      name: fullName,
      email,
      password: null,
      is_password_set: 0,
      department: payload.department || 'Engineering & Product',
      designation: payload.designation || (workerType === 'Contractor' ? 'Contractor' : workerType === 'Vendor' ? 'Vendor' : 'Software Associate'),
      location: payload.location || 'Delhi',
      company,
      worker_type: workerType,
      mapped_partner: mappedPartner,
      attendance_scheme: payload.attendanceScheme || '10:00 AM to 07:00 PM (GEN1)',
      division: payload.division || '',
      cost_center: payload.costCenter || '',
      grade: payload.grade || '',
      dob: payload.dob || '',
      extension_no: String(2400 + newNumericId),
      date_of_joining: payload.dateOfJoining || getLocalDateStr(),
      employment_status: payload.status || 'Probation',
      mobile: payload.mobileNumber || '',
      gender: payload.gender || '',
      emergency_contact_name: payload.emergencyContactName || '',
      emergency_contact: payload.emergencyContactNumber || '',
      father_name: payload.fatherName || '',
      spouse_name: payload.spouseName || '',
      address: payload.registeredOfficeAddress || '',
      onboarding_pending: true,
      send_bgv: sendBgv,
      bgv_status: sendBgv ? 'Pending' : 'Not Required',
      bgv_submitted_at: null,
      bgv_data: null,
      onboarding_details: {
        basic: { series, workerType, mappedPartner },
        position: { company },
        vendorOrClientType: workerType === 'Vendor' ? 'vendor' : workerType === 'Client' ? 'client' : 'none',
        vendorClient: mappedPartner ? { vendorOrClientName: mappedPartner } : {}
      },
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
    return { success: true, employee: newEmployee };
  }

  getSeparations() {
    return this.data.separations || [];
  }

  saveSeparation(payload, adminId) {
    if (!this.isAdmin(adminId)) return { error: 'Admin access required.' };
    if (!this.data.separations) this.data.separations = [];

    const emp = this.data.employees.find(e => e.employee_id === payload.employeeId);
    if (!emp) return { error: 'Employee not found.' };

    emp.employment_status = 'Separated';
    const newId = (this.data.separations.length > 0 ? Math.max(...this.data.separations.map(s => s.id)) : 0) + 1;

    const assetsTaken = Boolean(payload.assetsTaken);
    const idBlocked = Boolean(payload.idBlocked);
    const checklistNotNow = Boolean(payload.checklistNotNow);
    const checklistSubmitted = Boolean(assetsTaken && idBlocked && !checklistNotNow);

    const record = {
      id: newId,
      employee_id: emp.employee_id,
      employee_name: emp.name,
      department: emp.department,
      designation: emp.designation,
      separation_mode: payload.separationMode || 'Resignation',
      reason: payload.reason || 'Other',
      resignation_date: payload.resignationDate || getLocalDateStr(),
      last_working_day: payload.lastWorkingDay || getLocalDateStr(),
      notice_period: payload.noticePeriod || '30',
      exit_interview_done: !!payload.exitInterviewDone,
      assets_taken: assetsTaken,
      id_blocked: idBlocked,
      checklist_not_now: checklistNotNow,
      checklist_submitted: checklistSubmitted,
      checklist_submitted_at: checklistSubmitted ? new Date().toISOString() : null,
      last_reminder_date: null,
      created_date: getLocalDateStr(),
      remarks: payload.remarks || '',
      processed_by: adminId,
      created_at: new Date().toISOString()
    };

    this.data.separations.unshift(record);
    this.save();
    return { success: true, record };
  }

  updateSeparationChecklist(separationId, { assetsTaken, idBlocked, checklistNotNow }, adminId) {
    if (!this.isAdmin(adminId)) return { error: 'Admin access required.' };
    const rec = (this.data.separations || []).find(s => s.id === Number(separationId));
    if (!rec) return { error: 'Separation record not found.' };

    rec.assets_taken = Boolean(assetsTaken);
    rec.id_blocked = Boolean(idBlocked);
    rec.checklist_not_now = Boolean(checklistNotNow);
    rec.checklist_submitted = Boolean(rec.assets_taken && rec.id_blocked && !rec.checklist_not_now);
    rec.checklist_submitted_at = rec.checklist_submitted ? new Date().toISOString() : null;
    this.save();
    return { success: true, record: rec };
  }

  getPendingSeparationChecklistReminders(todayStr = getLocalDateStr()) {
    return (this.data.separations || []).filter(s => {
      if (s.checklist_submitted) return false;
      const createdDate = s.created_date || (s.created_at ? s.created_at.slice(0, 10) : todayStr);
      if (createdDate >= todayStr) return false; // Starts sending from the next day
      if (s.last_reminder_date === todayStr) return false;
      return true;
    });
  }

  markSeparationReminderSent(separationId, todayStr = getLocalDateStr()) {
    const rec = (this.data.separations || []).find(s => s.id === Number(separationId));
    if (!rec) return;
    rec.last_reminder_date = todayStr;
    this.save();
  }

  reactivateEmployee(employeeId, adminId) {
    if (!this.isAdmin(adminId)) return { error: 'Admin access required.' };
    const emp = this.data.employees.find(e => e.employee_id === employeeId);
    if (!emp) return { error: 'Employee not found.' };
    emp.employment_status = 'Active';
    if (this.data.separations) {
      this.data.separations = this.data.separations.filter(s => s.employee_id !== employeeId);
    }
    this.save();
    return { success: true };
  }

  _parse12hTo24h(timeStr) {
    if (!timeStr || timeStr === '-') return null;
    const m = String(timeStr).trim().match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(AM|PM)?$/i);
    if (!m) return null;
    let hh = Number(m[1]);
    const mm = Number(m[2]);
    const ss = Number(m[3] || 0);
    const ampm = m[4] ? m[4].toUpperCase() : null;
    if (ampm === 'PM' && hh < 12) hh += 12;
    if (ampm === 'AM' && hh === 12) hh = 0;
    return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;
  }

  _findEmployeeForSrTrack(row) {
    const emailLower = String(row.email || '').trim().toLowerCase();
    const localPart = emailLower.split('@')[0] || '';
    const nameLower = String(row.employeeName || '').trim().toLowerCase();
    const firstWord = nameLower.split(/\s+/)[0] || '';
    return (
      this.data.employees.find(e => e.email && e.email.trim().toLowerCase() === emailLower) ||
      this.data.employees.find(e => e.name && e.name.trim().toLowerCase() === nameLower) ||
      (localPart
        ? this.data.employees.find(
            e =>
              (e.email && e.email.trim().toLowerCase().split('@')[0] === localPart) ||
              (e.name && e.name.trim().toLowerCase().split(/\s+/)[0] === localPart)
          )
        : null) ||
      (firstWord.length >= 3
        ? this.data.employees.find(e => e.name && e.name.trim().toLowerCase().split(/\s+/)[0] === firstWord)
        : null) ||
      null
    );
  }

  upsertSrTrackAttendance(rows, syncedDate = null) {
    if (!this.data.sr_track_attendance || typeof this.data.sr_track_attendance !== 'object') {
      this.data.sr_track_attendance = {};
    }
    const list = Array.isArray(rows) ? rows : [];
    let upserted = 0;
    let matched = 0;
    const nowIso = new Date().toISOString();

    for (const row of list) {
      const email = String(row.email || '').trim().toLowerCase();
      const date = String(row.date || syncedDate || '').trim();
      if (!email || !date) continue;

      const emp = this._findEmployeeForSrTrack(row);
      if (emp) matched++;

      const key = `${email}|${date}`;
      this.data.sr_track_attendance[key] = {
        email,
        date,
        formattedDate: row.formattedDate || date,
        dayOfWeek: row.dayOfWeek || '',
        isWeekend: Boolean(row.isWeekend),
        userId: row.userId || null,
        employeeName: row.employeeName || emp?.name || email,
        teamName: row.teamName || '',
        status: row.status || 'Absent',
        clockIn: row.clockIn || '-',
        clockOut: row.clockOut || '-',
        hoursAtWorkSec: Number(row.hoursAtWorkSec) || 0,
        hoursAtWork: row.hoursAtWork || '0h 0m',
        activeTimeSec: Number(row.activeTimeSec) || 0,
        activeTime: row.activeTime || '0h 0m',
        productiveTimeSec: Number(row.productiveTimeSec) || 0,
        productiveTime: row.productiveTime || '0h 0m',
        neutralTimeSec: Number(row.neutralTimeSec) || 0,
        unproductiveTimeSec: Number(row.unproductiveTimeSec) || 0,
        idleTimeSec: Number(row.idleTimeSec) || 0,
        efficiencyPct: Number(row.efficiencyPct) || 0,
        employee_id: emp?.employee_id || null,
        synced_at: nowIso
      };
      upserted++;
    }

    this.data.sr_track_last_sync = {
      synced_at: nowIso,
      date: syncedDate || (list[0]?.date ?? null),
      count: upserted,
      matched
    };
    this.save();
    return { upserted, matched, last_sync: this.data.sr_track_last_sync };
  }

  getSrTrackRecordForEmployee(emp, dateStr) {
    const map = this.data.sr_track_attendance || {};
    const emailLower = String(emp.email || '').trim().toLowerCase();
    if (emailLower && map[`${emailLower}|${dateStr}`]) {
      return map[`${emailLower}|${dateStr}`];
    }
    const nameLower = String(emp.name || '').trim().toLowerCase();
    return (
      Object.values(map).find(
        r => r.date === dateStr && (r.employee_id === emp.employee_id || (nameLower && String(r.employeeName || '').trim().toLowerCase() === nameLower))
      ) || null
    );
  }

  getAdminEmployeeActivity(dateStr, monthStr) {
    const targetDate = dateStr || getLocalDateStr();
    const targetMonth = monthStr || targetDate.slice(0, 7);
    const dayObj = new Date(`${targetDate}T00:00:00`);
    const isWeekend = dayObj.getDay() === 0 || dayObj.getDay() === 6;
    const holiday = (this.data.holidays || []).find(
      h => h.date === targetDate && (h.type === 'General Holiday' || h.type === 'Festival')
    );

    const pendingRegs = (this.data.regularizations || []).filter(r => r.status === 'Pending');
    const regularizationAlerts = [];

    for (const r of pendingRegs) {
      const emp = this.data.employees.find(e => e.employee_id === r.employee_id) || {};
      regularizationAlerts.push({
        type: 'pending_request',
        reg_id: r.id,
        employee_id: r.employee_id,
        employee_name: emp.name || r.employee_name || r.employee_id,
        department: emp.department || 'Engineering & Product',
        designation: emp.designation || '',
        date: r.applied_dates,
        remarks: r.remarks || r.reason || 'Regularization requested',
        reviewer: r.reviewer || 'Admin',
        status: 'Pending Approval',
        applied_on: r.applied_on
      });
    }

    const activity = this.data.employees
      .filter(emp => emp.employment_status !== 'Separated')
      .map(emp => {
      const att = (this.data.attendance || []).find(
        a => a.employee_id === emp.employee_id && a.date === targetDate
      );
      const srTrack = this.getSrTrackRecordForEmployee(emp, targetDate);
      const leave = (this.data.leave_requests || []).find(
        l => l.employee_id === emp.employee_id && l.status !== 'Rejected' && l.from_date <= targetDate && targetDate <= l.to_date
      );
      const reg = (this.data.regularizations || []).find(
        r => r.employee_id === emp.employee_id && r.applied_dates && r.applied_dates.includes(targetDate)
      );

      const srSignIn24 = srTrack?.status === 'Present' ? this._parse12hTo24h(srTrack.clockIn) : null;
      const srSignOut24 = srTrack?.status === 'Present' ? this._parse12hTo24h(srTrack.clockOut) : null;
      const effectiveSignIn = att?.sign_in || srSignIn24 || null;
      const effectiveSignOut = att?.sign_out || srSignOut24 || null;
      const effectiveWorkSec = att?.total_work_seconds || srTrack?.hoursAtWorkSec || 0;

      let activityStatus = 'Not Signed In / Absent';
      let isLateIn = false;

      if (emp.employment_status === 'Separated') {
        activityStatus = 'Separated';
      } else if (isWeekend || srTrack?.status === 'Weekend') {
        activityStatus = 'Off Day';
      } else if (holiday) {
        activityStatus = `Holiday (${holiday.name})`;
      } else if (leave) {
        activityStatus = `On Leave (${leave.status})`;
      } else if (effectiveSignIn) {
        const parts = effectiveSignIn.split(':').map(Number);
        const mins = (parts[0] || 0) * 60 + (parts[1] || 0);
        isLateIn = mins > 10 * 60;
        const srcSuffix = !att?.sign_in && srSignIn24 ? ' (SR TRACK)' : '';
        if (att?.regularization_status === 'Approved' || reg?.status === 'Approved') {
          activityStatus = 'Present (Regularized)';
        } else if (isLateIn) {
          activityStatus = `Late In${srcSuffix}`;
        } else {
          activityStatus = effectiveSignOut ? `Present${srcSuffix || ' (Completed)'}` : `Signed In${srcSuffix || ' (Active)'}`;
        }
      } else if (reg?.status === 'Approved') {
        activityStatus = 'Present (Regularized)';
      }

      // Full-month attendance summary & daily matrix for targetMonth
      const monthSummary = this.getAttendanceSummary(emp.employee_id, targetMonth);
      const empPendingRegs = pendingRegs.filter(r => r.employee_id === emp.employee_id);
      const empExceptions = (monthSummary.days || []).filter(d => d.needsRegularization);
      const totalMonthSeconds = (monthSummary.days || []).reduce(
        (sum, d) => sum + (d.record?.total_work_seconds || 0),
        0
      );

      const parseTimeMins = (hhmmss) => {
        if (!hhmmss) return null;
        const p = hhmmss.split(':').map(Number);
        return (p[0] || 0) * 60 + (p[1] || 0);
      };

      const monthSrRows = Object.values(this.data.sr_track_attendance || {}).filter(
        r =>
          r.date &&
          r.date.startsWith(targetMonth) &&
          (r.employee_id === emp.employee_id ||
            (emp.email && r.email === emp.email.trim().toLowerCase()) ||
            (emp.name && String(r.employeeName || '').trim().toLowerCase() === emp.name.trim().toLowerCase()))
      );
      const srMonthWorkSec = monthSrRows.reduce((s, r) => s + (Number(r.hoursAtWorkSec) || 0), 0);
      const srPresentMonthRows = monthSrRows.filter(r => r.status === 'Present');
      const srMonthAvgEff = srPresentMonthRows.length > 0
        ? Number((srPresentMonthRows.reduce((s, r) => s + (Number(r.efficiencyPct) || 0), 0) / srPresentMonthRows.length).toFixed(1))
        : null;

      const monthlyDays = (monthSummary.days || []).map(d => {
        const daySrTrack = this.getSrTrackRecordForEmployee(emp, d.date);
        const hasDesktime = Boolean(daySrTrack && daySrTrack.status === 'Present');
        const hasGreythr = Boolean(!hasDesktime && (d.statusType === 'P' || d.record?.sign_in || d.regStatus === 'Approved'));

        let finalStatusType = d.statusType;
        if (d.statusType === 'A' || d.statusType === 'P') {
          finalStatusType = hasDesktime || hasGreythr ? 'P' : 'A';
        }

        const attendanceSource = finalStatusType === 'P'
          ? (hasDesktime ? 'DeskTime' : 'greytHR')
          : 'None';

        let dayLateIn = false;
        if (finalStatusType === 'P') {
          if (hasDesktime) {
            const dt24 = this._parse12hTo24h(daySrTrack.clockIn);
            if (dt24) {
              const p = dt24.split(':').map(Number);
              dayLateIn = ((p[0] || 0) * 60 + (p[1] || 0)) > 10 * 60;
            }
          } else {
            dayLateIn = Boolean(d.isLateIn);
          }
        }

        const workSec = hasDesktime
          ? (Number(daySrTrack.hoursAtWorkSec) || d.record?.total_work_seconds || 0)
          : (d.record?.total_work_seconds || 0);

        return {
          date: d.date,
          dateNum: d.dateNum,
          dayOfWeek: d.dayOfWeek,
          statusType: finalStatusType,
          attendanceSource,
          label: finalStatusType === 'P'
            ? (hasDesktime ? 'Present (DeskTime)' : (d.label === 'Absent' ? 'Present (greytHR)' : d.label))
            : d.label,
          sign_in: hasDesktime && daySrTrack.clockIn !== '-' ? daySrTrack.clockIn : (d.record?.sign_in || null),
          sign_out: hasDesktime && daySrTrack.clockOut !== '-' ? daySrTrack.clockOut : (d.record?.sign_out || null),
          work_seconds: workSec,
          sr_track: daySrTrack,
          isLateIn: dayLateIn,
          needsRegularization: finalStatusType === 'A' ? d.needsRegularization : false,
          regStatus: d.regStatus
        };
      });

      const desktimePresentCount = monthlyDays.filter(d => d.statusType === 'P' && d.attendanceSource === 'DeskTime').length;
      const greythrPresentCount = monthlyDays.filter(d => d.statusType === 'P' && d.attendanceSource === 'greytHR').length;
      const unifiedPresentCount = desktimePresentCount + greythrPresentCount;
      const unifiedLateInCount = monthlyDays.filter(d => d.isLateIn).length;
      const unifiedAbsentCount = monthlyDays.filter(d => d.statusType === 'A').length;
      const unifiedTotalMonthSec = monthlyDays.reduce((s, d) => s + (d.work_seconds || 0), 0);

      return {
        employee_id: emp.employee_id,
        name: emp.name,
        photo: emp.photo || null,
        company: emp.company || 'Steady Rabbit',
        location: emp.location || 'Delhi',
        department: emp.department,
        designation: emp.designation,
        attendance_scheme: emp.attendance_scheme || '10:00 AM to 07:00 PM (GEN1)',
        employment_status: emp.employment_status || 'Active',
        sign_in: srTrack?.clockIn && srTrack.clockIn !== '-' ? srTrack.clockIn : (att?.sign_in || null),
        sign_out: srTrack?.clockOut && srTrack.clockOut !== '-' ? srTrack.clockOut : (att?.sign_out || null),
        sign_in_mins: parseTimeMins(effectiveSignIn),
        sign_out_mins: parseTimeMins(effectiveSignOut),
        total_work_seconds: effectiveWorkSec,
        sr_track: srTrack,
        sr_month_stats: {
          daysSynced: monthSrRows.length,
          presentDays: srPresentMonthRows.length,
          totalWorkSec: srMonthWorkSec,
          avgEfficiencyPct: srMonthAvgEff
        },
        is_late_in: isLateIn,
        regularization_status: reg?.status || att?.regularization_status || null,
        activity_status: activityStatus,
        pending_reg_count: empPendingRegs.length,
        exception_days_count: empExceptions.length,
        requires_regularization_alert: empPendingRegs.length > 0,
        monthly_stats: {
          ...monthSummary.stats,
          presentCount: unifiedPresentCount,
          desktimePresentCount,
          greythrPresentCount,
          lateInCount: unifiedLateInCount,
          absentCount: unifiedAbsentCount,
          totalMonthSeconds: unifiedTotalMonthSec,
          regularizedCount: monthlyDays.filter(d => d.regStatus === 'Approved').length,
          leaveCount: monthlyDays.filter(d => d.statusType === 'L').length,
          holidayCount: monthlyDays.filter(d => d.statusType === 'H').length,
          offCount: monthlyDays.filter(d => d.statusType === 'O').length
        },
        monthly_days: monthlyDays
      };
    });

    const dateSrRecords = Object.values(this.data.sr_track_attendance || {}).filter(r => r.date === targetDate);
    const unmatchedRows = dateSrRecords.filter(r => !r.employee_id);

    return {
      date: targetDate,
      month: targetMonth,
      activity,
      regularizationAlerts,
      srTrackMeta: {
        lastSynced: this.data.sr_track_last_sync,
        dateRecordsCount: dateSrRecords.length,
        matchedCount: dateSrRecords.length - unmatchedRows.length,
        unmatchedRows
      }
    };
  }

  startSalaryViewLog({ targetEmployeeId, viewerId, viewerName, action, docTitle }) {
    if (!this.data.salary_view_logs) this.data.salary_view_logs = [];
    const targetEmp = this.data.employees.find(e => e.employee_id === targetEmployeeId);
    const targetName =
      targetEmployeeId === 'ALL_EMPLOYEES'
        ? 'All Employees (Payroll Register)'
        : (targetEmp?.name || targetEmployeeId);
    const newId = (this.data.salary_view_logs.length > 0 ? Math.max(...this.data.salary_view_logs.map(l => l.id)) : 0) + 1;

    const log = {
      id: newId,
      target_employee_id: targetEmployeeId,
      target_employee_name: targetName,
      viewer_id: viewerId,
      viewer_name: viewerName,
      action: action || 'Viewed Salary Data',
      doc_title: docTitle || 'Salary Tab',
      duration_seconds: 1,
      viewed_at: new Date().toISOString()
    };

    this.data.salary_view_logs.unshift(log);
    this.save();
    return log;
  }

  updateSalaryViewLog(logId, durationSeconds) {
    if (!this.data.salary_view_logs) return null;
    const log = this.data.salary_view_logs.find(l => l.id === Number(logId));
    if (!log) return null;
    log.duration_seconds = Math.max(1, Number(durationSeconds) || 1);
    log.last_updated = new Date().toISOString();
    this.save();
    return log;
  }

  getSalaryViewLogs(employeeId, isAdminUser) {
    const logs = this.data.salary_view_logs || [];
    return {
      myLogs: logs.filter(l => l.target_employee_id === employeeId || l.target_employee_id === 'ALL_EMPLOYEES'),
      allLogs: isAdminUser ? logs : []
    };
  }

  // =============== ADMIN OVERVIEW (EMPLOYEE & LEAVE ANALYTICS) ===============

  getAdminOverview(yearNum, monthNum) {
    const now = new Date();
    const year = Number(yearNum) || now.getFullYear();
    const month = Number(monthNum) || (now.getMonth() + 1);
    const ymPrefix = `${year}-${String(month).padStart(2, '0')}`;

    const activeEmps = this.data.employees.filter(e => e.employment_status !== 'Separated');
    const activatedAccounts = activeEmps.filter(e => e.is_password_set === 1).length;

    // Monthly headcount curve (Jan..Dec)
    const monthShort = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const headcountMonthly = monthShort.map((label, idx) => {
      const mNum = idx + 1;
      const count = activeEmps.filter(e => {
        const parts = this.parseDateParts(e.date_of_joining);
        if (!parts || !parts.year) return true;
        if (parts.year < year) return true;
        if (parts.year === year && (parts.month || 1) <= mNum) return true;
        return false;
      }).length;
      return { month: label, count };
    });

    // Engage birthdays & anniversaries for next 7 days
    const engage = this.getEngageNotifications();
    const allWeekEvents = [...(engage.today || []), ...(engage.upcoming || [])].filter(
      ev => ev.daysOffset >= 0 && ev.daysOffset <= 7
    );

    const upcomingBirthdaysWeek = allWeekEvents.filter(ev => ev.type === 'birthday');
    const upcomingAnniversariesWeek = allWeekEvents.filter(ev => ev.type === 'anniversary');

    // New joiners (last 45 days or joined in current month/year)
    const newJoiners = activeEmps.filter(e => {
      const parts = this.parseDateParts(e.date_of_joining);
      if (!parts || !parts.year || !parts.month || !parts.day) return false;
      const dojDate = new Date(parts.year, parts.month - 1, parts.day);
      const diffDays = (now - dojDate) / (1000 * 60 * 60 * 24);
      return diffDays >= -7 && diffDays <= 45;
    });

    const confirmationsDue = activeEmps.filter(e => e.employment_status === 'Probation');

    // Leave analytics
    const allLeaves = (this.data.leave_requests || []).filter(l => l.status !== 'Rejected');
    const monthLeaves = allLeaves.filter(l =>
      (l.from_date && l.from_date.startsWith(ymPrefix)) ||
      (l.to_date && l.to_date.startsWith(ymPrefix))
    );

    const leaveTypesMap = {};
    for (const lt of this.data.leave_types) {
      leaveTypesMap[lt.code] = { code: lt.code, name: lt.name, days: 0 };
    }
    let totalMonthLeaveDays = 0;
    for (const l of monthLeaves) {
      const code = l.leave_type_code || 'CL';
      const d = Number(l.days) || 1;
      if (!leaveTypesMap[code]) leaveTypesMap[code] = { code, name: l.leave_type_name || code, days: 0 };
      leaveTypesMap[code].days += d;
      totalMonthLeaveDays += d;
    }

    const yearlyLeavesByMonth = monthShort.map((label, idx) => {
      const prefix = `${year}-${String(idx + 1).padStart(2, '0')}`;
      const days = allLeaves
        .filter(l => l.from_date && l.from_date.startsWith(prefix))
        .reduce((acc, l) => acc + (Number(l.days) || 1), 0);
      return { month: label, days };
    });

    const rhLeaves = allLeaves.filter(l => l.leave_type_code === 'RH');

    const employeeLeaveStatuses = activeEmps.map(emp => {
      const empLeaves = allLeaves.filter(l => l.employee_id === emp.employee_id);
      const takenDays = empLeaves.reduce((s, l) => s + (Number(l.days) || 1), 0);
      const quota = 10;
      const deducted = takenDays;
      const remainingDays = Math.max(0, quota - deducted);
      return {
        employee_id: emp.employee_id,
        name: emp.name,
        department: emp.department || 'Engineering & Product',
        designation: emp.designation || '',
        quota,
        takenDays,
        deducted,
        remainingDays,
        leaveBalanceLabel: `${remainingDays}/${quota}`,
        formulaLabel: takenDays > 0 ? `10 - ${deducted} = (${remainingDays}/${quota})` : `${quota}/${quota}`
      };
    });

    return {
      employeeOverview: {
        totalHeadcount: activeEmps.length,
        separatedCount: (this.data.separations || []).length,
        activatedAccounts,
        salaryDocsCount: (this.data.salary_docs || []).length,
        documentsCount: (this.data.documents || []).length,
        headcountMonthly,
        newJoiners,
        confirmationsDue,
        resignedEmployees: this.data.separations || [],
        upcomingBirthdaysWeek,
        upcomingAnniversariesWeek
      },
      leaveOverview: {
        year,
        month,
        totalMonthLeaveDays,
        leaveTypesBreakdown: Object.values(leaveTypesMap),
        yearlyLeavesByMonth,
        rhLeaves,
        employeeLeaveStatuses,
        teamOnLeave: monthLeaves.map(l => {
          const emp = this.data.employees.find(e => e.employee_id === l.employee_id);
          return {
            ...l,
            employee_name: emp?.name || l.employee_name || l.employee_id,
            department: emp?.department || 'Engineering & Product'
          };
        })
      }
    };
  }

  // =============== HR EMAIL NOTIFICATIONS LOG ===============

  logHrEmail({ to, eventType, employeeId, employeeName, subject, body, triggeredBy, smtpSent, smtpError }) {
    if (!this.data.email_logs) this.data.email_logs = [];
    const newId = (this.data.email_logs.length > 0 ? Math.max(...this.data.email_logs.map(m => m.id)) : 0) + 1;
    const item = {
      id: newId,
      to: to || 'hr@steadyrabbit.in',
      event_type: eventType,
      employee_id: employeeId,
      employee_name: employeeName,
      subject,
      body,
      triggered_by: triggeredBy || 'System',
      smtp_sent: !!smtpSent,
      status: smtpSent ? 'Sent via SMTP' : 'Logged / Dispatched to HR Queue',
      note: smtpError || null,
      sent_at: new Date().toISOString()
    };
    this.data.email_logs.unshift(item);
    this.save();
    return item;
  }

  getHrEmailLogs() {
    return this.data.email_logs || [];
  }

  // =============== PAYROLL DATA, PROCESSING & SALARY STATEMENTS ===============

  _getPayrollProfile(emp) {
    if (!this.data.payroll_profiles) this.data.payroll_profiles = {};
    const existing = this.data.payroll_profiles[emp.employee_id];
    if (existing) return existing;

    // Default salary is 0 until updated from Admin Portal
    return {
      monthly_ctc: 0,
      basic: 0,
      hra: 0,
      conveyance_allowance: 0,
      lta: 0,
      medical_allowance: 0,
      special_allowance: 0,
      pf_deduction: 0,
      tds_pt: 0,
      bank_name: emp.onboarding_details?.payment?.bankName || 'HDFC Bank',
      account_holder_name: emp.onboarding_details?.payment?.accountHolderName || emp.name || '',
      account_number: emp.onboarding_details?.payment?.accountNumber || '',
      ifsc_code: emp.onboarding_details?.payment?.ifscCode || '',
      last_revised_date: emp.date_of_joining || '2025-04-01'
    };
  }

  getPayrollData() {
    return this.data.employees
      .filter(emp => emp.employment_status !== 'Separated')
      .map(emp => {
      const profile = this._getPayrollProfile(emp);
      const gross =
        Number(profile.basic || 0) +
        Number(profile.hra || 0) +
        Number(profile.conveyance_allowance || 0) +
        Number(profile.lta || 0) +
        Number(profile.medical_allowance || 0) +
        Number(profile.special_allowance || 0);
      const deductions = Number(profile.pf_deduction || 0) + Number(profile.tds_pt || 0);
      const monthlyCtc = Number(profile.monthly_ctc) || gross;
      return {
        employee_id: emp.employee_id,
        name: emp.name,
        company: emp.company || 'Steady Rabbit',
        location: emp.location || 'Delhi',
        department: emp.department || 'Engineering & Product',
        designation: emp.designation || 'Associate',
        employment_status: emp.employment_status || 'Active',
        worker_type: emp.worker_type || 'Employee',
        mapped_partner: emp.mapped_partner || '',
        ...profile,
        gross_pay: gross,
        total_deduction: deductions,
        net_pay: Math.max(0, monthlyCtc - deductions)
      };
    });
  }

  updateEmployeePayrollData(employeeId, payload, adminId) {
    if (!this.isAdmin(adminId)) return { error: 'Admin access required.' };
    const emp = this.data.employees.find(e => e.employee_id === employeeId);
    if (!emp) return { error: 'Employee not found.' };
    if (!this.data.payroll_profiles) this.data.payroll_profiles = {};

    const prev = this._getPayrollProfile(emp);
    if (payload.monthly_cost !== undefined) {
      const monthlyCost = Number(payload.monthly_cost) || 0;
      const gstPct = Number(payload.gst_pct) || 0;
      const totalWithGst = Math.round(monthlyCost + (monthlyCost * gstPct) / 100);
      const updated = {
        ...prev,
        monthly_cost: monthlyCost,
        gst_pct: gstPct,
        calculation_criteria: String(payload.calculation_criteria || 'Monthly').trim(),
        monthly_ctc: totalWithGst,
        basic: monthlyCost,
        hra: 0,
        conveyance_allowance: 0,
        lta: 0,
        medical_allowance: 0,
        special_allowance: 0,
        pf_deduction: 0,
        tds_pt: 0,
        last_revised_date: getLocalDateStr(),
        updated_by: adminId,
        updated_at: new Date().toISOString()
      };
      this.data.payroll_profiles[employeeId] = updated;
      this.save();
      return { success: true, profile: updated };
    }

    const basic = Number(payload.basic ?? prev.basic) || 0;
    const hra = Number(payload.hra ?? prev.hra) || 0;
    const conveyance = Number(payload.conveyance_allowance ?? prev.conveyance_allowance) || 0;
    const lta = Number(payload.lta ?? prev.lta) || 0;
    const medical = Number(payload.medical_allowance ?? prev.medical_allowance) || 0;
    const special = Number(payload.special_allowance ?? prev.special_allowance) || 0;
    const pf = Number(payload.pf_deduction ?? prev.pf_deduction) || 0;
    const tds = Number(payload.tds_pt ?? prev.tds_pt) || 0;
    const monthlyCtc = Number(payload.monthly_ctc) || (basic + hra + conveyance + lta + medical + special);

    const updated = {
      monthly_ctc: monthlyCtc,
      basic,
      hra,
      conveyance_allowance: conveyance,
      lta,
      medical_allowance: medical,
      special_allowance: special,
      pf_deduction: pf,
      tds_pt: tds,
      ...(payload.yearly_ctc !== undefined ? {
        yearly_ctc: Number(payload.yearly_ctc) || 0,
        yearly_basic: Number(payload.yearly_basic) || 0,
        yearly_hra: Number(payload.yearly_hra) || 0,
        yearly_conveyance: Number(payload.yearly_conveyance) || 0,
        yearly_lta: Number(payload.yearly_lta) || 0,
        yearly_medical: Number(payload.yearly_medical) || 0,
        yearly_special: Number(payload.yearly_special) || 0,
        yearly_pf: Number(payload.yearly_pf) || 0,
        yearly_tds: Number(payload.yearly_tds) || 0
      } : {}),
      bank_name: payload.bank_name ?? prev.bank_name,
      account_holder_name: payload.account_holder_name ?? prev.account_holder_name,
      account_number: payload.account_number ?? prev.account_number,
      ifsc_code: payload.ifsc_code ?? prev.ifsc_code,
      last_revised_date: getLocalDateStr(),
      updated_by: adminId,
      updated_at: new Date().toISOString()
    };

    this.data.payroll_profiles[employeeId] = updated;
    this.save();
    return { success: true, employee_id: employeeId, profile: updated };
  }

  _evaluateNetPayFormula(expression, vars) {
    const rawExpr = String(expression || '').trim();
    if (!rawExpr) return null;
    const tokenMap = {
      gross_pay: Number(vars.gross) || 0,
      gross: Number(vars.gross) || 0,
      basic: Number(vars.basic) || 0,
      hra: Number(vars.hra) || 0,
      special_allowance: Number(vars.special) || 0,
      special: Number(vars.special) || 0,
      pf_deduction: Number(vars.pf) || 0,
      pf: Number(vars.pf) || 0,
      tds_pt: Number(vars.tds) || 0,
      tds: Number(vars.tds) || 0,
      total_deduction: Number(vars.totalDeduction) || 0,
      deductions: Number(vars.totalDeduction) || 0,
      monthly_ctc: Number(vars.monthlyCtc) || 0,
      ctc: Number(vars.monthlyCtc) || 0,
      paid_days: Number(vars.paidDays) || 0,
      total_days: Number(vars.daysInMonth) || 0,
      lop_days: Number(vars.lopDays) || 0,
      lop: Number(vars.lopDays) || 0
    };
    const replaced = rawExpr.replace(/[a-zA-Z_][a-zA-Z0-9_]*/g, (ident) => {
      const key = ident.toLowerCase();
      if (Object.prototype.hasOwnProperty.call(tokenMap, key)) {
        return String(tokenMap[key]);
      }
      return `__INVALID_${ident}__`;
    });
    if (!/^[0-9+\-*/().\s]+$/.test(replaced)) {
      return null;
    }
    try {
      const val = Function(`"use strict"; return (${replaced});`)();
      if (typeof val !== 'number' || !Number.isFinite(val)) return null;
      return Math.max(0, Math.round(val));
    } catch {
      return null;
    }
  }

  _getFormulaForEmployee(employeeId) {
    const formulas = Array.isArray(this.data.payroll_formulas) ? this.data.payroll_formulas : [];
    for (let i = formulas.length - 1; i >= 0; i--) {
      const f = formulas[i];
      if (Array.isArray(f.employee_ids) && f.employee_ids.includes(employeeId)) {
        return f;
      }
    }
    for (let i = formulas.length - 1; i >= 0; i--) {
      const f = formulas[i];
      if (Array.isArray(f.employee_ids) && f.employee_ids.includes('ALL')) {
        return f;
      }
    }
    return null;
  }

  getPayrollFormulas() {
    return Array.isArray(this.data.payroll_formulas) ? this.data.payroll_formulas : [];
  }

  savePayrollFormula(payload, adminId) {
    if (!this.isAdmin(adminId)) return { error: 'Admin access required.' };
    const expression = String(payload.expression || '').trim();
    const employeeIds = Array.isArray(payload.employee_ids)
      ? payload.employee_ids.map(id => String(id).trim()).filter(Boolean)
      : [];
    if (!expression) return { error: 'Formula expression is required.' };
    if (employeeIds.length === 0) return { error: 'Select at least one employee for this formula.' };

    const testVal = this._evaluateNetPayFormula(expression, {
      gross: 50000, basic: 25000, hra: 12500, special: 12500,
      pf: 1800, tds: 200, totalDeduction: 2000, monthlyCtc: 50000,
      paidDays: 30, daysInMonth: 30, lopDays: 0
    });
    if (testVal === null) {
      return {
        error: 'Invalid formula. Use numbers, +, -, *, /, () and variables: gross, basic, hra, special, pf, tds, deductions, ctc, paid_days, total_days, lop.'
      };
    }

    if (!Array.isArray(this.data.payroll_formulas)) this.data.payroll_formulas = [];
    const ruleId = payload.id || `formula-${Date.now()}`;
    const name = String(payload.name || '').trim() || `Formula ${this.data.payroll_formulas.length + 1}`;
    const existingIdx = this.data.payroll_formulas.findIndex(f => f.id === ruleId);
    const rule = {
      id: ruleId,
      name,
      expression,
      employee_ids: employeeIds,
      created_by: adminId,
      updated_at: new Date().toISOString()
    };

    if (existingIdx >= 0) {
      this.data.payroll_formulas[existingIdx] = rule;
    } else {
      this.data.payroll_formulas.push(rule);
    }

    if (payload.month && this.data.payroll_runs?.[payload.month]) {
      this.processPayrollForMonth(payload.month, adminId);
    } else {
      this.save();
    }

    return { success: true, formula: rule, formulas: this.data.payroll_formulas };
  }

  deletePayrollFormula(formulaId, adminId, month = null) {
    if (!this.isAdmin(adminId)) return { error: 'Admin access required.' };
    if (!Array.isArray(this.data.payroll_formulas)) this.data.payroll_formulas = [];
    this.data.payroll_formulas = this.data.payroll_formulas.filter(f => f.id !== formulaId);
    if (month && this.data.payroll_runs?.[month]) {
      this.processPayrollForMonth(month, adminId);
    } else {
      this.save();
    }
    return { success: true, formulas: this.data.payroll_formulas };
  }

  _getMonthWorkingDaysCount(monthStr) {
    const [yr, mo] = monthStr.split('-').map(Number);
    const daysInMonth = new Date(yr, mo, 0).getDate() || 30;
    const holidayDates = new Set(
      (this.data.holidays || [])
        .filter(h => h.date && h.date.startsWith(monthStr) && (h.type === 'General Holiday' || h.type === 'Festival'))
        .map(h => h.date)
    );
    let workingDays = 0;
    for (let d = 1; d <= daysInMonth; d++) {
      const ds = `${monthStr}-${String(d).padStart(2, '0')}`;
      const dow = new Date(`${ds}T00:00:00`).getDay();
      if (dow !== 0 && dow !== 6 && !holidayDates.has(ds)) {
        workingDays++;
      }
    }
    return workingDays || 22;
  }

  _getEmployeeMonthDesktime(emp, monthStr, totalExpectedHrs) {
    const rows = Object.values(this.data.sr_track_attendance || {}).filter(
      r =>
        r.date &&
        r.date.startsWith(monthStr) &&
        (r.employee_id === emp.employee_id ||
          (emp.email && r.email === emp.email.trim().toLowerCase()) ||
          (emp.name && String(r.employeeName || '').trim().toLowerCase() === emp.name.trim().toLowerCase()))
    );
    const presentSec = rows.reduce((s, r) => s + (Number(r.hoursAtWorkSec) || 0), 0);
    const presentHrs = Number((presentSec / 3600).toFixed(2));
    return {
      desktime_present_sec: presentSec,
      desktime_present_hrs: presentHrs,
      desktime_total_hrs: totalExpectedHrs,
      desktime_hrs_label: `${presentHrs}h / ${totalExpectedHrs}h`
    };
  }

  _buildMonthStatementRows(monthStr, markProcessed = false, adminId = null) {
    const [yr, mo] = monthStr.split('-').map(Number);
    const calendarDaysInMonth = new Date(yr, mo, 0).getDate() || 30;
    let daysInMonth = 0;
    for (let d = 1; d <= calendarDaysInMonth; d++) {
      const dow = new Date(yr, mo - 1, d).getDay();
      if (dow !== 0 && dow !== 6) daysInMonth++;
    }
    if (!daysInMonth) daysInMonth = 22;
    const totalExpectedHrs = this._getMonthWorkingDaysCount(monthStr) * 9;

    return this.data.employees
      .filter(emp => emp.employment_status !== 'Separated')
      .map(emp => {
        const p = this._getPayrollProfile(emp);
        const lopLeaves = (this.data.leave_requests || []).filter(
          l => l.employee_id === emp.employee_id && l.status === 'Approved' && l.leave_type_code === 'LOP' && l.from_date?.startsWith(monthStr)
        );
        const lopDays = lopLeaves.reduce((s, l) => s + (Number(l.days) || 0), 0);
        const paidDays = Math.max(0, daysInMonth - lopDays);
        const factor = daysInMonth > 0 ? paidDays / daysInMonth : 1;

        const basic = Math.round((Number(p.basic) || 0) * factor);
        const hra = Math.round((Number(p.hra) || 0) * factor);
        const conveyance = Math.round((Number(p.conveyance_allowance) || 0) * factor);
        const lta = Math.round((Number(p.lta) || 0) * factor);
        const medical = Math.round((Number(p.medical_allowance) || 0) * factor);
        const special = Math.round((Number(p.special_allowance) || 0) * factor);
        const gross = basic + hra + conveyance + lta + medical + special;
        const pf = Number(p.pf_deduction) || 0;
        const tds = Number(p.tds_pt) || 0;
        const totalDeduction = pf + tds;
        const monthlyCtc = Number(p.monthly_ctc) || gross;
        const proratedCtc = Math.round(monthlyCtc * factor);
        const customRule = this._getFormulaForEmployee(emp.employee_id);
        const customNet = customRule
          ? this._evaluateNetPayFormula(customRule.expression, {
              gross, basic, hra, special, pf, tds, totalDeduction, monthlyCtc, paidDays, daysInMonth, lopDays
            })
          : null;
        const netPay = customNet !== null ? customNet : Math.max(0, proratedCtc - totalDeduction);
        const dt = this._getEmployeeMonthDesktime(emp, monthStr, totalExpectedHrs);
        const desktimeRatio = totalExpectedHrs > 0 ? Math.min(1, dt.desktime_present_sec / (totalExpectedHrs * 3600)) : 0;
        const desktimeNetPay = Math.round(netPay * desktimeRatio);
        const alBal = (this.data.leave_balances || []).find(b => b.employee_id === emp.employee_id && b.leave_type_id === 1);
        const alGranted = Number(alBal?.total ?? 10);
        const alAvailed = Number(alBal?.used ?? 0);
        const alClosing = Math.max(0, Number((alGranted - alAvailed).toFixed(2)));
        const masterBasic = Number(p.basic) || 0;
        const masterHra = Number(p.hra) || 0;
        const masterConveyance = Number(p.conveyance_allowance) || 0;
        const masterLta = Number(p.lta) || 0;
        const masterMedical = Number(p.medical_allowance) || 0;
        const masterSpecial = Number(p.special_allowance) || 0;
        const masterGross = masterBasic + masterHra + masterConveyance + masterLta + masterMedical + masterSpecial;

        return {
          employee_id: emp.employee_id,
          name: emp.name,
          company: emp.company || 'Steady Rabbit',
          location: emp.location || 'Delhi',
          department: emp.department || 'Engineering & Product',
          designation: emp.designation || 'Associate',
          date_of_joining: emp.date_of_joining || '',
          month: monthStr,
          total_days: daysInMonth,
          lop_days: lopDays,
          paid_days: paidDays,
          monthly_ctc: monthlyCtc,
          basic,
          hra,
          conveyance_allowance: conveyance,
          lta,
          medical_allowance: medical,
          special_allowance: special,
          master_basic: masterBasic,
          master_hra: masterHra,
          master_conveyance: masterConveyance,
          master_lta: masterLta,
          master_medical: masterMedical,
          master_special: masterSpecial,
          master_gross: masterGross,
          gross_pay: gross,
          pf_deduction: pf,
          tds_pt: tds,
          total_deduction: totalDeduction,
          net_pay: netPay,
          bank_name: p.bank_name || '',
          account_holder_name: p.account_holder_name || emp.name || '',
          account_number: p.account_number || '',
          ifsc_code: p.ifsc_code || '',
          pan_number: emp.pan_number || emp.onboarding_details?.statutory?.panNumber || emp.onboarding_details?.bgv?.panNumber || '',
          pf_no: emp.pf_no || emp.onboarding_details?.statutory?.pfNo || '',
          pf_uan: emp.pf_uan || emp.onboarding_details?.statutory?.uan || '',
          al_opening: 0,
          al_granted: alGranted,
          al_availed: alAvailed,
          al_closing: alClosing,
          desktime_present_sec: dt.desktime_present_sec,
          desktime_present_hrs: dt.desktime_present_hrs,
          desktime_total_hrs: dt.desktime_total_hrs,
          desktime_hrs_label: dt.desktime_hrs_label,
          desktime_net_pay: desktimeNetPay,
          net_pay_formula: customRule ? customRule.expression : null,
          net_pay_formula_name: customRule ? customRule.name : null,
          status: markProcessed ? 'Processed' : 'Draft / Preview',
          processed_by: adminId || null,
          processed_at: markProcessed ? new Date().toISOString() : null
        };
      });
  }

  processPayrollForMonth(monthStr, adminId) {
    if (!this.isAdmin(adminId)) return { error: 'Admin access required.' };
    if (!monthStr) return { error: 'Month (YYYY-MM) is required.' };
    if (!this.data.payroll_runs) this.data.payroll_runs = {};
    if (!this.data.salary_docs) this.data.salary_docs = [];

    const rows = this._buildMonthStatementRows(monthStr, true, adminId);
    const totalGross = rows.reduce((s, r) => s + r.gross_pay, 0);
    const totalNet = rows.reduce((s, r) => s + r.net_pay, 0);

    const run = {
      month: monthStr,
      processed_by: adminId,
      processed_at: new Date().toISOString(),
      employee_count: rows.length,
      total_gross: totalGross,
      total_net: totalNet,
      rows
    };
    this.data.payroll_runs[monthStr] = run;

    // Generate / update monthly Payslip in each employee's Salary section
    const [yr, mo] = monthStr.split('-').map(Number);
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthLabel = (mo >= 1 && mo <= 12) ? `${monthNames[mo - 1]} ${yr}` : monthStr;
    const adminEmp = this.data.employees.find(e => e.employee_id === adminId);
    const adminName = adminEmp?.name || adminId || 'Admin';

    // Remove older auto-generated payslips for this same month so re-processing updates cleanly
    this.data.salary_docs = this.data.salary_docs.filter(
      d => !(d.is_generated_payslip && d.month_code === monthStr)
    );
    let nextId = (this.data.salary_docs.length > 0 ? Math.max(...this.data.salary_docs.map(d => Number(d.id) || 0)) : 0) + 1;

    for (const row of rows) {
      this.data.salary_docs.unshift({
        id: nextId++,
        target_employee_id: row.employee_id,
        target_employee_name: row.name,
        doc_type: 'Payslip',
        month_year: monthLabel,
        month_code: monthStr,
        paid_days: row.paid_days,
        gross_pay: `₹${Number(row.gross_pay || 0).toLocaleString('en-IN')}`,
        deduction: `₹${Number(row.total_deduction || 0).toLocaleString('en-IN')}`,
        net_pay: `₹${Number(row.net_pay || 0).toLocaleString('en-IN')}`,
        file_name: `Payslip_${row.employee_id}_${monthStr}.pdf`,
        file_type: 'application/payslip',
        file_size: 0,
        file_data: '',
        is_generated_payslip: true,
        payslip_data: row,
        uploaded_by_id: adminId,
        uploaded_by_name: adminName,
        uploaded_on: new Date().toISOString()
      });
    }

    this.save();
    return { success: true, run };
  }

  getSalaryStatementForMonth(monthStr) {
    const targetMonth = monthStr || getLocalDateStr().slice(0, 7);
    const existingRun = this.data.payroll_runs?.[targetMonth];
    const rows = this._buildMonthStatementRows(
      targetMonth,
      Boolean(existingRun),
      existingRun?.processed_by || null
    ).map(r => (existingRun ? { ...r, processed_at: existingRun.processed_at } : r));

    return {
      month: targetMonth,
      isProcessed: Boolean(existingRun),
      processedAt: existingRun?.processed_at || null,
      processedBy: existingRun?.processed_by || null,
      rows
    };
  }

  getEmployeeSalarySummary(employeeId) {
    const emp = this.data.employees.find(e => e.employee_id === employeeId);
    if (!emp) return null;

    const p = this._getPayrollProfile(emp);
    const gross =
      Number(p.basic || 0) +
      Number(p.hra || 0) +
      Number(p.conveyance_allowance || 0) +
      Number(p.lta || 0) +
      Number(p.medical_allowance || 0) +
      Number(p.special_allowance || 0);
    const deductions = Number(p.pf_deduction || 0) + Number(p.tds_pt || 0);
    const monthlyCtcVal = Number(p.monthly_ctc) || gross;
    const net = Math.max(0, monthlyCtcVal - deductions);

    const processedStatements = Object.keys(this.data.payroll_runs || {})
      .sort((a, b) => b.localeCompare(a))
      .map(mo => {
        const stmt = this.getSalaryStatementForMonth(mo);
        const row = stmt?.rows?.find(r => r.employee_id === employeeId);
        return row ? { ...row, processed_at: stmt.processedAt } : null;
      })
      .filter(Boolean);

    const currentMonth = getLocalDateStr().slice(0, 7);
    const currentPreview =
      processedStatements.find(s => s.month === currentMonth) ||
      this._buildMonthStatementRows(currentMonth, false, null).find(r => r.employee_id === employeeId) ||
      null;

    return {
      employee_id: emp.employee_id,
      name: emp.name,
      company: emp.company || 'Steady Rabbit',
      department: emp.department,
      designation: emp.designation,
      structure: {
        monthly_ctc: Number(p.monthly_ctc) || gross,
        annual_ctc: (Number(p.monthly_ctc) || gross) * 12,
        basic: Number(p.basic) || 0,
        hra: Number(p.hra) || 0,
        conveyance_allowance: Number(p.conveyance_allowance) || 0,
        lta: Number(p.lta) || 0,
        medical_allowance: Number(p.medical_allowance) || 0,
        special_allowance: Number(p.special_allowance) || 0,
        gross_pay: gross,
        pf_deduction: Number(p.pf_deduction) || 0,
        tds_pt: Number(p.tds_pt) || 0,
        total_deduction: deductions,
        net_pay: net,
        bank_name: p.bank_name || '',
        account_number: p.account_number || '',
        ifsc_code: p.ifsc_code || '',
        last_revised_date: p.last_revised_date || ''
      },
      latestStatement: processedStatements[0] || currentPreview,
      statements: processedStatements.length > 0 ? processedStatements : (currentPreview ? [currentPreview] : [])
    };
  }

  // =============== ADMIN DASHBOARD CHARTS ANALYTICS ===============

  getAdminDashboardAnalytics() {
    const now = new Date();
    const year = now.getFullYear();
    const activeEmps = this.data.employees.filter(e => e.employment_status !== 'Separated');

    // 1. Years In Service Distribution
    const tenureBuckets = [
      { label: '< 1', count: 0 },
      { label: '1-2', count: 0 },
      { label: '2-3', count: 0 },
      { label: '3-4', count: 0 },
      { label: '4-5', count: 0 },
      { label: '5-6', count: 0 },
      { label: '7-8', count: 0 },
      { label: '> 10', count: 0 }
    ];
    for (const emp of activeEmps) {
      const p = this.parseDateParts(emp.date_of_joining);
      let yrs = 1.5;
      if (p?.year) {
        const doj = new Date(p.year, (p.month || 1) - 1, p.day || 1);
        yrs = Math.max(0, (now - doj) / (1000 * 60 * 60 * 24 * 365.25));
      }
      if (yrs < 1) tenureBuckets[0].count++;
      else if (yrs < 2) tenureBuckets[1].count++;
      else if (yrs < 3) tenureBuckets[2].count++;
      else if (yrs < 4) tenureBuckets[3].count++;
      else if (yrs < 5) tenureBuckets[4].count++;
      else if (yrs < 6) tenureBuckets[5].count++;
      else if (yrs <= 8) tenureBuckets[6].count++;
      else tenureBuckets[7].count++;
    }

    // 2. Additions & Attrition (Jan..Dec)
    const monthShort = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const additionsAttrition = monthShort.map((m, idx) => {
      const mNum = idx + 1;
      const ym = `${year}-${String(mNum).padStart(2, '0')}`;
      const joined = this.data.employees.filter(e => {
        const p = this.parseDateParts(e.date_of_joining);
        return p && p.year === year && p.month === mNum;
      }).length;
      const resigned = (this.data.separations || []).filter(s =>
        (s.last_working_day && s.last_working_day.startsWith(ym)) ||
        (s.resignation_date && s.resignation_date.startsWith(ym))
      ).length;
      return { month: m, joined, resigned };
    });

    // 3. Employee Count by Location + 8. MONTHLY CTC By Location
    const locMap = {};
    for (const emp of activeEmps) {
      const loc = (emp.location || 'Delhi').trim() || 'Delhi';
      const prof = this._getPayrollProfile(emp);
      if (!locMap[loc]) locMap[loc] = { location: loc, count: 0, monthlyCtc: 0 };
      locMap[loc].count++;
      locMap[loc].monthlyCtc += Number(prof.monthly_ctc) || 0;
    }
    const countByLocation = Object.values(locMap).sort((a, b) => b.count - a.count);
    const ctcByLocation = Object.values(locMap).sort((a, b) => a.location.localeCompare(b.location));

    // 4. Age Distribution
    const ageBuckets = [
      { label: '< 20', count: 0 },
      { label: '20-25', count: 0 },
      { label: '25-30', count: 0 },
      { label: '30-35', count: 0 },
      { label: '35-40', count: 0 },
      { label: '40-45', count: 0 },
      { label: '45-50', count: 0 },
      { label: '> 50', count: 0 }
    ];
    for (const emp of activeEmps) {
      const p = this.parseDateParts(emp.dob);
      let age = 28; // representative default when year absent in 'DD Mon' format
      if (p?.year && p.year > 1940) {
        age = year - p.year;
      } else {
        // Deterministic spread from employee numeric id for 'DD Mon' DOB entries
        age = 22 + ((emp.id * 7) % 24);
      }
      if (age < 20) ageBuckets[0].count++;
      else if (age < 25) ageBuckets[1].count++;
      else if (age < 30) ageBuckets[2].count++;
      else if (age < 35) ageBuckets[3].count++;
      else if (age < 40) ageBuckets[4].count++;
      else if (age < 45) ageBuckets[5].count++;
      else if (age <= 50) ageBuckets[6].count++;
      else ageBuckets[7].count++;
    }

    // 5. Salary Revision Frequency
    const revBuckets = [
      { label: '< 6', count: 0 },
      { label: '6-12', count: 0 },
      { label: '> 12', count: 0 }
    ];
    for (const emp of activeEmps) {
      const prof = this._getPayrollProfile(emp);
      const revParts = this.parseDateParts(prof.last_revised_date);
      let monthsSince = 8;
      if (revParts?.year) {
        monthsSince = Math.max(0, (year - revParts.year) * 12 + ((now.getMonth() + 1) - (revParts.month || 1)));
      }
      if (monthsSince < 6) revBuckets[0].count++;
      else if (monthsSince <= 12) revBuckets[1].count++;
      else revBuckets[2].count++;
    }

    // 6. Gender Distribution
    const genderCounts = { Male: 0, Female: 0, 'Not Available': 0 };
    for (const emp of activeEmps) {
      const g = emp.gender || emp.onboarding_details?.basic?.gender || '';
      if (g === 'Male') genderCounts.Male++;
      else if (g === 'Female') genderCounts.Female++;
      else {
        // Infer neatly if common names or mark Not Available if specified
        const first = (emp.name || '').split(' ')[0].toLowerCase();
        const likelyFemale = ['vasundhra', 'navya', 'aastha', 'ananya', 'anjali', 'divya', 'harshita', 'jaya', 'khushboo', 'manali', 'nikita', 'pooja', 'priya', 'ria', 'riya', 'sakshi', 'shreya', 'simran', 'sneha', 'sonal', 'palak', 'himani'].includes(first);
        genderCounts[likelyFemale ? 'Female' : 'Male']++;
      }
    }

    // 7. Last 6 Months MONTHLY CTC
    const last6MonthsCtc = [];
    for (let offset = 5; offset >= 0; offset--) {
      const d = new Date(year, now.getMonth() - offset, 1);
      const ym = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const label = `${monthShort[d.getMonth()]} ${d.getFullYear()}`;
      const run = this.data.payroll_runs?.[ym];
      const totalCtc = run
        ? run.rows.reduce((s, r) => s + (Number(r.monthly_ctc) || r.gross_pay), 0)
        : activeEmps.reduce((s, e) => s + (Number(this._getPayrollProfile(e).monthly_ctc) || 0), 0);
      last6MonthsCtc.push({ month: label, totalCtc });
    }

    // 9. Ticket Status & 10. Resolution Time
    const tickets = this.data.helpdesk_tickets || [];
    const ticketStatus = {
      total: tickets.length,
      open: tickets.filter(t => t.status === 'Open').length,
      inProgress: tickets.filter(t => t.status === 'In Progress').length,
      resolved: tickets.filter(t => t.status === 'Resolved').length
    };
    const resolutionTime = [
      { label: '< 4', count: tickets.filter(t => t.status === 'Resolved' && (t.resolution_hours || 2) < 4).length },
      { label: '4-24', count: tickets.filter(t => t.status === 'Resolved' && (t.resolution_hours || 0) >= 4 && (t.resolution_hours || 0) <= 24).length },
      { label: '> 24', count: tickets.filter(t => t.status === 'Resolved' && (t.resolution_hours || 0) > 24).length }
    ];

    // 11. Top 5 Leave Takers
    const leaveAgg = {};
    for (const l of (this.data.leave_requests || []).filter(r => r.status !== 'Rejected')) {
      if (!leaveAgg[l.employee_id]) {
        const emp = this.data.employees.find(e => e.employee_id === l.employee_id);
        leaveAgg[l.employee_id] = {
          employee_id: l.employee_id,
          name: emp?.name || l.employee_name || l.employee_id,
          days: 0
        };
      }
      leaveAgg[l.employee_id].days += Number(l.days) || 1;
    }
    const top5LeaveTakers = Object.values(leaveAgg)
      .sort((a, b) => b.days - a.days)
      .slice(0, 5);

    return {
      yearsInService: tenureBuckets,
      additionsAttrition,
      countByLocation,
      ageDistribution: ageBuckets,
      salaryRevisionFrequency: revBuckets,
      genderDistribution: genderCounts,
      last6MonthsCtc,
      ctcByLocation,
      ticketStatus,
      resolutionTime,
      top5LeaveTakers
    };
  }

  // =============== CANDIDATE ONBOARDING & BACKGROUND VERIFICATION (BGV) ===============

  saveCandidateOnboarding(employeeId, payload) {
    const cleanId = String(employeeId || '').trim().toUpperCase().replace(/^#/, '');
    const emp = this.data.employees.find(e => e.employee_id.toUpperCase() === cleanId);
    if (!emp) return { error: 'Employee not found.' };

    if (payload.name && payload.name.trim()) emp.name = payload.name.trim();
    if (payload.email && payload.email.trim()) emp.email = payload.email.trim().toLowerCase();
    if (payload.dob !== undefined) emp.dob = payload.dob;
    if (payload.gender !== undefined) emp.gender = payload.gender;
    if (payload.status !== undefined) emp.employment_status = payload.status;
    if (payload.dateOfJoining !== undefined) emp.date_of_joining = payload.dateOfJoining;
    if (payload.mobileNumber !== undefined) emp.mobile = payload.mobileNumber;
    if (payload.emergencyContactName !== undefined) emp.emergency_contact_name = payload.emergencyContactName;
    if (payload.emergencyContactNumber !== undefined) emp.emergency_contact = payload.emergencyContactNumber;
    if (payload.fatherName !== undefined) emp.father_name = payload.fatherName;
    if (payload.spouseName !== undefined) emp.spouse_name = payload.spouseName;

    if (payload.company) emp.company = payload.company;
    if (payload.location) emp.location = payload.location;
    if (payload.attendanceScheme) emp.attendance_scheme = payload.attendanceScheme;
    if (payload.division !== undefined) emp.division = payload.division;
    if (payload.costCenter !== undefined) emp.cost_center = payload.costCenter;
    if (payload.grade !== undefined) emp.grade = payload.grade;
    if (payload.designation !== undefined) emp.designation = payload.designation;
    if (payload.department !== undefined) emp.department = payload.department;

    emp.onboarding_details = {
      ...(emp.onboarding_details || {}),
      basic: {
        series: payload.series || emp.onboarding_details?.basic?.series || '',
        aadhaarNumber: payload.aadhaarNumber || '',
        gender: payload.gender || '',
        probationPeriod: payload.probationPeriod || '90',
        referredBy: payload.referredBy || '',
        mobileNumber: payload.mobileNumber || '',
        emergencyContactName: payload.emergencyContactName || '',
        emergencyContactNumber: payload.emergencyContactNumber || '',
        fatherName: payload.fatherName || '',
        spouseName: payload.spouseName || ''
      },
      position: {
        company: payload.company || emp.company,
        location: payload.location || emp.location,
        attendanceScheme: payload.attendanceScheme || emp.attendance_scheme,
        division: payload.division || '',
        costCenter: payload.costCenter || '',
        grade: payload.grade || '',
        designation: payload.designation || '',
        department: payload.department || ''
      }
    };

    emp.profile_completed = true;
    // If BGV is not required, mark onboarding completely finished; if BGV is required, keep modal open on BGV step until submit or remind_later
    if (!emp.send_bgv || payload.completeOnboarding) {
      emp.onboarding_pending = false;
    }

    this.save();
    return { success: true, employee: this.sanitizeEmployee(emp) };
  }

  saveCandidateBgvFile(employeeId, fieldKey, fileObj) {
    const cleanId = String(employeeId || '').trim().toUpperCase().replace(/^#/, '');
    const emp = this.data.employees.find(e => e.employee_id.toUpperCase() === cleanId);
    if (!emp) return { error: 'Employee not found.' };
    if (!fieldKey || !fileObj) return { error: 'fieldKey and fileObj are required.' };

    if (!emp.bgv_data || typeof emp.bgv_data !== 'object') emp.bgv_data = {};
    emp.bgv_data[fieldKey] = fileObj;
    this.save();
    return { success: true, fieldKey };
  }

  saveCandidateBgv(employeeId, { action, bgvData }) {
    const cleanId = String(employeeId || '').trim().toUpperCase().replace(/^#/, '');
    const emp = this.data.employees.find(e => e.employee_id.toUpperCase() === cleanId);
    if (!emp) return { error: 'Employee not found.' };

    if (action === 'remind_later') {
      emp.bgv_status = 'Pending';
      emp.bgv_remind_later = true;
      emp.onboarding_pending = false;
      if (bgvData) emp.bgv_data = { ...(emp.bgv_data || {}), ...bgvData };
      this.save();
      return { success: true, deferred: true, employee: this.sanitizeEmployee(emp) };
    }

    const existingBgv = emp.bgv_data && typeof emp.bgv_data === 'object' ? emp.bgv_data : {};
    const mergedBgv = { ...existingBgv, ...(bgvData || {}) };
    for (const [k, v] of Object.entries(mergedBgv)) {
      if (v && typeof v === 'object' && v.uploaded && !v.fileData && existingBgv[k]?.fileData) {
        mergedBgv[k] = existingBgv[k];
      }
    }
    emp.bgv_data = mergedBgv;
    if (bgvData?.residentialAddress) {
      emp.address = bgvData.residentialAddress;
    }
    emp.bgv_status = 'Submitted';
    emp.bgv_remind_later = false;
    emp.bgv_submitted_at = new Date().toISOString();
    emp.onboarding_pending = false;
    emp.profile_completed = true;

    this.save();
    return { success: true, employee: this.sanitizeEmployee(emp) };
  }

  getAdminBgvList() {
    return this.data.employees
      .filter(e => e.send_bgv || e.bgv_status === 'Submitted' || e.bgv_status === 'Pending')
      .map(e => ({
        employee_id: e.employee_id,
        name: e.name,
        email: e.email,
        company: e.company || 'Steady Rabbit',
        location: e.location || 'Delhi',
        send_bgv: !!e.send_bgv,
        bgv_status: e.bgv_status || 'Pending',
        bgv_submitted_at: e.bgv_submitted_at || null,
        bgv_data: e.bgv_data || null
      }));
  }

  adminEditEmployeeDetails(employeeId, payload, adminId) {
    if (!this.isAdmin(adminId)) return { error: 'Admin access required.' };
    const cleanId = String(employeeId || '').trim().toUpperCase().replace(/^#/, '');
    const emp = this.data.employees.find(e => e.employee_id.toUpperCase() === cleanId);
    if (!emp) return { error: 'Employee not found.' };

    emp.onboarding_details = {
      ...(emp.onboarding_details || {}),
      vendorOrClientType: payload.vendorOrClientType || 'none',
      vendorClient: {
        vendorOrClientName: payload.vendorOrClientName || '',
        contactPersonName: payload.contactPersonName || '',
        contactPersonDesignation: payload.contactPersonDesignation || '',
        phoneNumber: payload.phoneNumber || '',
        emailAddress: payload.emailAddress || '',
        registeredOfficeAddress: payload.registeredOfficeAddress || '',
        vendorBank: payload.vendorBank || '',
        vendorAccountHolderName: payload.vendorAccountHolderName || '',
        vendorIfscCode: payload.vendorIfscCode || '',
        clientBank: payload.clientBank || '',
        clientDetails: payload.clientDetails || '',
        clientAccountHolderName: payload.clientAccountHolderName || '',
        clientIfscCode: payload.clientIfscCode || '',
        swift: payload.swift || '',
        registrationLegalDetails: payload.registrationLegalDetails || '',
        panNumber: payload.panNumber || '',
        gstNumber: payload.gstNumber || '',
        tanNumber: payload.tanNumber || '',
        msmeNumber: payload.msmeNumber || '',
        cinNumber: payload.cinNumber || ''
      },
      payment: {
        paymentType: payload.paymentType || 'Bank Transfer',
        bankName: payload.bankName || '',
        accountNumber: payload.accountNumber || '',
        ifscCode: payload.ifscCode || ''
      }
    };

    if (!this.data.payroll_profiles) this.data.payroll_profiles = {};
    const prevPay = this._getPayrollProfile(emp);
    this.data.payroll_profiles[emp.employee_id] = {
      ...prevPay,
      bank_name: payload.bankName || prevPay.bank_name,
      account_number: payload.accountNumber || prevPay.account_number,
      ifsc_code: payload.ifscCode || prevPay.ifsc_code
    };

    this.save();
    return { success: true, employee: this.sanitizeEmployee(emp) };
  }
}

const db = new DatabaseStore();
export default db;
