import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';
import { ALL_PERMISSION_DEFS, ROLE_PERMISSION_MATRIX, RoleName } from '../src/config/permissions';

const prisma = new PrismaClient();

const ROLE_META: Array<{ name: RoleName; displayName: string; description: string }> = [
  { name: 'SUPER_ADMIN', displayName: 'Super Admin', description: 'Unrestricted platform & system access' },
  { name: 'ADMIN', displayName: 'Admin', description: 'Company-wide HR, payroll, and operations administration' },
  { name: 'HR_MANAGER', displayName: 'HR Manager', description: 'Employee lifecycle, payroll preparation, recruitment, and HR ops' },
  { name: 'HR_EXECUTIVE', displayName: 'HR Executive', description: 'Day-to-day HR operations, attendance, leave, and documents' },
  { name: 'DEPARTMENT_MANAGER', displayName: 'Department Manager', description: 'Department oversight, leave approvals, tasks, and reviews' },
  { name: 'TEAM_LEAD', displayName: 'Team Lead', description: 'Team attendance, task delegation, and feedback' },
  { name: 'EMPLOYEE', displayName: 'Employee', description: 'Self-service portal for attendance, leave, payslips, and profile' },
];

async function main() {
  console.log('Seeding PulseHR database...');

  // 1. Company Settings
  await prisma.companySettings.upsert({
    where: { id: 'default' },
    update: {},
    create: {
      id: 'default',
      companyName: 'PulseHR Technologies Inc.',
      address: 'Tower B, Outer Ring Road, Bellandur, Bengaluru 560103',
      phone: '+91 80 4123 9000',
      email: 'hr@pulsehr.io',
      website: 'https://pulsehr.io',
      timezone: 'Asia/Kolkata',
      currency: 'INR',
      employeeIdPrefix: 'EMP',
      workStartTime: '09:30',
      workEndTime: '18:30',
      gracePeriodMinutes: 15,
      breakDurationMinutes: 60,
      overtimeEnabled: true,
      overtimeMultiplier: 1.5,
      probationDaysDefault: 90,
      payrollCycleDay: 1,
      leaveApprovalLevels: 2,
    },
  });

  // 2. Permissions & Roles
  const permMap = new Map<string, string>();
  for (const p of ALL_PERMISSION_DEFS) {
    const saved = await prisma.permission.upsert({
      where: { code: p.code },
      update: { module: p.module, action: p.action, description: p.description },
      create: p,
    });
    permMap.set(p.code, saved.id);
  }

  const roleMap = new Map<RoleName, string>();
  for (const r of ROLE_META) {
    const role = await prisma.role.upsert({
      where: { name: r.name },
      update: { displayName: r.displayName, description: r.description },
      create: r,
    });
    roleMap.set(r.name, role.id);

    const permCodes = ROLE_PERMISSION_MATRIX[r.name];
    await prisma.rolePermission.deleteMany({ where: { roleId: role.id } });
    await prisma.rolePermission.createMany({
      data: permCodes
        .map((code) => permMap.get(code))
        .filter((id): id is string => Boolean(id))
        .map((permissionId) => ({ roleId: role.id, permissionId })),
      skipDuplicates: true,
    });
  }

  // 3. Branches & Work Shifts
  const hqBranch = await prisma.branch.upsert({
    where: { code: 'BLR-HQ' },
    update: {},
    create: {
      name: 'Bengaluru Headquarters',
      code: 'BLR-HQ',
      address: 'Tower B, Bellandur',
      city: 'Bengaluru',
      state: 'Karnataka',
      country: 'India',
      workMode: 'ONSITE',
      phone: '+91 80 4123 9000',
      isHeadquarters: true,
    },
  });

  const mumbaiBranch = await prisma.branch.upsert({
    where: { code: 'MUM-HUB' },
    update: {},
    create: {
      name: 'Mumbai BKC Hub',
      code: 'MUM-HUB',
      address: 'G Block, Bandra Kurla Complex',
      city: 'Mumbai',
      state: 'Maharashtra',
      country: 'India',
      workMode: 'HYBRID',
      phone: '+91 22 6123 4500',
    },
  });

  const remoteBranch = await prisma.branch.upsert({
    where: { code: 'REM-IND' },
    update: {},
    create: {
      name: 'Remote India',
      code: 'REM-IND',
      city: 'Pan-India',
      country: 'India',
      workMode: 'REMOTE',
    },
  });

  const defaultShift = await prisma.workShift.upsert({
    where: { name: 'General Shift (9:30 AM - 6:30 PM)' },
    update: {},
    create: {
      name: 'General Shift (9:30 AM - 6:30 PM)',
      startTime: '09:30',
      endTime: '18:30',
      breakMinutes: 60,
      graceMinutes: 15,
      isDefault: true,
    },
  });

  // 4. Departments & Designations
  const deptDefs = [
    { name: 'Executive & Administration', code: 'EXEC', description: 'Company leadership and corporate governance' },
    { name: 'Engineering', code: 'ENG', description: 'Software engineering, cloud infrastructure, and QA' },
    { name: 'Product & Design', code: 'PROD', description: 'Product management and UX/UI design' },
    { name: 'Human Resources', code: 'HR', description: 'Talent acquisition, people operations, and payroll' },
    { name: 'Sales & Marketing', code: 'SALES', description: 'Enterprise sales, customer success, and growth' },
  ];

  const deptMap = new Map<string, string>();
  for (const d of deptDefs) {
    const dept = await prisma.department.upsert({
      where: { code: d.code },
      update: {},
      create: d,
    });
    deptMap.set(d.code, dept.id);
  }

  const desigDefs = [
    { name: 'Chief Executive Officer', level: 1, dept: 'EXEC' },
    { name: 'VP of Operations', level: 2, dept: 'EXEC' },
    { name: 'HR Manager', level: 3, dept: 'HR' },
    { name: 'HR Executive', level: 5, dept: 'HR' },
    { name: 'Engineering Manager', level: 3, dept: 'ENG' },
    { name: 'Sales Director', level: 3, dept: 'SALES' },
    { name: 'Tech Lead', level: 4, dept: 'ENG' },
    { name: 'Design Lead', level: 4, dept: 'PROD' },
    { name: 'Sales Team Lead', level: 4, dept: 'SALES' },
    { name: 'Senior Software Engineer', level: 5, dept: 'ENG' },
    { name: 'Software Engineer', level: 6, dept: 'ENG' },
    { name: 'Product Designer', level: 6, dept: 'PROD' },
    { name: 'Account Executive', level: 6, dept: 'SALES' },
  ];

  const desigMap = new Map<string, string>();
  for (const ds of desigDefs) {
    const deptId = deptMap.get(ds.dept)!;
    const existing = await prisma.designation.findFirst({ where: { name: ds.name, departmentId: deptId } });
    const saved =
      existing ||
      (await prisma.designation.create({
        data: { name: ds.name, level: ds.level, departmentId: deptId },
      }));
    desigMap.set(ds.name, saved.id);
  }

  // 5. Leave Types
  const leaveTypeDefs = [
    { name: 'Casual Leave', code: 'CL', annualQuota: 12, isPaid: true, allowHalfDay: true, carryForwardLimit: 0, color: '#155DFC' },
    { name: 'Sick Leave', code: 'SL', annualQuota: 10, isPaid: true, allowHalfDay: true, carryForwardLimit: 0, color: '#DC2626' },
    { name: 'Earned Leave', code: 'EL', annualQuota: 15, isPaid: true, allowHalfDay: false, carryForwardLimit: 30, color: '#16A34A' },
    { name: 'Privilege Leave', code: 'PL', annualQuota: 5, isPaid: true, allowHalfDay: false, carryForwardLimit: 5, color: '#7C3AED' },
    { name: 'Unpaid Leave', code: 'LWP', annualQuota: 30, isPaid: false, allowHalfDay: true, carryForwardLimit: 0, color: '#64748B' },
    { name: 'Maternity Leave', code: 'ML', annualQuota: 180, isPaid: true, allowHalfDay: false, carryForwardLimit: 0, requiresDocument: true, color: '#EC4899' },
    { name: 'Paternity Leave', code: 'PTL', annualQuota: 15, isPaid: true, allowHalfDay: false, carryForwardLimit: 0, color: '#0EA5E9' },
    { name: 'Compensatory Off', code: 'COMP', annualQuota: 6, isPaid: true, allowHalfDay: true, carryForwardLimit: 0, color: '#F59E0B' },
  ];

  const leaveTypeMap = new Map<string, { id: string; quota: number }>();
  for (const lt of leaveTypeDefs) {
    const saved = await prisma.leaveType.upsert({
      where: { code: lt.code },
      update: {},
      create: lt,
    });
    leaveTypeMap.set(lt.code, { id: saved.id, quota: saved.annualQuota });
  }

  // 6. Seed 20 Users & Employees (exact distribution requested)
  const demoPasswordHash = await bcrypt.hash('Demo@1234', 10);

  interface SeedUserDef {
    empId: string;
    firstName: string;
    lastName: string;
    email: string;
    role: RoleName;
    dept: string;
    desig: string;
    branch: string;
    managerEmpId?: string;
    basic: number;
    joinMonthsAgo: number;
    dob: string;
    status?: 'ACTIVE' | 'PROBATION';
  }

  const seedUsers: SeedUserDef[] = [
    // 1 Super Admin
    { empId: 'EMP-0001', firstName: 'Aarav', lastName: 'Mehta', email: 'superadmin@pulsehr.io', role: 'SUPER_ADMIN', dept: 'EXEC', desig: 'Chief Executive Officer', branch: hqBranch.id, basic: 180000, joinMonthsAgo: 48, dob: '1984-05-14' },
    // 1 Admin
    { empId: 'EMP-0002', firstName: 'Priya', lastName: 'Nair', email: 'admin@pulsehr.io', role: 'ADMIN', dept: 'EXEC', desig: 'VP of Operations', branch: hqBranch.id, managerEmpId: 'EMP-0001', basic: 140000, joinMonthsAgo: 40, dob: '1987-12-09' },
    // 1 HR Manager
    { empId: 'EMP-0003', firstName: 'Neha', lastName: 'Kapoor', email: 'hr.manager@pulsehr.io', role: 'HR_MANAGER', dept: 'HR', desig: 'HR Manager', branch: hqBranch.id, managerEmpId: 'EMP-0002', basic: 95000, joinMonthsAgo: 32, dob: '1990-03-22' },
    // 2 HR Executives
    { empId: 'EMP-0004', firstName: 'Rohan', lastName: 'Verma', email: 'hr.exec1@pulsehr.io', role: 'HR_EXECUTIVE', dept: 'HR', desig: 'HR Executive', branch: hqBranch.id, managerEmpId: 'EMP-0003', basic: 52000, joinMonthsAgo: 18, dob: '1994-08-11' },
    { empId: 'EMP-0005', firstName: 'Ananya', lastName: 'Iyer', email: 'hr.exec2@pulsehr.io', role: 'HR_EXECUTIVE', dept: 'HR', desig: 'HR Executive', branch: mumbaiBranch.id, managerEmpId: 'EMP-0003', basic: 50000, joinMonthsAgo: 14, dob: '1995-12-18' },
    // 2 Department Managers
    { empId: 'EMP-0006', firstName: 'Vikram', lastName: 'Rao', email: 'eng.manager@pulsehr.io', role: 'DEPARTMENT_MANAGER', dept: 'ENG', desig: 'Engineering Manager', branch: hqBranch.id, managerEmpId: 'EMP-0001', basic: 125000, joinMonthsAgo: 36, dob: '1988-09-02' },
    { empId: 'EMP-0007', firstName: 'Kavita', lastName: 'Desai', email: 'sales.manager@pulsehr.io', role: 'DEPARTMENT_MANAGER', dept: 'SALES', desig: 'Sales Director', branch: mumbaiBranch.id, managerEmpId: 'EMP-0002', basic: 118000, joinMonthsAgo: 28, dob: '1989-11-27' },
    // 3 Team Leads
    { empId: 'EMP-0008', firstName: 'Siddharth', lastName: 'Joshi', email: 'lead.eng@pulsehr.io', role: 'TEAM_LEAD', dept: 'ENG', desig: 'Tech Lead', branch: hqBranch.id, managerEmpId: 'EMP-0006', basic: 92000, joinMonthsAgo: 24, dob: '1992-04-19' },
    { empId: 'EMP-0009', firstName: 'Meera', lastName: 'Kulkarni', email: 'lead.design@pulsehr.io', role: 'TEAM_LEAD', dept: 'PROD', desig: 'Design Lead', branch: mumbaiBranch.id, managerEmpId: 'EMP-0006', basic: 88000, joinMonthsAgo: 20, dob: '1993-07-07' },
    { empId: 'EMP-0010', firstName: 'Arjun', lastName: 'Malhotra', email: 'lead.sales@pulsehr.io', role: 'TEAM_LEAD', dept: 'SALES', desig: 'Sales Team Lead', branch: mumbaiBranch.id, managerEmpId: 'EMP-0007', basic: 82000, joinMonthsAgo: 22, dob: '1991-12-15' },
    // 10 Employees
    { empId: 'EMP-0011', firstName: 'Ishaan', lastName: 'Sharma', email: 'ishaan.sharma@pulsehr.io', role: 'EMPLOYEE', dept: 'ENG', desig: 'Senior Software Engineer', branch: hqBranch.id, managerEmpId: 'EMP-0008', basic: 72000, joinMonthsAgo: 16, dob: '1995-02-10' },
    { empId: 'EMP-0012', firstName: 'Diya', lastName: 'Patel', email: 'diya.patel@pulsehr.io', role: 'EMPLOYEE', dept: 'ENG', desig: 'Software Engineer', branch: hqBranch.id, managerEmpId: 'EMP-0008', basic: 56000, joinMonthsAgo: 10, dob: '1997-06-21' },
    { empId: 'EMP-0013', firstName: 'Kabir', lastName: 'Singh', email: 'kabir.singh@pulsehr.io', role: 'EMPLOYEE', dept: 'ENG', desig: 'Software Engineer', branch: remoteBranch.id, managerEmpId: 'EMP-0008', basic: 54000, joinMonthsAgo: 8, dob: '1998-01-30' },
    { empId: 'EMP-0014', firstName: 'Sneha', lastName: 'Reddy', email: 'sneha.reddy@pulsehr.io', role: 'EMPLOYEE', dept: 'ENG', desig: 'Senior Software Engineer', branch: hqBranch.id, managerEmpId: 'EMP-0008', basic: 70000, joinMonthsAgo: 15, dob: '1994-10-12' },
    { empId: 'EMP-0015', firstName: 'Aditya', lastName: 'Bansal', email: 'aditya.bansal@pulsehr.io', role: 'EMPLOYEE', dept: 'PROD', desig: 'Product Designer', branch: mumbaiBranch.id, managerEmpId: 'EMP-0009', basic: 60000, joinMonthsAgo: 12, dob: '1996-03-08' },
    { empId: 'EMP-0016', firstName: 'Riya', lastName: 'Choudhary', email: 'riya.choudhary@pulsehr.io', role: 'EMPLOYEE', dept: 'PROD', desig: 'Product Designer', branch: remoteBranch.id, managerEmpId: 'EMP-0009', basic: 58000, joinMonthsAgo: 6, dob: '1997-12-05' },
    { empId: 'EMP-0017', firstName: 'Varun', lastName: 'Khanna', email: 'varun.khanna@pulsehr.io', role: 'EMPLOYEE', dept: 'SALES', desig: 'Account Executive', branch: mumbaiBranch.id, managerEmpId: 'EMP-0010', basic: 48000, joinMonthsAgo: 11, dob: '1995-08-25' },
    { empId: 'EMP-0018', firstName: 'Pooja', lastName: 'Menon', email: 'pooja.menon@pulsehr.io', role: 'EMPLOYEE', dept: 'SALES', desig: 'Account Executive', branch: hqBranch.id, managerEmpId: 'EMP-0010', basic: 48000, joinMonthsAgo: 4, dob: '1998-04-14' },
    { empId: 'EMP-0019', firstName: 'Nikhil', lastName: 'Gupta', email: 'nikhil.gupta@pulsehr.io', role: 'EMPLOYEE', dept: 'ENG', desig: 'Software Engineer', branch: hqBranch.id, managerEmpId: 'EMP-0008', basic: 52000, joinMonthsAgo: 1, dob: '1999-07-19', status: 'PROBATION' },
    { empId: 'EMP-0020', firstName: 'Tanya', lastName: 'Saxena', email: 'tanya.saxena@pulsehr.io', role: 'EMPLOYEE', dept: 'PROD', desig: 'Product Designer', branch: remoteBranch.id, managerEmpId: 'EMP-0009', basic: 55000, joinMonthsAgo: 0, dob: '1998-11-03', status: 'PROBATION' },
  ];

  const empIdToUuid = new Map<string, string>();
  const empIdToUserId = new Map<string, string>();

  for (const u of seedUsers) {
    const existingUser = await prisma.user.findUnique({
      where: { email: u.email },
      include: { employee: true },
    });

    if (existingUser?.employee) {
      empIdToUuid.set(u.empId, existingUser.employee.id);
      empIdToUserId.set(u.empId, existingUser.id);
      continue;
    }

    const joinDate = new Date();
    joinDate.setMonth(joinDate.getMonth() - u.joinMonthsAgo);

    const user = await prisma.user.create({
      data: {
        email: u.email,
        employeeCode: u.empId,
        passwordHash: demoPasswordHash,
        roleId: roleMap.get(u.role)!,
        mustChangePassword: false,
        notificationPref: { create: {} },
      },
    });

    const emp = await prisma.employee.create({
      data: {
        userId: user.id,
        employeeId: u.empId,
        firstName: u.firstName,
        lastName: u.lastName,
        workEmail: u.email,
        personalEmail: `${u.firstName.toLowerCase()}.${u.lastName.toLowerCase()}@gmail.com`,
        phone: `+91 98${Math.floor(10000000 + Math.random() * 89999999)}`,
        dateOfBirth: new Date(u.dob),
        gender: ['Priya', 'Neha', 'Ananya', 'Kavita', 'Meera', 'Diya', 'Sneha', 'Riya', 'Pooja', 'Tanya'].includes(u.firstName)
          ? 'FEMALE'
          : 'MALE',
        departmentId: deptMap.get(u.dept)!,
        designationId: desigMap.get(u.desig)!,
        branchId: u.branch,
        workShiftId: defaultShift.id,
        employmentType: 'FULL_TIME',
        workLocationType: u.branch === remoteBranch.id ? 'REMOTE' : u.branch === mumbaiBranch.id ? 'HYBRID' : 'ONSITE',
        joiningDate: joinDate,
        status: u.status || 'ACTIVE',
        lifecycleStage: u.status === 'PROBATION' ? 'ONBOARDING' : 'ACTIVE',
        bankName: 'HDFC Bank',
        accountHolderName: `${u.firstName} ${u.lastName}`,
        accountNumber: `50100${Math.floor(10000000 + Math.random() * 89999999)}`,
        ifscCode: 'HDFC0001234',
        panNumber: `ABCDE${Math.floor(1000 + Math.random() * 8999)}F`,
      },
    });

    empIdToUuid.set(u.empId, emp.id);
    empIdToUserId.set(u.empId, user.id);

    // Salary structure
    const hra = Math.round(u.basic * 0.4);
    const conv = 1600;
    const med = 1250;
    const special = Math.round(u.basic * 0.15);
    const gross = u.basic + hra + conv + med + special;
    const pf = Math.round(u.basic * 0.12);
    const pt = 200;
    await prisma.salaryStructure.create({
      data: {
        employeeId: emp.id,
        basicSalary: u.basic,
        hra,
        conveyanceAllowance: conv,
        medicalAllowance: med,
        specialAllowance: special,
        pfEmployee: pf,
        professionalTax: pt,
        grossSalary: gross,
        netSalary: gross - pf - pt,
      },
    });

    // Leave Balances for current year
    const year = new Date().getFullYear();
    for (const [, lt] of leaveTypeMap) {
      await prisma.leaveBalance.create({
        data: {
          employeeId: emp.id,
          leaveTypeId: lt.id,
          year,
          allocated: lt.quota,
          used: 0,
          pending: 0,
        },
      });
    }
  }

  // Link reporting managers & department heads
  for (const u of seedUsers) {
    if (u.managerEmpId) {
      const id = empIdToUuid.get(u.empId);
      const mgrId = empIdToUuid.get(u.managerEmpId);
      if (id && mgrId) {
        await prisma.employee.update({ where: { id }, data: { reportingManagerId: mgrId } });
      }
    }
  }
  await prisma.department.update({ where: { code: 'ENG' }, data: { headId: empIdToUuid.get('EMP-0006') } });
  await prisma.department.update({ where: { code: 'HR' }, data: { headId: empIdToUuid.get('EMP-0003') } });
  await prisma.department.update({ where: { code: 'SALES' }, data: { headId: empIdToUuid.get('EMP-0007') } });

  // 7. Seed Attendance records (past 7 weekdays)
  const today = new Date();
  for (let offset = 1; offset <= 10; offset++) {
    const d = new Date(today);
    d.setDate(d.getDate() - offset);
    if (d.getDay() === 0 || d.getDay() === 6) continue;
    const dateOnly = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));

    for (const u of seedUsers) {
      const empUuid = empIdToUuid.get(u.empId)!;
      const isLate = u.empId === 'EMP-0012' || (offset % 4 === 0 && u.empId === 'EMP-0017');
      const ci = new Date(dateOnly);
      ci.setUTCHours(isLate ? 4 : 3, isLate ? 45 : 55, 0); // ~9:25-10:15 IST
      const co = new Date(dateOnly);
      co.setUTCHours(13, 15, 0);

      await prisma.attendance.upsert({
        where: { employeeId_date: { employeeId: empUuid, date: dateOnly } },
        update: {},
        create: {
          employeeId: empUuid,
          date: dateOnly,
          checkIn: ci,
          checkOut: co,
          breakMinutes: 60,
          totalWorkingMinutes: 500,
          overtimeMinutes: offset === 2 && u.empId === 'EMP-0011' ? 60 : 0,
          isLate,
          lateMinutes: isLate ? 20 : 0,
          status: u.branch === remoteBranch.id ? 'WFH' : isLate ? 'LATE' : 'PRESENT',
          workMode: u.branch === remoteBranch.id ? 'REMOTE' : 'ONSITE',
        },
      });
    }
  }

  // 8. Seed Leave Requests
  const existingLeaves = await prisma.leaveRequest.count();
  if (existingLeaves === 0) {
    const cl = leaveTypeMap.get('CL')!;
    const sl = leaveTypeMap.get('SL')!;
    const el = leaveTypeMap.get('EL')!;
    const nextWeek = new Date(today);
    nextWeek.setDate(nextWeek.getDate() + 5);
    const nextWeekEnd = new Date(nextWeek);
    nextWeekEnd.setDate(nextWeekEnd.getDate() + 1);

    await prisma.leaveRequest.createMany({
      data: [
        {
          employeeId: empIdToUuid.get('EMP-0011')!,
          leaveTypeId: cl.id,
          startDate: nextWeek,
          endDate: nextWeekEnd,
          totalDays: 2,
          reason: 'Family function out of town',
          status: 'PENDING',
        },
        {
          employeeId: empIdToUuid.get('EMP-0015')!,
          leaveTypeId: el.id,
          startDate: nextWeek,
          endDate: nextWeekEnd,
          totalDays: 2,
          reason: 'Planned annual vacation',
          status: 'MANAGER_APPROVED',
          managerApproverId: empIdToUserId.get('EMP-0009')!,
          managerApprovedAt: new Date(),
          managerComment: 'Approved, sprint deliverables are covered.',
        },
        {
          employeeId: empIdToUuid.get('EMP-0012')!,
          leaveTypeId: sl.id,
          startDate: new Date(today.getFullYear(), today.getMonth(), Math.max(1, today.getDate() - 3)),
          endDate: new Date(today.getFullYear(), today.getMonth(), Math.max(1, today.getDate() - 3)),
          totalDays: 1,
          reason: 'Seasonal fever and rest',
          status: 'APPROVED',
          hrApproverId: empIdToUserId.get('EMP-0003')!,
          hrApprovedAt: new Date(),
        },
      ],
    });
  }

  // 9. Seed Holidays
  const holidayCount = await prisma.holiday.count();
  if (holidayCount === 0) {
    const yr = today.getFullYear();
    await prisma.holiday.createMany({
      data: [
        { name: 'New Year Day', date: new Date(Date.UTC(yr, 0, 1)), type: 'PUBLIC' },
        { name: 'Republic Day', date: new Date(Date.UTC(yr, 0, 26)), type: 'PUBLIC' },
        { name: 'Independence Day', date: new Date(Date.UTC(yr, 7, 15)), type: 'PUBLIC' },
        { name: 'Gandhi Jayanti', date: new Date(Date.UTC(yr, 9, 2)), type: 'PUBLIC' },
        { name: 'Christmas Day', date: new Date(Date.UTC(yr, 11, 25)), type: 'PUBLIC' },
        { name: 'Annual Company Offsite', date: new Date(Date.UTC(yr, 11, 18)), type: 'COMPANY' },
      ],
    });
  }

  // 10. Seed Sample Payroll Run (Previous Month)
  const prevMonthDate = new Date(today.getFullYear(), today.getMonth() - 1, 1);
  const pMonth = prevMonthDate.getMonth() + 1;
  const pYear = prevMonthDate.getFullYear();
  const existingRun = await prisma.payrollRun.findUnique({ where: { month_year: { month: pMonth, year: pYear } } });
  if (!existingRun) {
    const structures = await prisma.salaryStructure.findMany({ include: { employee: true } });
    const totalGross = structures.reduce((s, st) => s + st.grossSalary, 0);
    const totalDeductions = structures.reduce((s, st) => s + (st.pfEmployee + st.professionalTax), 0);
    const totalNet = structures.reduce((s, st) => s + st.netSalary, 0);

    const run = await prisma.payrollRun.create({
      data: {
        month: pMonth,
        year: pYear,
        periodStart: new Date(Date.UTC(pYear, pMonth - 1, 1)),
        periodEnd: new Date(Date.UTC(pYear, pMonth, 0)),
        status: 'PAID',
        totalEmployees: structures.length,
        totalGross,
        totalDeductions,
        totalNet,
        preparedById: empIdToUserId.get('EMP-0003')!,
        approvedById: empIdToUserId.get('EMP-0002')!,
        approvedAt: new Date(),
        finalizedAt: new Date(),
      },
    });

    await prisma.payslip.createMany({
      data: structures.map((st) => ({
        payrollRunId: run.id,
        employeeId: st.employeeId,
        payslipNumber: `PS-${pYear}${String(pMonth).padStart(2, '0')}-${st.employee.employeeId}`,
        month: pMonth,
        year: pYear,
        workingDays: 22,
        presentDays: 22,
        basicSalary: st.basicSalary,
        hra: st.hra,
        allowances: st.conveyanceAllowance + st.medicalAllowance + st.specialAllowance,
        grossEarnings: st.grossSalary,
        pfDeduction: st.pfEmployee,
        professionalTax: st.professionalTax,
        totalDeductions: st.pfEmployee + st.professionalTax,
        netSalary: st.netSalary,
        paymentStatus: 'PAID',
        paymentDate: new Date(),
      })),
    });
  }

  // 11. Seed Recruitment Jobs & Candidates
  const jobCount = await prisma.jobOpening.count();
  if (jobCount === 0) {
    const job1 = await prisma.jobOpening.create({
      data: {
        title: 'Senior Full-Stack Engineer (React & Node)',
        code: 'JOB-0001',
        departmentId: deptMap.get('ENG')!,
        branchId: hqBranch.id,
        hiringManagerId: empIdToUuid.get('EMP-0006')!,
        description: 'Build scalable SaaS enterprise modules across TypeScript, React, Node.js, and PostgreSQL.',
        requirements: '4+ years with React, TypeScript, Node.js, PostgreSQL/Prisma, and REST APIs.',
        experienceMin: 4,
        experienceMax: 7,
        salaryMin: 1800000,
        salaryMax: 2800000,
        openingsCount: 2,
        status: 'OPEN',
      },
    });
    const job2 = await prisma.jobOpening.create({
      data: {
        title: 'Enterprise Account Executive',
        code: 'JOB-0002',
        departmentId: deptMap.get('SALES')!,
        branchId: mumbaiBranch.id,
        hiringManagerId: empIdToUuid.get('EMP-0007')!,
        description: 'Own mid-market and enterprise SaaS sales cycles across India.',
        requirements: '3+ years B2B SaaS closing experience.',
        experienceMin: 3,
        experienceMax: 6,
        salaryMin: 1400000,
        salaryMax: 2200000,
        openingsCount: 1,
        status: 'OPEN',
      },
    });

    const cand1 = await prisma.candidate.create({
      data: {
        jobOpeningId: job1.id,
        firstName: 'Devansh',
        lastName: 'Trivedi',
        email: 'devansh.trivedi@example.com',
        phone: '+91 9811223344',
        skills: ['React', 'TypeScript', 'Node.js', 'PostgreSQL'],
        experienceYears: 5,
        currentCompany: 'FinStack Labs',
        expectedSalary: 2400000,
        source: 'LINKEDIN',
        stage: 'TECHNICAL_ROUND',
        rating: 4,
      },
    });
    await prisma.candidate.createMany({
      data: [
        {
          jobOpeningId: job1.id,
          firstName: 'Shruti',
          lastName: 'Agarwal',
          email: 'shruti.a@example.com',
          skills: ['React', 'Next.js', 'Prisma'],
          experienceYears: 4.5,
          source: 'REFERRAL',
          stage: 'SHORTLISTED',
          rating: 5,
        },
        {
          jobOpeningId: job2.id,
          firstName: 'Karan',
          lastName: 'Malik',
          email: 'karan.malik@example.com',
          skills: ['B2B SaaS', 'Enterprise Sales', 'CRM'],
          experienceYears: 4,
          source: 'JOB_BOARD',
          stage: 'HR_ROUND',
          rating: 4,
        },
      ],
    });

    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(15, 0, 0, 0);
    await prisma.interview.create({
      data: {
        candidateId: cand1.id,
        jobOpeningId: job1.id,
        interviewerId: empIdToUuid.get('EMP-0008')!,
        roundName: 'System Design & Architecture',
        scheduledAt: tomorrow,
        durationMinutes: 60,
        meetingLink: 'https://meet.pulsehr.io/eng-round-1',
      },
    });
  }

  // 12. Onboarding Checklist for newest hire
  const existingOb = await prisma.onboardingChecklist.count();
  if (existingOb === 0) {
    await prisma.onboardingChecklist.create({
      data: {
        employeeId: empIdToUuid.get('EMP-0020')!,
        status: 'IN_PROGRESS',
        tasks: {
          create: [
            { title: 'Complete employee personal & tax profile', category: 'ACCOUNT', isCompleted: true, completedAt: new Date(), sortOrder: 1 },
            { title: 'Upload PAN, Aadhaar & degree certificates', category: 'DOCUMENTS', isCompleted: false, sortOrder: 2 },
            { title: 'Sign NDA & Information Security Policy', category: 'POLICY', isCompleted: true, completedAt: new Date(), sortOrder: 3 },
            { title: 'Assign MacBook Pro & access badge', category: 'ASSETS', isCompleted: false, sortOrder: 4 },
          ],
        },
      },
    });
  }

  // 13. Announcements, Tasks, Assets, Training, Goals
  if ((await prisma.announcement.count()) === 0) {
    await prisma.announcement.createMany({
      data: [
        {
          title: 'Q4 Performance Appraisal Cycle Now Open',
          content: 'All employees are requested to complete their self-assessments by the 20th of this month. Managers will follow up with 1:1 review meetings.',
          category: 'HR_UPDATE',
          isPinned: true,
          authorId: empIdToUuid.get('EMP-0003')!,
        },
        {
          title: 'Annual Company Offsite — Goa Retreat',
          content: 'Save the date! Our annual all-hands retreat will be held on December 18th. Travel preferences survey will be shared shortly.',
          category: 'EVENT',
          isPinned: false,
          authorId: empIdToUuid.get('EMP-0002')!,
        },
        {
          title: 'Updated Hybrid Work & Security Policy',
          content: 'Please review the refreshed hybrid attendance guidelines and endpoint security policy in the Documents module.',
          category: 'POLICY',
          authorId: empIdToUuid.get('EMP-0003')!,
        },
      ],
    });
  }

  if ((await prisma.task.count()) === 0) {
    await prisma.task.createMany({
      data: [
        {
          title: 'Complete Q4 API Security Audit',
          description: 'Review RBAC endpoints and rate limiting thresholds before production release.',
          assignedToId: empIdToUuid.get('EMP-0011')!,
          assignedById: empIdToUuid.get('EMP-0008')!,
          departmentId: deptMap.get('ENG')!,
          priority: 'HIGH',
          status: 'IN_PROGRESS',
          dueDate: new Date(today.getTime() + 4 * 86400000),
        },
        {
          title: 'Finalize Design System Tokens for Mobile View',
          description: 'Ensure responsive breakpoints across tablet and mobile viewports.',
          assignedToId: empIdToUuid.get('EMP-0015')!,
          assignedById: empIdToUuid.get('EMP-0009')!,
          departmentId: deptMap.get('PROD')!,
          priority: 'MEDIUM',
          status: 'TODO',
          dueDate: new Date(today.getTime() + 6 * 86400000),
        },
        {
          title: 'Prepare December Payroll Verification Sheet',
          description: 'Verify new hire bank details and attendance corrections.',
          assignedToId: empIdToUuid.get('EMP-0004')!,
          assignedById: empIdToUuid.get('EMP-0003')!,
          departmentId: deptMap.get('HR')!,
          priority: 'URGENT',
          status: 'REVIEW',
          dueDate: new Date(today.getTime() + 2 * 86400000),
        },
      ],
    });
  }

  if ((await prisma.asset.count()) === 0) {
    await prisma.asset.createMany({
      data: [
        {
          assetCode: 'AST-0001',
          name: 'MacBook Pro 14" M3',
          category: 'LAPTOP',
          serialNumber: 'C02YM293JGH5',
          brand: 'Apple',
          model: 'MacBook Pro 14',
          condition: 'NEW',
          status: 'ASSIGNED',
          assignedToId: empIdToUuid.get('EMP-0011')!,
          assignedDate: new Date(),
        },
        {
          assetCode: 'AST-0002',
          name: 'Dell UltraSharp 27" 4K',
          category: 'MONITOR',
          serialNumber: 'DL27U4K9981',
          brand: 'Dell',
          model: 'U2723QE',
          condition: 'GOOD',
          status: 'ASSIGNED',
          assignedToId: empIdToUuid.get('EMP-0015')!,
          assignedDate: new Date(),
        },
        {
          assetCode: 'AST-0003',
          name: 'ThinkPad X1 Carbon Gen 11',
          category: 'LAPTOP',
          serialNumber: 'PF4X1C00291',
          brand: 'Lenovo',
          model: 'X1 Carbon',
          condition: 'NEW',
          status: 'AVAILABLE',
        },
      ],
    });
  }

  if ((await prisma.trainingCourse.count()) === 0) {
    const c1 = await prisma.trainingCourse.create({
      data: {
        title: 'Information Security & Data Privacy (ISO 27001)',
        code: 'TRN-001',
        category: 'Compliance',
        instructor: 'Security Operations Team',
        durationHours: 2.5,
        isMandatory: true,
        description: 'Annual mandatory training on handling employee PII, phishing defense, and secure workflows.',
      },
    });
    const c2 = await prisma.trainingCourse.create({
      data: {
        title: 'Effective People Management & Coaching',
        code: 'TRN-002',
        category: 'Leadership',
        instructor: 'Neha Kapoor',
        durationHours: 4,
        isMandatory: false,
        description: 'Best practices for 1:1s, structured performance reviews, and team growth.',
      },
    });

    await prisma.trainingEnrollment.createMany({
      data: [
        { courseId: c1.id, employeeId: empIdToUuid.get('EMP-0011')!, status: 'COMPLETED', progressPercent: 100, completedAt: new Date(), score: 96 },
        { courseId: c1.id, employeeId: empIdToUuid.get('EMP-0012')!, status: 'IN_PROGRESS', progressPercent: 60, dueDate: new Date(today.getTime() + 7 * 86400000) },
        { courseId: c2.id, employeeId: empIdToUuid.get('EMP-0008')!, status: 'ASSIGNED', progressPercent: 0, dueDate: new Date(today.getTime() + 14 * 86400000) },
      ],
    });
  }

  if ((await prisma.goal.count()) === 0) {
    await prisma.goal.createMany({
      data: [
        {
          employeeId: empIdToUuid.get('EMP-0011')!,
          title: 'Reduce API p95 latency below 120ms',
          kpiMetric: 'p95 Response Time',
          targetValue: '< 120ms',
          currentValue: '135ms',
          progressPercent: 75,
          weightage: 40,
          status: 'IN_PROGRESS',
        },
        {
          employeeId: empIdToUuid.get('EMP-0015')!,
          title: 'Launch PulseHR Enterprise Design System v2',
          kpiMetric: 'Component Coverage',
          targetValue: '100%',
          currentValue: '90%',
          progressPercent: 90,
          weightage: 50,
          status: 'IN_PROGRESS',
        },
      ],
    });
  }

  console.log('Seed completed successfully! (20 users across 7 roles created)');
}

main()
  .catch((e) => {
    console.error('Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
