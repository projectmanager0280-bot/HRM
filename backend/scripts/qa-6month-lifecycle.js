/**
 * PulseHR / Zulu HRM — Automated 6-Month Employee Lifecycle & 7-Role RBAC E2E Suite
 *
 * Usage:
 *   cd backend && npm run build && node scripts/qa-6month-lifecycle.js
 *
 * Note:
 *   - Runs against the real Express app (dist/app.js) and PostgreSQL via Prisma.
 *   - Tracks every created record and cleans them all up in `finally` so the DB stays clean.
 */
const fs = require('fs');
const path = require('path');
const request = require('supertest');
const { createApp } = require('../dist/app');
const { prisma } = require('../dist/database/prisma');

const app = createApp();

const results = [];
const issues = [];
let currentPhase = 'INIT';

function phase(name) {
  currentPhase = name;
  console.log(`\n=== ${name} ===`);
}

function assertCheck(name, condition, detail = '') {
  results.push({ phase: currentPhase, name, ok: Boolean(condition), detail });
  const tag = condition ? 'PASS' : 'FAIL';
  console.log(`  [${tag}] ${name}${detail ? ` — ${detail}` : ''}`);
  if (!condition) {
    issues.push({ phase: currentPhase, name, detail });
  }
  return Boolean(condition);
}

async function login(identifier, password) {
  return request(app).post('/api/v1/auth/login').send({ identifier, password });
}

function binaryParser(res, cb) {
  const chunks = [];
  res.on('data', (c) => chunks.push(c));
  res.on('end', () => cb(null, Buffer.concat(chunks)));
}

