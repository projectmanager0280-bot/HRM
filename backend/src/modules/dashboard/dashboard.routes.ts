import { Router } from 'express';
import { prisma } from '../../database/prisma';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendSuccess } from '../../utils/apiResponse';
import { authenticate } from '../../middleware/auth.middleware';
import { PERMISSIONS } from '../../config/permissions';

const router = Router();
router.use(authenticate);

const getDayStart = (date = new Date()) => {
  const d = new Date(date);
  d.setUTCHours(0, 0, 0, 0);
  return d;
};

router.get('/', asyncHandler(async (req, res) => {
  const user = req.user!;
  const today = getDayStart();
  const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
  const currentMonth = today.getMonth() + 1;
  const currentYear = today.getFullYear();

  const isAdminDash = user.role === 'SUPER_ADMIN' || user.permissions.includes(PERMISSIONS.DASHBOARD_ADMIN);
  const isHrDash = user.permissions.includes(PERMISSIONS.DASHBOARD_HR);
  const isManagerDash = user.permissions.includes(PERMISSIONS.DASHBOARD_MANAGER);

  const departmentFilter = typeof req.query.departmentId === 'string' && req.query.departmentId
    ? req.query.departmentId
    : undefined;

  // Common upcoming events & announcements
  const [announcements, upcomingHolidays, allActiveEmployees] = await Promise.all([
    prisma.announcement.findMany({
      orderBy: [{ isPinned: 'desc' }, { publishedAt: 'desc' }],
      take: 5,
      include: { author: { select: { firstName: true, lastName: true } } },
    }),
    prisma.holiday.findMany({
      where: { date: { gte: today } },
      orderBy: { date: 'asc' },
      take: 5,
    }),
    prisma.employee.findMany({
      where: {
        deletedAt: null,
        status: { not: 'TERMINATED' },
        ...(departmentFilter ? { departmentId: departmentFilter } : {}),
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        employeeId: true,
        avatarUrl: true,
        dateOfBirth: true,
        joiningDate: true,
        status: true,
        departmentId: true,
        department: { select: { name: true } },
        designation: { select: { name: true } },
      },
    }),
  ]);

  // Birthdays & Work Anniversaries in next 30 days
  const upcomingBirthdays = allActiveEmployees
    .filter((e) => {
      if (!e.dateOfBirth) return false;
      const dob = new Date(e.dateOfBirth);
      const nextBday = new Date(today.getFullYear(), dob.getMonth(), dob.getDate());
      if (nextBday < today) nextBday.setFullYear(today.getFullYear() + 1);
      const diffDays = (nextBday.getTime() - today.getTime()) / (1000 * 60 * 60 * 24);
      return diffDays >= 0 && diffDays <= 30;
    })
    .slice(0, 5);

  const workAnniversaries = allActiveEmployees
    .filter((e) => {
      const join = new Date(e.joiningDate);
      if (join.getFullYear() === today.getFullYear()) return false;
      const nextAnniv = new Date(today.getFullYear(), join.getMonth(), join.getDate());
      if (nextAnniv < today) nextAnniv.setFullYear(today.getFullYear() + 1);
      const diffDays = (nextAnniv.getTime() - today.getTime()) / (1000 * 60 * 60 * 24);
      return diffDays >= 0 && diffDays <= 30;
    })
    .map((e) => ({
      ...e,
      yearsCompleted: today.getFullYear() - new Date(e.joiningDate).getFullYear(),
    }))
    .slice(0, 5);

  if (isAdminDash || isHrDash) {
    const empWhere = {
      deletedAt: null,
      ...(departmentFilter ? { departmentId: departmentFilter } : {}),
    };

    const [
      totalEmployees,
      activeEmployees,
      newHiresThisMonth,
      todayAttendance,
      pendingLeaveApprovals,
      pendingCorrections,
      latestPayroll,
      departments,
      candidatesByStage,
      onboardingList,
      recentAudits,
      missingDocsCount,
    ] = await Promise.all([
      prisma.employee.count({ where: empWhere }),
      prisma.employee.count({ where: { ...empWhere, status: 'ACTIVE' } }),
      prisma.employee.count({ where: { ...empWhere, joiningDate: { gte: monthStart } } }),
      prisma.attendance.findMany({
        where: {
          date: today,
          ...(departmentFilter ? { employee: { departmentId: departmentFilter } } : {}),
        },
      }),
      prisma.leaveRequest.findMany({
        where: {
          status: { in: ['PENDING', 'MANAGER_APPROVED'] },
          ...(departmentFilter ? { employee: { departmentId: departmentFilter } } : {}),
        },
        include: {
          employee: { select: { firstName: true, lastName: true, employeeId: true, department: { select: { name: true } } } },
          leaveType: { select: { name: true, color: true } },
        },
        orderBy: { createdAt: 'desc' },
        take: 6,
      }),
      prisma.attendanceCorrection.count({ where: { status: 'PENDING' } }),
      prisma.payrollRun.findFirst({ orderBy: [{ year: 'desc' }, { month: 'desc' }] }),
      prisma.department.findMany({
        where: { deletedAt: null },
        include: { _count: { select: { employees: { where: { deletedAt: null } } } } },
      }),
      prisma.candidate.groupBy({ by: ['stage'], _count: { id: true } }),
      prisma.onboardingChecklist.findMany({
        where: { status: { not: 'COMPLETED' } },
        include: {
          employee: { select: { id: true, firstName: true, lastName: true, employeeId: true } },
          tasks: true,
        },
        take: 5,
      }),
      prisma.auditLog.findMany({ orderBy: { createdAt: 'desc' }, take: 8 }),
      prisma.employee.count({
        where: {
          deletedAt: null,
          documents: { none: { deletedAt: null } },
        },
      }),
    ]);

    const presentToday = todayAttendance.filter((a) => ['PRESENT', 'LATE', 'WFH'].includes(a.status)).length;
    const lateArrivals = todayAttendance.filter((a) => a.isLate || a.status === 'LATE').length;
    const onLeaveToday = todayAttendance.filter((a) => a.status === 'ON_LEAVE').length;
    const absentToday = Math.max(0, activeEmployees - presentToday - onLeaveToday);

    // 7-day attendance trend
    const sevenDaysAgo = new Date(today);
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
    const weekAttendance = await prisma.attendance.findMany({
      where: { date: { gte: sevenDaysAgo, lte: today } },
    });

    const attendanceOverview = Array.from({ length: 7 }).map((_, idx) => {
      const d = new Date(sevenDaysAgo);
      d.setDate(d.getDate() + idx);
      const iso = d.toISOString().split('T')[0];
      const dayRecords = weekAttendance.filter((r) => r.date.toISOString().split('T')[0] === iso);
      return {
        date: iso,
        label: d.toLocaleDateString('en-US', { weekday: 'short' }),
        present: dayRecords.filter((r) => ['PRESENT', 'WFH'].includes(r.status)).length,
        late: dayRecords.filter((r) => r.isLate || r.status === 'LATE').length,
        onLeave: dayRecords.filter((r) => r.status === 'ON_LEAVE').length,
      };
    });

    // 6-month headcount growth
    const employeeGrowth = Array.from({ length: 6 }).map((_, idx) => {
      const d = new Date(currentYear, currentMonth - 6 + idx, 1);
      const endOfM = new Date(d.getFullYear(), d.getMonth() + 1, 0);
      const count = allActiveEmployees.filter((e) => new Date(e.joiningDate) <= endOfM).length;
      return {
        month: d.toLocaleDateString('en-US', { month: 'short' }),
        headcount: count,
      };
    });

    return sendSuccess(res, {
      mode: isAdminDash ? 'ADMIN' : 'HR',
      kpis: {
        totalEmployees,
        activeEmployees,
        newHiresThisMonth,
        employeesOnLeave: onLeaveToday,
        presentToday,
        absentToday,
        lateArrivals,
        pendingLeaveApprovals: pendingLeaveApprovals.length,
        pendingCorrections,
        missingDocuments: missingDocsCount,
        payrollStatus: latestPayroll?.status || 'NOT_STARTED',
        payrollPeriod: latestPayroll ? `${latestPayroll.month}/${latestPayroll.year}` : `${currentMonth}/${currentYear}`,
      },
      departmentDistribution: departments.map((d) => ({
        id: d.id,
        name: d.name,
        count: d._count.employees,
      })),
      attendanceOverview,
      employeeGrowth,
      recruitmentPipeline: candidatesByStage.map((s) => ({
        stage: s.stage,
        count: s._count.id,
      })),
      pendingLeaves: pendingLeaveApprovals,
      onboardingProgress: onboardingList.map((ob) => ({
        id: ob.id,
        employee: ob.employee,
        completedTasks: ob.tasks.filter((t) => t.isCompleted).length,
        totalTasks: ob.tasks.length,
        status: ob.status,
      })),
      upcomingBirthdays,
      workAnniversaries,
      upcomingHolidays,
      announcements,
      recentActivities: recentAudits,
    });
  }

  // Manager / Team Lead Dashboard
  if (isManagerDash && user.employeeId) {
    const teamWhere =
      user.role === 'DEPARTMENT_MANAGER' && user.departmentId
        ? { departmentId: user.departmentId, deletedAt: null }
        : { reportingManagerId: user.employeeId, deletedAt: null };

    const teamMembers = await prisma.employee.findMany({
      where: teamWhere,
      select: {
        id: true,
        employeeId: true,
        firstName: true,
        lastName: true,
        avatarUrl: true,
        status: true,
        designation: { select: { name: true } },
      },
    });
    const teamIds = teamMembers.map((m) => m.id);

    const [teamAttendance, teamLeaves, teamTasks, teamReviews] = await Promise.all([
      prisma.attendance.findMany({ where: { employeeId: { in: teamIds }, date: today } }),
      prisma.leaveRequest.findMany({
        where: { employeeId: { in: teamIds }, status: 'PENDING' },
        include: {
          employee: { select: { firstName: true, lastName: true, employeeId: true } },
          leaveType: { select: { name: true, color: true } },
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.task.findMany({
        where: { assignedToId: { in: teamIds } },
        include: { assignedTo: { select: { firstName: true, lastName: true } } },
        orderBy: { dueDate: 'asc' },
        take: 8,
      }),
      prisma.performanceReview.findMany({
        where: { employeeId: { in: teamIds } },
        select: { status: true, overallRating: true },
      }),
    ]);

    return sendSuccess(res, {
      mode: 'MANAGER',
      kpis: {
        teamSize: teamMembers.length,
        presentToday: teamAttendance.filter((a) => ['PRESENT', 'LATE', 'WFH'].includes(a.status)).length,
        onLeaveToday: teamAttendance.filter((a) => a.status === 'ON_LEAVE').length,
        pendingApprovals: teamLeaves.length,
        openTasks: teamTasks.filter((t) => !['COMPLETED', 'CANCELLED'].includes(t.status)).length,
      },
      teamMembers,
      teamAttendance,
      pendingLeaves: teamLeaves,
      teamTasks,
      performanceOverview: teamReviews,
      upcomingHolidays,
      announcements,
    });
  }

  // Employee Personal Dashboard
  const empId = user.employeeId;
  if (!empId) {
    return sendSuccess(res, { mode: 'EMPLOYEE', kpis: {}, announcements, upcomingHolidays });
  }

  const [employee, todayAtt, leaveBalances, myTasks, myPayslips] = await Promise.all([
    prisma.employee.findUnique({
      where: { id: empId },
      include: { department: true, designation: true, branch: true },
    }),
    prisma.attendance.findUnique({ where: { employeeId_date: { employeeId: empId, date: today } } }),
    prisma.leaveBalance.findMany({
      where: { employeeId: empId, year: currentYear },
      include: { leaveType: true },
    }),
    prisma.task.findMany({
      where: { assignedToId: empId, status: { notIn: ['COMPLETED', 'CANCELLED'] } },
      orderBy: { dueDate: 'asc' },
      take: 6,
    }),
    prisma.payslip.findMany({
      where: { employeeId: empId },
      orderBy: [{ year: 'desc' }, { month: 'desc' }],
      take: 3,
    }),
  ]);

  const profileFields = [
    employee?.firstName,
    employee?.lastName,
    employee?.phone,
    employee?.personalEmail,
    employee?.dateOfBirth,
    employee?.address,
    employee?.emergencyContactName,
    employee?.bankName,
    employee?.panNumber,
  ];
  const filledCount = profileFields.filter(Boolean).length;
  const profileCompletion = Math.round((filledCount / profileFields.length) * 100);

  return sendSuccess(res, {
    mode: 'EMPLOYEE',
    employee,
    profileCompletion,
    todayAttendance: todayAtt,
    leaveBalances: leaveBalances.map((lb) => ({
      id: lb.id,
      leaveType: lb.leaveType.name,
      color: lb.leaveType.color,
      allocated: lb.allocated + lb.carriedForward,
      used: lb.used,
      pending: lb.pending,
      available: Math.max(0, lb.allocated + lb.carriedForward - lb.used - lb.pending),
    })),
    tasksAssigned: myTasks,
    recentPayslips: myPayslips,
    upcomingHolidays,
    upcomingBirthdays,
    announcements,
  });
}));

export default router;