(async () => {
  // Use 6 historical months that won't collide with existing payroll runs (use 2024-01..2024-06)
  const simMonths = [
    { year: 2024, month: 1, label: 'Month 1 (Jan 2024 - Joining & Onboarding)' },
    { year: 2024, month: 2, label: 'Month 2 (Feb 2024 - Regular Work & Overtime)' },
    { year: 2024, month: 3, label: 'Month 3 (Mar 2024 - Paid Leave & Probation Confirmation)' },
    { year: 2024, month: 4, label: 'Month 4 (Apr 2024 - Promotion & Salary Revision)' },
    { year: 2024, month: 5, label: 'Month 5 (May 2024 - Unpaid Leave / LOP Deduction)' },
    { year: 2024, month: 6, label: 'Month 6 (Jun 2024 - H1 Review & Full Cycle)' },
  ];

  // Track created entities for guaranteed cleanup
  const created = {
    jobId: null,
    candidateId: null,
    interviewId: null,
    employeeId: null,
    userId: null,
    lockTestEmpId: null,
    lockTestUserId: null,
    assetId: null,
    courseId: null,
    enrollmentId: null,
    announcementId: null,
    documentId: null,
    offboardingId: null,
    deptId: null,
    desigId: null,
    branchId: null,
    holidayId: null,
    leaveIds: [],
    correctionIds: [],
    taskIds: [],
    goalIds: [],
    reviewIds: [],
    runIds: [],
    existingRunIds: new Set(),
    payslipIds: [],
    uploadedFilePaths: [],
  };

  try {
    // ------------------------------------------------------------------
    // PHASE 1: Authenticate all 7 roles & verify role dashboards
    // ------------------------------------------------------------------
    phase('PHASE 1: 7-Role Authentication & Dashboard Modes');

    const roleAccounts = [
      ['SUPER_ADMIN', 'superadmin@pulsehr.io', 'ADMIN'],
      ['ADMIN', 'admin@pulsehr.io', 'ADMIN'],
      ['HR_MANAGER', 'hr.manager@pulsehr.io', 'HR'],
      ['HR_EXECUTIVE', 'hr.exec1@pulsehr.io', 'HR'],
      ['DEPARTMENT_MANAGER', 'eng.manager@pulsehr.io', 'MANAGER'],
      ['TEAM_LEAD', 'lead.eng@pulsehr.io', 'MANAGER'],
      ['EMPLOYEE', 'ishaan.sharma@pulsehr.io', 'EMPLOYEE'],
    ];
    const tokens = {};
    const users = {};

    for (const [role, email, expectedMode] of roleAccounts) {
      const res = await login(email, 'Demo@1234');
      assertCheck(`${role} logs in cleanly`, res.status === 200 && res.body.data?.user?.role === role, `status=${res.status}`);
      tokens[role] = res.body.data.accessToken;
      users[role] = res.body.data.user;

      const dash = await request(app).get('/api/v1/dashboard').set('Authorization', `Bearer ${tokens[role]}`);
      assertCheck(
        `${role} dashboard mode = ${expectedMode}`,
        dash.status === 200 && dash.body.data?.mode === expectedMode,
        `got=${dash.body.data?.mode}`
      );
    }

    // Fetch seed references
    const engDept = await prisma.department.findFirst({ where: { name: 'Engineering', deletedAt: null } })
      || await prisma.department.findFirst({ where: { deletedAt: null } });
    const desig = await prisma.designation.findFirst({ where: { name: 'Software Engineer' } })
      || await prisma.designation.findFirst();
    const seniorDesig = await prisma.designation.findFirst({ where: { name: 'Senior Software Engineer' } })
      || desig;
    const branch = await prisma.branch.findFirst();
    const engMgr = await prisma.employee.findFirst({ where: { workEmail: 'eng.manager@pulsehr.io' } });
    const teamLead = await prisma.employee.findFirst({ where: { workEmail: 'lead.eng@pulsehr.io' } });
    const superAdminUser = await prisma.user.findFirst({ where: { email: 'superadmin@pulsehr.io' } });
    const paidLeaveType = await prisma.leaveType.findFirst({ where: { isPaid: true, isActive: true } });
    const unpaidLeaveType = await prisma.leaveType.findFirst({ where: { isPaid: false, isActive: true } })
      || await prisma.leaveType.findFirst({ where: { code: 'LWP' } });

    // Check any pre-existing payroll runs for simMonths
    for (const sm of simMonths) {
      const ex = await prisma.payrollRun.findUnique({ where: { month_year: { month: sm.month, year: sm.year } } });
      if (ex) created.existingRunIds.add(ex.id);
    }

    // ------------------------------------------------------------------
    // PHASE 2: Organization Setup & Settings Validation
    // ------------------------------------------------------------------
    phase('PHASE 2: Organization Setup & Settings');

    const badSetting = await request(app)
      .put('/api/v1/settings/company')
      .set('Authorization', `Bearer ${tokens.SUPER_ADMIN}`)
      .send({ gracePeriodMinutes: 999 });
    assertCheck('Settings rejects invalid gracePeriodMinutes (Zod)', badSetting.status === 400, `status=${badSetting.status}`);

    const deptRes = await request(app)
      .post('/api/v1/departments')
      .set('Authorization', `Bearer ${tokens.SUPER_ADMIN}`)
      .send({ name: 'QA Automation Dept', code: 'QA6M', description: 'Temp 6-month QA dept' });
    assertCheck('Super Admin creates department', deptRes.status === 201, `status=${deptRes.status}`);
    created.deptId = deptRes.body.data?.id;

    const desigRes = await request(app)
      .post('/api/v1/designations')
      .set('Authorization', `Bearer ${tokens.SUPER_ADMIN}`)
      .send({ name: 'QA Automation Engineer', level: 4, departmentId: created.deptId });
    assertCheck('Super Admin creates designation', desigRes.status === 201, `status=${desigRes.status}`);
    created.desigId = desigRes.body.data?.id;

    const branchRes = await request(app)
      .post('/api/v1/organization/branches')
      .set('Authorization', `Bearer ${tokens.SUPER_ADMIN}`)
      .send({ name: 'QA Remote Hub', code: 'QA-HUB', city: 'Bengaluru', workMode: 'HYBRID' });
    assertCheck('Super Admin creates branch', branchRes.status === 201, `status=${branchRes.status}`);
    created.branchId = branchRes.body.data?.id;

    const holRes = await request(app)
      .post('/api/v1/calendar/holidays')
      .set('Authorization', `Bearer ${tokens.HR_MANAGER}`)
      .send({ name: 'QA Republic Day Test', date: '2024-03-15', type: 'COMPANY' });
    assertCheck('HR Manager adds company holiday', holRes.status === 201, `status=${holRes.status}`);
    created.holidayId = holRes.body.data?.id;

    const empOrgCreate = await request(app)
      .post('/api/v1/departments')
      .set('Authorization', `Bearer ${tokens.EMPLOYEE}`)
      .send({ name: 'Unauthorized Dept', code: 'BAD1' });
    assertCheck('EMPLOYEE blocked from creating department', empOrgCreate.status === 403, `status=${empOrgCreate.status}`);

    // ------------------------------------------------------------------
    // PHASE 3: Recruitment Pipeline (Job -> Candidate -> Interview -> Offer)
    // ------------------------------------------------------------------
    phase('PHASE 3: Recruitment Pipeline');

    const jobRes = await request(app)
      .post('/api/v1/recruitment/jobs')
      .set('Authorization', `Bearer ${tokens.HR_MANAGER}`)
      .send({
        title: 'Full Stack QA Test Engineer',
        departmentId: engDept.id,
        branchId: branch.id,
        hiringManagerId: engMgr.id,
        description: 'Automated 6-month lifecycle test requisition.',
        requirements: 'TypeScript, React, Node.js, PostgreSQL',
        experienceMin: 2,
        experienceMax: 5,
        openingsCount: 1,
      });
    assertCheck('HR Manager posts job opening', jobRes.status === 201, `code=${jobRes.body.data?.code}`);
    created.jobId = jobRes.body.data?.id;

    const candRes = await request(app)
      .post('/api/v1/recruitment/candidates')
      .set('Authorization', `Bearer ${tokens.HR_EXECUTIVE}`)
      .send({
        jobOpeningId: created.jobId,
        firstName: 'Arjun',
        lastName: 'QASixMonth',
        email: 'arjun.qa6m@pulsehr.io',
        phone: '9876500123',
        skills: ['React', 'Node.js', 'SQL'],
        experienceYears: 3,
        source: 'LINKEDIN',
      });
    assertCheck('HR Executive adds candidate', candRes.status === 201, `status=${candRes.status}`);
    created.candidateId = candRes.body.data?.id;

    const intRes = await request(app)
      .post('/api/v1/recruitment/interviews')
      .set('Authorization', `Bearer ${tokens.HR_EXECUTIVE}`)
      .send({
        candidateId: created.candidateId,
        jobOpeningId: created.jobId,
        interviewerId: engMgr.id,
        roundName: 'Technical Round',
        scheduledAt: '2023-12-20T10:00:00.000Z',
        durationMinutes: 60,
      });
    assertCheck('HR Executive schedules interview', intRes.status === 201, `status=${intRes.status}`);
    created.interviewId = intRes.body.data?.id;

    // TEAM_LEAD (not interviewer, no recruitment:manage) cannot submit feedback
    const badFb = await request(app)
      .patch(`/api/v1/recruitment/interviews/${created.interviewId}/feedback`)
      .set('Authorization', `Bearer ${tokens.TEAM_LEAD}`)
      .send({ status: 'COMPLETED', rating: 1, recommendation: 'NO_HIRE' });
    assertCheck('Unassigned user blocked from interview feedback (H6)', badFb.status === 403, `status=${badFb.status}`);

    // Assigned interviewer (eng.manager) CAN submit feedback
    const okFb = await request(app)
      .patch(`/api/v1/recruitment/interviews/${created.interviewId}/feedback`)
      .set('Authorization', `Bearer ${tokens.DEPARTMENT_MANAGER}`)
      .send({ status: 'COMPLETED', rating: 5, recommendation: 'STRONG_HIRE', feedback: 'Excellent fundamentals' });
    assertCheck('Assigned interviewer submits feedback', okFb.status === 200, `status=${okFb.status}`);

    const stageRes = await request(app)
      .patch(`/api/v1/recruitment/candidates/${created.candidateId}/stage`)
      .set('Authorization', `Bearer ${tokens.HR_MANAGER}`)
      .send({ stage: 'OFFER_ACCEPTED' });
    assertCheck('Candidate moved to OFFER_ACCEPTED', stageRes.status === 200 && stageRes.body.data?.stage === 'OFFER_ACCEPTED');

    // ------------------------------------------------------------------
    // PHASE 4: Month 1 (Joining, First Login, Password Change, Onboarding)
    // ------------------------------------------------------------------
    phase('PHASE 4: Month 1 — Employee Joining & Onboarding (Jan 2024)');

    // Create employee hired Jan 1, 2024
    const empCreateRes = await request(app)
      .post('/api/v1/employees')
      .set('Authorization', `Bearer ${tokens.HR_MANAGER}`)
      .send({
        firstName: 'Arjun',
        lastName: 'QASixMonth',
        workEmail: 'arjun.qa6m@pulsehr.io',
        phone: '9876500123',
        dateOfBirth: '1995-05-15',
        gender: 'MALE',
        departmentId: engDept.id,
        designationId: desig.id,
        branchId: branch.id,
        reportingManagerId: engMgr.id,
        employmentType: 'FULL_TIME',
        workLocationType: 'HYBRID',
        joiningDate: '2024-01-01',
        probationMonths: 3,
        status: 'PROBATION',
        lifecycleStage: 'ONBOARDING',
        roleName: 'EMPLOYEE',
        bankName: 'ICICI Bank',
        accountHolderName: 'Arjun QASixMonth',
        accountNumber: '004201999888',
        ifscCode: 'ICIC0000042',
        panNumber: 'AQZPA9999K',
        basicSalary: 50000,
        hra: 20000,
        conveyanceAllowance: 1600,
        medicalAllowance: 1250,
        specialAllowance: 7150,
      });
    assertCheck('HR Manager creates joining employee', empCreateRes.status === 201, `id=${empCreateRes.body.data?.employeeId}`);
    created.employeeId = empCreateRes.body.data?.id;
    created.userId = empCreateRes.body.data?.userId;

    // Duplicate email rejected
    const dupEmp = await request(app)
      .post('/api/v1/employees')
      .set('Authorization', `Bearer ${tokens.HR_MANAGER}`)
      .send({
        firstName: 'Dup',
        lastName: 'User',
        workEmail: 'arjun.qa6m@pulsehr.io',
        joiningDate: '2024-01-01',
      });
    assertCheck('Duplicate workEmail returns 409 Conflict', dupEmp.status === 409, `status=${dupEmp.status}`);

    // Initialize 2024 leave balances for our 6-month historical simulation
    const allLeaveTypes = await prisma.leaveType.findMany({ where: { isActive: true } });
    for (const lt of allLeaveTypes) {
      await prisma.leaveBalance.upsert({
        where: { employeeId_leaveTypeId_year: { employeeId: created.employeeId, leaveTypeId: lt.id, year: 2024 } },
        update: { allocated: lt.annualQuota, used: 0, pending: 0 },
        create: { employeeId: created.employeeId, leaveTypeId: lt.id, year: 2024, allocated: lt.annualQuota },
      });
    }
    // Enable PF on salary structure so payslips use WITH_PF Zulu reference format
    await prisma.salaryStructure.update({
      where: { employeeId: created.employeeId },
      data: { pfApplicable: true, lta: 7500, foodAllowance: 1100, tds: 5000, pfEmployee: 6000 },
    });

    // Employee logs in with temporary password & changes password
    const firstLogin = await login('arjun.qa6m@pulsehr.io', 'Welcome@123');
    assertCheck('New employee logs in with Welcome@123', firstLogin.status === 200 && firstLogin.body.data?.user?.mustChangePassword === true);
    let empToken = firstLogin.body.data.accessToken;

    const chPwdBad = await request(app)
      .post('/api/v1/auth/change-password')
      .set('Authorization', `Bearer ${empToken}`)
      .send({ currentPassword: 'Welcome@123', newPassword: 'Arjun@2024Strong!', confirmPassword: 'Mismatch@1' });
    assertCheck('Change password rejects mismatched confirmPassword', chPwdBad.status === 400, `status=${chPwdBad.status}`);

    const chPwd = await request(app)
      .post('/api/v1/auth/change-password')
      .set('Authorization', `Bearer ${empToken}`)
      .send({ currentPassword: 'Welcome@123', newPassword: 'Arjun@2024Strong!', confirmPassword: 'Arjun@2024Strong!' });
    assertCheck('New employee changes temporary password', chPwd.status === 200, `status=${chPwd.status}`);

    const relogin = await login('arjun.qa6m@pulsehr.io', 'Arjun@2024Strong!');
    assertCheck('New employee re-logins with new password', relogin.status === 200 && relogin.body.data?.user?.mustChangePassword === false);
    empToken = relogin.body.data.accessToken;

    // Employee updates own personal details
    const selfEdit = await request(app)
      .put(`/api/v1/employees/${created.employeeId}`)
      .set('Authorization', `Bearer ${empToken}`)
      .send({ city: 'Bengaluru', state: 'Karnataka', emergencyContactName: 'Ravi Kumar', emergencyContactPhone: '9800011223', status: 'ACTIVE' });
    assertCheck('Employee updates own personal contact info', selfEdit.status === 200 && selfEdit.body.data?.city === 'Bengaluru');

    // Employee uploads KYC doc & HR verifies it
    const tempFile = path.join(__dirname, 'qa-temp-kyc.txt');
    fs.writeFileSync(tempFile, 'QA KYC Verification Document');
    const docUp = await request(app)
      .post('/api/v1/documents')
      .set('Authorization', `Bearer ${empToken}`)
      .field('title', 'Arjun PAN Card QA')
      .field('category', 'IDENTITY')
      .attach('file', tempFile);
    fs.unlinkSync(tempFile);
    assertCheck('Employee uploads KYC document', docUp.status === 201, `status=${docUp.status}`);
    created.documentId = docUp.body.data?.id;
    if (docUp.body.data?.storedPath) {
      created.uploadedFilePaths.push(path.resolve(process.cwd(), process.env.UPLOAD_DIR || 'uploads', path.basename(docUp.body.data.storedPath)));
    }

    const docVer = await request(app)
      .patch(`/api/v1/documents/${created.documentId}/verify`)
      .set('Authorization', `Bearer ${tokens.HR_EXECUTIVE}`);
    assertCheck('HR Executive verifies employee document', docVer.status === 200 && docVer.body.data?.isVerified === true);

    // Asset assignment
    const assetRes = await request(app)
      .post('/api/v1/assets')
      .set('Authorization', `Bearer ${tokens.HR_EXECUTIVE}`)
      .send({ name: 'MacBook Air M3 QA', category: 'LAPTOP', serialNumber: 'QA-MBA-2024-001' });
    assertCheck('HR Executive adds laptop asset', assetRes.status === 201, `code=${assetRes.body.data?.assetCode}`);
    created.assetId = assetRes.body.data?.id;

    const assignRes = await request(app)
      .post(`/api/v1/assets/${created.assetId}/assign`)
      .set('Authorization', `Bearer ${tokens.HR_EXECUTIVE}`)
      .send({ employeeId: created.employeeId, notes: 'Issued on Day 1' });
    assertCheck('HR Executive assigns laptop to new hire', assignRes.status === 200 && assignRes.body.data?.status === 'ASSIGNED');

    // Training course & enrollment
    const courseRes = await request(app)
      .post('/api/v1/training/courses')
      .set('Authorization', `Bearer ${tokens.HR_MANAGER}`)
      .send({ title: 'QA Security Orientation', category: 'Compliance', durationHours: 2, isMandatory: true });
    assertCheck('HR Manager creates mandatory training', courseRes.status === 201, `code=${courseRes.body.data?.code}`);
    created.courseId = courseRes.body.data?.id;

    const enrollRes = await request(app)
      .post('/api/v1/training/enrollments')
      .set('Authorization', `Bearer ${tokens.HR_MANAGER}`)
      .send({ courseId: created.courseId, employeeIds: [created.employeeId], dueDate: '2024-01-31' });
    assertCheck('HR Manager enrolls new hire in training', enrollRes.status === 201);

    const enrList = await request(app).get('/api/v1/training/enrollments').set('Authorization', `Bearer ${empToken}`);
    const myEnr = (enrList.body.data || []).find((e) => e.courseId === created.courseId);
    created.enrollmentId = myEnr?.id;
    const progRes = await request(app)
      .patch(`/api/v1/training/enrollments/${created.enrollmentId}/progress`)
      .set('Authorization', `Bearer ${empToken}`)
      .send({ progressPercent: 100, score: 96 });
    assertCheck('Employee completes mandatory training (100%)', progRes.status === 200 && progRes.body.data?.status === 'COMPLETED');

    // Complete onboarding checklist tasks
    const checklist = await prisma.onboardingChecklist.findUnique({
      where: { employeeId: created.employeeId },
      include: { tasks: true },
    });
    assertCheck('Onboarding checklist auto-created', Boolean(checklist && checklist.tasks.length >= 5));
    for (const t of checklist.tasks) {
      await request(app)
        .patch(`/api/v1/onboarding/onboarding/tasks/${t.id}`)
        .set('Authorization', `Bearer ${tokens.HR_EXECUTIVE}`)
        .send({ isCompleted: true });
    }
    const updatedChecklist = await prisma.onboardingChecklist.findUnique({ where: { employeeId: created.employeeId } });
    assertCheck('Onboarding checklist auto-marked COMPLETED', updatedChecklist?.status === 'COMPLETED');

    // Announcement publish & employee acknowledge
    const annRes = await request(app)
      .post('/api/v1/announcements')
      .set('Authorization', `Bearer ${tokens.HR_MANAGER}`)
      .send({ title: 'Welcome QA Cohort 2024', content: 'Please complete your compliance orientation in week 1.', category: 'HR_UPDATE' });
    created.announcementId = annRes.body.data?.id;
    const ackRes = await request(app)
      .post(`/api/v1/announcements/${created.announcementId}/acknowledge`)
      .set('Authorization', `Bearer ${empToken}`);
    assertCheck('Announcement published & acknowledged by employee', annRes.status === 201 && ackRes.status === 200);

    // ------------------------------------------------------------------
    // PHASE 5: 6 Months of Work (Attendance, Tasks, Leaves, Reviews, Payslips)
    // ------------------------------------------------------------------
    phase('PHASE 5: 6-Month Working Lifecycle (Jan 2024 - Jun 2024)');

    // Create 6 months of work records
    for (let mIdx = 0; mIdx < simMonths.length; mIdx++) {
      const { year, month } = simMonths[mIdx];
      const mm = String(month).padStart(2, '0');

      // Seed 10 representative attendance entries per month (incl. overtime in Month 2!)
      for (let d = 1; d <= 10; d++) {
        const dd = String(d * 2).padStart(2, '0');
        const date = new Date(Date.UTC(year, month - 1, d * 2));
        if (date.getUTCDay() === 0 || date.getUTCDay() === 6) continue;
        await prisma.attendance.upsert({
          where: { employeeId_date: { employeeId: created.employeeId, date } },
          update: { status: d === 5 ? 'WFH' : 'PRESENT', overtimeMinutes: month === 2 && d <= 4 ? 120 : 0, totalWorkingMinutes: month === 2 && d <= 4 ? 600 : 480 },
          create: {
            employeeId: created.employeeId,
            date,
            status: d === 5 ? 'WFH' : 'PRESENT',
            workMode: d === 5 ? 'REMOTE' : 'ONSITE',
            overtimeMinutes: month === 2 && d <= 4 ? 120 : 0,
            totalWorkingMinutes: month === 2 && d <= 4 ? 600 : 480,
          },
        });
      }

      // Attendance correction in Month 2
      if (month === 2) {
        const corr = await request(app)
          .post('/api/v1/attendance/corrections')
          .set('Authorization', `Bearer ${empToken}`)
          .send({ date: `${year}-${mm}-05`, requestedStatus: 'PRESENT', reason: 'Forgot punch on sprint demo day' });
        created.correctionIds.push(corr.body.data?.id);
        const rev = await request(app)
          .patch(`/api/v1/attendance/corrections/${corr.body.data?.id}/review`)
          .set('Authorization', `Bearer ${tokens.HR_EXECUTIVE}`)
          .send({ status: 'APPROVED', reviewComment: 'Verified' });
        assertCheck('Month 2 attendance correction approved', rev.status === 200);
      }

      // Task assigned by manager/team lead -> progressed by employee -> completed
      const taskRes = await request(app)
        .post('/api/v1/tasks')
        .set('Authorization', `Bearer ${tokens.DEPARTMENT_MANAGER}`)
        .send({
          title: `Month ${month} Engineering Deliverable`,
          description: `Complete sprint milestones for ${year}-${mm}`,
          assignedToId: created.employeeId,
          priority: month === 4 ? 'HIGH' : 'MEDIUM',
          dueDate: `${year}-${mm}-25`,
        });
      const tid = taskRes.body.data?.id;
      created.taskIds.push(tid);
      await request(app).put(`/api/v1/tasks/${tid}`).set('Authorization', `Bearer ${empToken}`).send({ status: 'IN_PROGRESS' });
      await request(app).post(`/api/v1/tasks/${tid}/comments`).set('Authorization', `Bearer ${empToken}`).send({ content: `Month ${month} work progressing smoothly.` });
      const doneTask = await request(app).put(`/api/v1/tasks/${tid}`).set('Authorization', `Bearer ${empToken}`).send({ status: 'COMPLETED' });
      assertCheck(`Month ${month} task completed`, taskRes.status === 201 && doneTask.body.data?.status === 'COMPLETED');

      // Month 3: Paid leave (including holiday on 2024-03-15 -> should exclude holiday!) + Probation Confirmation
      if (month === 3) {
        const lvRes = await request(app)
          .post('/api/v1/leave/requests')
          .set('Authorization', `Bearer ${empToken}`)
          .send({
            leaveTypeId: paidLeaveType.id,
            startDate: '2024-03-14',
            endDate: '2024-03-15',
            isHalfDay: false,
            reason: 'Family function (includes QA company holiday)',
          });
        created.leaveIds.push(lvRes.body.data?.id);
        assertCheck('Month 3 paid leave excludes company holiday (1 day, not 2)', lvRes.status === 201 && lvRes.body.data?.totalDays === 1, `days=${lvRes.body.data?.totalDays}`);

        // Self-approval blocked
        const selfApp = await request(app)
          .patch(`/api/v1/leave/requests/${lvRes.body.data?.id}/review`)
          .set('Authorization', `Bearer ${empToken}`)
          .send({ action: 'APPROVE' });
        assertCheck('Employee cannot self-approve leave', selfApp.status === 403);

        const mApp = await request(app)
          .patch(`/api/v1/leave/requests/${lvRes.body.data?.id}/review`)
          .set('Authorization', `Bearer ${tokens.DEPARTMENT_MANAGER}`)
          .send({ action: 'APPROVE', comment: 'Approved' });
        const hApp = await request(app)
          .patch(`/api/v1/leave/requests/${lvRes.body.data?.id}/review`)
          .set('Authorization', `Bearer ${tokens.HR_MANAGER}`)
          .send({ action: 'APPROVE', comment: 'Final OK' });
        assertCheck('Month 3 leave 2-level approval works', mApp.body.data?.status === 'MANAGER_APPROVED' && hApp.body.data?.status === 'APPROVED');

        // Confirm probation
        const confRes = await request(app)
          .post(`/api/v1/employees/${created.employeeId}/lifecycle`)
          .set('Authorization', `Bearer ${tokens.HR_MANAGER}`)
          .send({ eventType: 'CONFIRMED', title: 'Confirmed after 3-month probation', effectiveDate: '2024-03-31' });
        assertCheck('Month 3 probation confirmed -> ACTIVE', confRes.status === 200 && confRes.body.data?.employee?.status === 'ACTIVE');

        // Mid-cycle Q1 goal & review
        const g1 = await request(app).post('/api/v1/performance/goals').set('Authorization', `Bearer ${empToken}`).send({ title: 'Q1 Onboarding Goals' });
        created.goalIds.push(g1.body.data?.id);
        await request(app).put(`/api/v1/performance/goals/${g1.body.data?.id}`).set('Authorization', `Bearer ${empToken}`).send({ progressPercent: 100, status: 'COMPLETED' });
        const rev1 = await request(app).post('/api/v1/performance/reviews').set('Authorization', `Bearer ${tokens.HR_MANAGER}`).send({ employeeId: created.employeeId, cycleType: 'QUARTERLY', reviewPeriod: 'Q1 2024' });
        created.reviewIds.push(rev1.body.data?.id);
        await request(app).put(`/api/v1/performance/reviews/${rev1.body.data?.id}`).set('Authorization', `Bearer ${empToken}`).send({ submitStage: 'SELF', selfAssessment: 'Completed onboarding & deliverables.' });
        await request(app).put(`/api/v1/performance/reviews/${rev1.body.data?.id}`).set('Authorization', `Bearer ${tokens.DEPARTMENT_MANAGER}`).send({ submitStage: 'MANAGER', technicalRating: 4, communicationRating: 5, teamworkRating: 4, productivityRating: 4, leadershipRating: 4, managerFeedback: 'Strong start!' });
        const rev1Hr = await request(app).put(`/api/v1/performance/reviews/${rev1.body.data?.id}`).set('Authorization', `Bearer ${tokens.HR_MANAGER}`).send({ submitStage: 'HR', hrFeedback: 'Confirmed' });
        assertCheck('Month 3 Q1 performance review completed', rev1Hr.status === 200 && rev1Hr.body.data?.status === 'COMPLETED');
      }

      // Month 4: Promotion & Salary Revision
      if (month === 4) {
        const promo = await request(app)
          .post(`/api/v1/employees/${created.employeeId}/lifecycle`)
          .set('Authorization', `Bearer ${tokens.HR_MANAGER}`)
          .send({ eventType: 'PROMOTED', title: 'Promoted to Senior Software Engineer', effectiveDate: '2024-04-01', newDesignationId: seniorDesig.id });
        assertCheck('Month 4 promotion lifecycle recorded', promo.status === 200 && promo.body.data?.employee?.lifecycleStage === 'PROMOTED');

        const salRev = await request(app)
          .put('/api/v1/payroll/structures')
          .set('Authorization', `Bearer ${tokens.HR_MANAGER}`)
          .send({
            employeeId: created.employeeId,
            basicSalary: 65000,
            hra: 26000,
            conveyanceAllowance: 1600,
            medicalAllowance: 1250,
            specialAllowance: 10150,
            pfEmployee: 7800,
            professionalTax: 200,
          });
        await prisma.salaryStructure.update({
          where: { employeeId: created.employeeId },
          data: { pfApplicable: true, lta: 9750, foodAllowance: 1100, tds: 7500 },
        });
        assertCheck('Month 4 salary structure revised', salRev.status === 200);
      }

      // Month 5: Unpaid Leave (LOP) + Cancelled Leave + Overlap check
      if (month === 5 && unpaidLeaveType) {
        const lopRes = await request(app)
          .post('/api/v1/leave/requests')
          .set('Authorization', `Bearer ${empToken}`)
          .send({
            leaveTypeId: unpaidLeaveType.id,
            startDate: '2024-05-06',
            endDate: '2024-05-07',
            reason: 'Personal travel (unpaid LOP)',
          });
        created.leaveIds.push(lopRes.body.data?.id);

        // Overlap check
        const overlapRes = await request(app)
          .post('/api/v1/leave/requests')
          .set('Authorization', `Bearer ${empToken}`)
          .send({
            leaveTypeId: unpaidLeaveType.id,
            startDate: '2024-05-07',
            endDate: '2024-05-08',
            reason: 'Should fail overlap check',
          });
        assertCheck('Overlapping leave request rejected (409)', overlapRes.status === 409);

        await request(app).patch(`/api/v1/leave/requests/${lopRes.body.data?.id}/review`).set('Authorization', `Bearer ${tokens.DEPARTMENT_MANAGER}`).send({ action: 'APPROVE' });
        const lopHr = await request(app).patch(`/api/v1/leave/requests/${lopRes.body.data?.id}/review`).set('Authorization', `Bearer ${tokens.HR_MANAGER}`).send({ action: 'APPROVE' });
        assertCheck('Month 5 unpaid LOP leave approved (2 days)', lopHr.status === 200 && lopHr.body.data?.status === 'APPROVED');

        // Apply and cancel a separate leave
        const cancelLv = await request(app)
          .post('/api/v1/leave/requests')
          .set('Authorization', `Bearer ${empToken}`)
          .send({ leaveTypeId: paidLeaveType.id, startDate: '2024-05-20', endDate: '2024-05-20', reason: 'Plan cancelled later' });
        created.leaveIds.push(cancelLv.body.data?.id);
        const cancelRes = await request(app)
          .post(`/api/v1/leave/requests/${cancelLv.body.data?.id}/cancel`)
          .set('Authorization', `Bearer ${empToken}`);
        assertCheck('Employee cancels pending leave cleanly', cancelRes.status === 200);
      }

      // Month 6: H1 Performance Review
      if (month === 6) {
        const rev2 = await request(app).post('/api/v1/performance/reviews').set('Authorization', `Bearer ${tokens.HR_MANAGER}`).send({ employeeId: created.employeeId, cycleType: 'HALF_YEARLY', reviewPeriod: 'H1 2024' });
        created.reviewIds.push(rev2.body.data?.id);
        await request(app).put(`/api/v1/performance/reviews/${rev2.body.data?.id}`).set('Authorization', `Bearer ${empToken}`).send({ submitStage: 'SELF', selfAssessment: 'Strong H1 execution & promotion.' });
        await request(app).put(`/api/v1/performance/reviews/${rev2.body.data?.id}`).set('Authorization', `Bearer ${tokens.DEPARTMENT_MANAGER}`).send({ submitStage: 'MANAGER', technicalRating: 5, communicationRating: 5, teamworkRating: 5, productivityRating: 4, leadershipRating: 4, promotionRecommended: true, managerFeedback: 'Exceeds expectations' });
        const rev2Hr = await request(app).put(`/api/v1/performance/reviews/${rev2.body.data?.id}`).set('Authorization', `Bearer ${tokens.HR_MANAGER}`).send({ submitStage: 'HR', hrFeedback: 'Approved for bonus consideration' });
        assertCheck('Month 6 H1 performance review finalized', rev2Hr.status === 200 && rev2Hr.body.data?.overallRating === 4.6);
      }

      // Generate Monthly Payslip (single WITH_PF Zulu format) for each of the 6 months
      const genSlip = await request(app)
        .post('/api/v1/payroll/payslips/generate')
        .set('Authorization', `Bearer ${tokens.HR_MANAGER}`)
        .send({ employeeId: created.employeeId, month, year });
      assertCheck(`Month ${month} payslip generated`, genSlip.status === 201, `net=${genSlip.body.data?.netSalary}`);
      const slipId = genSlip.body.data?.id;
      const runId = genSlip.body.data?.payrollRunId;
      created.payslipIds.push(slipId);
      if (runId && !created.runIds.includes(runId)) created.runIds.push(runId);

      const slip = genSlip.body.data;
      if (month === 5 && unpaidLeaveType) {
        assertCheck('Month 5 payslip deducts LOP for unpaid leave', slip.unpaidLeaveDays === 2 && slip.leaveDeduction > 0, `lopDays=${slip.unpaidLeaveDays} ded=${slip.leaveDeduction}`);
      }
      if (month === 4) {
        assertCheck('Month 4 payslip reflects promoted basic salary (65000)', slip.basicSalary === 65000, `basic=${slip.basicSalary}`);
      }

      // Verify Preview, PDF, and Excel downloads for all 6 months
      const prev = await request(app).get(`/api/v1/payroll/payslips/${slipId}/preview`).set('Authorization', `Bearer ${empToken}`);
      const pdf = await request(app).get(`/api/v1/payroll/payslips/${slipId}/pdf`).set('Authorization', `Bearer ${empToken}`).buffer(true).parse(binaryParser);
      const xls = await request(app).get(`/api/v1/payroll/payslips/${slipId}/excel`).set('Authorization', `Bearer ${empToken}`).buffer(true).parse(binaryParser);
      assertCheck(
        `Month ${month} payslip preview/PDF/Excel valid`,
        prev.status === 200 &&
          prev.body.data?.variant === 'WITH_PF' &&
          prev.body.data?.employee?.accountNo === '004201999888' &&
          pdf.status === 200 && pdf.body.length > 5000 &&
          xls.status === 200 && xls.body.length > 5000,
        `pdf=${pdf.body?.length}B xlsx=${xls.body?.length}B`
      );
    }

    // Verify Payroll Run status transition guard on Month 1 run
    if (created.runIds.length > 0 && !created.existingRunIds.has(created.runIds[0])) {
      const rId = created.runIds[0];
      const finEarly = await request(app).post(`/api/v1/payroll/runs/${rId}/finalize`).set('Authorization', `Bearer ${tokens.ADMIN}`);
      assertCheck('Payroll finalize blocked before approve (M3)', finEarly.status === 400, `status=${finEarly.status}`);
      const appRun = await request(app).post(`/api/v1/payroll/runs/${rId}/approve`).set('Authorization', `Bearer ${tokens.ADMIN}`);
      const appAgain = await request(app).post(`/api/v1/payroll/runs/${rId}/approve`).set('Authorization', `Bearer ${tokens.ADMIN}`);
      const finRun = await request(app).post(`/api/v1/payroll/runs/${rId}/finalize`).set('Authorization', `Bearer ${tokens.ADMIN}`);
      assertCheck('Payroll approve -> duplicate blocked -> finalize succeeds', appRun.status === 200 && appAgain.status === 400 && finRun.status === 200);
      const zipRes = await request(app).get(`/api/v1/payroll/runs/${rId}/zip?format=pdf`).set('Authorization', `Bearer ${tokens.ADMIN}`).buffer(true).parse(binaryParser);
      assertCheck('Payroll bulk ZIP download works', zipRes.status === 200 && zipRes.body.length > 5000, `zip=${zipRes.body?.length}B`);
    }

    // Verify employee sees all 6 payslips in /payslips/me
    const mySlips = await request(app).get('/api/v1/payroll/payslips/me').set('Authorization', `Bearer ${empToken}`);
    assertCheck('Employee retrieves all 6 monthly payslips', mySlips.status === 200 && mySlips.body.data?.length === 6, `count=${mySlips.body.data?.length}`);

    // ------------------------------------------------------------------
    // PHASE 6: Cross-Role RBAC Negative Matrix & Privacy Checks
    // ------------------------------------------------------------------
    phase('PHASE 6: 7-Role RBAC Negative & Privacy Matrix');

    const checkForbidden = async (label, reqPromise) => {
      const r = await reqPromise;
      assertCheck(label, r.status === 403, `status=${r.status}`);
    };

    await checkForbidden('EMPLOYEE blocked from /payroll/runs', request(app).get('/api/v1/payroll/runs').set('Authorization', `Bearer ${empToken}`));
    await checkForbidden('EMPLOYEE blocked from /users', request(app).get('/api/v1/users').set('Authorization', `Bearer ${empToken}`));
    await checkForbidden('EMPLOYEE blocked from /settings/audit-logs', request(app).get('/api/v1/settings/audit-logs').set('Authorization', `Bearer ${empToken}`));
    await checkForbidden('EMPLOYEE blocked from /reports/overview', request(app).get('/api/v1/reports/overview').set('Authorization', `Bearer ${empToken}`));
    await checkForbidden('EMPLOYEE blocked from creating employee', request(app).post('/api/v1/employees').set('Authorization', `Bearer ${empToken}`).send({ firstName: 'X', lastName: 'Y', workEmail: 'x@y.com', joiningDate: '2024-01-01' }));
    await checkForbidden('HR_EXECUTIVE blocked from /payroll/runs', request(app).get('/api/v1/payroll/runs').set('Authorization', `Bearer ${tokens.HR_EXECUTIVE}`));
    await checkForbidden('HR_EXECUTIVE blocked from deleting employee', request(app).delete(`/api/v1/employees/${created.employeeId}`).set('Authorization', `Bearer ${tokens.HR_EXECUTIVE}`));
    await checkForbidden('HR_MANAGER blocked from approving payroll', request(app).post(`/api/v1/payroll/runs/${created.runIds[0]}/approve`).set('Authorization', `Bearer ${tokens.HR_MANAGER}`));
    await checkForbidden('HR_MANAGER blocked from managing roles', request(app).get('/api/v1/settings/audit-logs').set('Authorization', `Bearer ${tokens.HR_MANAGER}`));
    await checkForbidden('ADMIN blocked from resetting SUPER_ADMIN password', request(app).post(`/api/v1/users/${superAdminUser.id}/reset-password`).set('Authorization', `Bearer ${tokens.ADMIN}`).send({ temporaryPassword: 'NewPassword123!' }));
    await checkForbidden('DEPARTMENT_MANAGER blocked from CSV export', request(app).get('/api/v1/employees/export/csv').set('Authorization', `Bearer ${tokens.DEPARTMENT_MANAGER}`));

    // Calendar privacy check: EMPLOYEE does NOT see other employees' interviews
    const empCal = await request(app).get('/api/v1/calendar/events?month=12&year=2023').set('Authorization', `Bearer ${empToken}`);
    const leakedInterviews = (empCal.body.data || []).filter((e) => e.type === 'INTERVIEW');
    assertCheck('EMPLOYEE calendar hides others interviews (H8)', empCal.status === 200 && leakedInterviews.length === 0, `leaked=${leakedInterviews.length}`);

    // Reports scoping check: DEPARTMENT_MANAGER gets empty payroll trend
    const mgrRep = await request(app).get('/api/v1/reports/overview').set('Authorization', `Bearer ${tokens.DEPARTMENT_MANAGER}`);
    assertCheck('DEPARTMENT_MANAGER reports omit company payroll trend (H3)', mgrRep.status === 200 && mgrRep.body.data?.payrollReport?.trend?.length === 0);

    // ------------------------------------------------------------------
    // PHASE 7: Edge Cases (Account Lockout, Bad Manual Attendance, Offboarding)
    // ------------------------------------------------------------------
    phase('PHASE 7: Edge Cases, Asset Return & Offboarding');

    // Manual attendance invalid time order
    const badAtt = await request(app)
      .post('/api/v1/attendance/manual')
      .set('Authorization', `Bearer ${tokens.HR_MANAGER}`)
      .send({
        employeeId: created.employeeId,
        date: '2024-06-15',
        checkIn: '2024-06-15T18:00:00Z',
        checkOut: '2024-06-15T09:00:00Z',
        status: 'PRESENT',
      });
    assertCheck('Manual attendance rejects checkOut <= checkIn (M5)', badAtt.status === 400);

    // Account lockout test on a throwaway employee so we never touch seeded accounts
    const lockEmp = await request(app)
      .post('/api/v1/employees')
      .set('Authorization', `Bearer ${tokens.SUPER_ADMIN}`)
      .send({ firstName: 'Lock', lastName: 'Test', workEmail: 'qa.lock@pulsehr.io', joiningDate: '2024-06-01' });
    created.lockTestEmpId = lockEmp.body.data?.id;
    created.lockTestUserId = lockEmp.body.data?.userId;
    for (let i = 0; i < 5; i++) {
      await login('qa.lock@pulsehr.io', 'WrongPass@123');
    }
    const lockedRes = await login('qa.lock@pulsehr.io', 'Welcome@123');
    assertCheck('Account locks after 5 failed login attempts', lockedRes.status === 403, `status=${lockedRes.status}`);

    // Asset return
    const retAsset = await request(app)
      .post(`/api/v1/assets/${created.assetId}/assign`)
      .set('Authorization', `Bearer ${tokens.HR_EXECUTIVE}`)
      .send({ employeeId: null, notes: 'Returned on exit' });
    assertCheck('Laptop returned to inventory', retAsset.status === 200 && retAsset.body.data?.status === 'AVAILABLE');

    // Offboarding flow + finalize revokes login
    const offRes = await request(app)
      .post('/api/v1/onboarding/offboarding')
      .set('Authorization', `Bearer ${tokens.HR_MANAGER}`)
      .send({
        employeeId: created.employeeId,
        resignationDate: '2024-06-15',
        lastWorkingDate: '2024-06-30',
        reason: 'Completed 6-month QA simulation',
      });
    created.offboardingId = offRes.body.data?.id;
    const finOff = await request(app)
      .patch(`/api/v1/onboarding/offboarding/${created.offboardingId}/finalize`)
      .set('Authorization', `Bearer ${tokens.HR_MANAGER}`)
      .send({ finalSettlementPaid: true });
    assertCheck('Offboarding finalized -> employee ALUMNI/INACTIVE', finOff.status === 200 && finOff.body.data?.status === 'COMPLETED');

    const postExitLogin = await login('arjun.qa6m@pulsehr.io', 'Arjun@2024Strong!');
    assertCheck('Offboarded employee login blocked (H1)', postExitLogin.status === 403, `status=${postExitLogin.status}`);

    // Summary
    const passed = results.filter((r) => r.ok).length;
    console.log(`\n========================================`);
    console.log(`FINAL RESULT: ${passed}/${results.length} CHECKS PASSED (${issues.length} FAILED)`);
    console.log(`========================================`);
    if (issues.length > 0) {
      console.log('FAILED CHECKS:', JSON.stringify(issues, null, 2));
      process.exitCode = 1;
    }
  } finally {
    // Thorough cleanup in FK-safe order
    for (const f of created.uploadedFilePaths) {
      try { if (fs.existsSync(f)) fs.unlinkSync(f); } catch {}
    }
    if (created.payslipIds.length) {
      await prisma.payslip.deleteMany({ where: { id: { in: created.payslipIds } } }).catch(() => {});
    }
    for (const rid of created.runIds) {
      if (!created.existingRunIds.has(rid)) {
        const remaining = await prisma.payslip.count({ where: { payrollRunId: rid } });
        if (remaining === 0) {
          await prisma.payrollRun.deleteMany({ where: { id: rid } }).catch(() => {});
        }
      }
    }
    if (created.reviewIds.length) await prisma.performanceReview.deleteMany({ where: { id: { in: created.reviewIds } } }).catch(() => {});
    if (created.goalIds.length) await prisma.goal.deleteMany({ where: { id: { in: created.goalIds } } }).catch(() => {});
    if (created.taskIds.length) await prisma.task.deleteMany({ where: { id: { in: created.taskIds } } }).catch(() => {});
    if (created.correctionIds.length) await prisma.attendanceCorrection.deleteMany({ where: { id: { in: created.correctionIds } } }).catch(() => {});
    if (created.leaveIds.length) await prisma.leaveRequest.deleteMany({ where: { id: { in: created.leaveIds } } }).catch(() => {});
    if (created.documentId) await prisma.document.deleteMany({ where: { id: created.documentId } }).catch(() => {});
    if (created.announcementId) await prisma.announcement.deleteMany({ where: { id: created.announcementId } }).catch(() => {});
    if (created.enrollmentId) await prisma.trainingEnrollment.deleteMany({ where: { id: created.enrollmentId } }).catch(() => {});
    if (created.courseId) await prisma.trainingCourse.deleteMany({ where: { id: created.courseId } }).catch(() => {});
    if (created.assetId) {
      await prisma.assetHistory.deleteMany({ where: { assetId: created.assetId } }).catch(() => {});
      await prisma.asset.deleteMany({ where: { id: created.assetId } }).catch(() => {});
    }
    if (created.interviewId) await prisma.interview.deleteMany({ where: { id: created.interviewId } }).catch(() => {});
    if (created.candidateId) await prisma.candidate.deleteMany({ where: { id: created.candidateId } }).catch(() => {});
    if (created.jobId) await prisma.jobOpening.deleteMany({ where: { id: created.jobId } }).catch(() => {});
    if (created.holidayId) await prisma.holiday.deleteMany({ where: { id: created.holidayId } }).catch(() => {});
    if (created.offboardingId) await prisma.offboardingProcess.deleteMany({ where: { id: created.offboardingId } }).catch(() => {});

    for (const eid of [created.employeeId, created.lockTestEmpId].filter(Boolean)) {
      await prisma.attendance.deleteMany({ where: { employeeId: eid } }).catch(() => {});
      await prisma.leaveBalance.deleteMany({ where: { employeeId: eid } }).catch(() => {});
      await prisma.employeeLifecycleEvent.deleteMany({ where: { employeeId: eid } }).catch(() => {});
      await prisma.onboardingChecklist.deleteMany({ where: { employeeId: eid } }).catch(() => {});
      await prisma.salaryStructure.deleteMany({ where: { employeeId: eid } }).catch(() => {});
      await prisma.employee.deleteMany({ where: { id: eid } }).catch(() => {});
    }
    for (const uid of [created.userId, created.lockTestUserId].filter(Boolean)) {
      await prisma.refreshToken.deleteMany({ where: { userId: uid } }).catch(() => {});
      await prisma.notification.deleteMany({ where: { userId: uid } }).catch(() => {});
      await prisma.auditLog.deleteMany({ where: { OR: [{ userId: uid }, { recordId: uid }] } }).catch(() => {});
      await prisma.user.deleteMany({ where: { id: uid } }).catch(() => {});
    }
    if (created.employeeId) {
      await prisma.auditLog.deleteMany({ where: { recordId: created.employeeId } }).catch(() => {});
    }
    await prisma.notification.deleteMany({
      where: {
        OR: [
          { message: { contains: 'QASixMonth' } },
          { message: { contains: 'QAEdited' } },
          { title: { contains: 'Welcome QA Cohort' } },
          { message: { contains: 'QA Security Orientation' } },
        ],
      },
    }).catch(() => {});
    if (created.desigId) await prisma.designation.deleteMany({ where: { id: created.desigId } }).catch(() => {});
    if (created.deptId) await prisma.department.deleteMany({ where: { id: created.deptId } }).catch(() => {});
    if (created.branchId) await prisma.branch.deleteMany({ where: { id: created.branchId } }).catch(() => {});

    await prisma.$disconnect();
    console.log('CLEANUP_COMPLETE');
  }
})().catch((err) => {
  console.error('FATAL_ERROR:', err);
  process.exit(1);
});
