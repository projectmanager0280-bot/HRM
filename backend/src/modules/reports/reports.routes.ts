import { Router } from 'express';
import { prisma } from '../../database/prisma';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendSuccess } from '../../utils/apiResponse';
import { authenticate, authorizePermissions } from '../../middleware/auth.middleware';
import { PERMISSIONS } from '../../config/permissions';

const router = Router();
router.use(authenticate);
router.use(authorizePermissions(PERMISSIONS.REPORTS_TEAM, PERMISSIONS.REPORTS_HR, PERMISSIONS.REPORTS_ALL));

router.get('/overview', asyncHandler(async (req, res) => {
  const user = req.user!;
  const isAllReports =
    user.role === 'SUPER_ADMIN' || user.permissions.includes(PERMISSIONS.REPORTS_ALL);
  const isHrReports = isAllReports || user.permissions.includes(PERMISSIONS.REPORTS_HR);
  const canSeePayroll = isAllReports || user.permissions.includes(PERMISSIONS.PAYROLL_READ);
  const canSeeRecruitment =
    isHrReports ||
    user.permissions.includes(PERMISSIONS.RECRUITMENT_READ) ||
    user.permissions.includes(PERMISSIONS.RECRUITMENT_MANAGE);

  const startDate = typeof req.query.startDate === 'string'
    ? new Date(req.query.startDate)
    : new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  const endDate = typeof req.query.endDate === 'string'
    ? new Date(req.query.endDate)
    : new Date();
  const requestedDepartmentId = typeof req.query.departmentId === 'string' && req.query.departmentId
    ? req.query.departmentId
    : undefined;
  const departmentId = isHrReports ? requestedDepartmentId : (user.departmentId || undefined);

  const [
    employees,
    departments,
    attendances,
    leaveRequests,
    payrollRuns,
    jobs,
    candidates,
  ] = await Promise.all([
    prisma.employee.findMany({
      where: { deletedAt: null, ...(departmentId ? { departmentId } : {}) },
      include: { department: { select: { name: true } } },
    }),
    prisma.department.findMany({
      where: { deletedAt: null, ...(departmentId && !isHrReports ? { id: departmentId } : {}) },
      include: { _count: { select: { employees: { where: { deletedAt: null } } } } },
    }),
    prisma.attendance.findMany({
      where: {
        date: { gte: startDate, lte: endDate },
        ...(departmentId ? { employee: { departmentId } } : {}),
      },
      include: { employee: { select: { department: { select: { name: true } } } } },
    }),
    prisma.leaveRequest.findMany({
      where: {
        startDate: { gte: startDate, lte: endDate },
        ...(departmentId ? { employee: { departmentId } } : {}),
      },
      include: {
        leaveType: { select: { name: true } },
        employee: { select: { department: { select: { name: true } } } },
      },
    }),
    canSeePayroll
      ? prisma.payrollRun.findMany({
          orderBy: [{ year: 'desc' }, { month: 'desc' }],
          take: 6,
          include: {
            payslips: {
              include: { employee: { select: { department: { select: { name: true } } } } },
            },
          },
        })
      : Promise.resolve([]),
    canSeeRecruitment ? prisma.jobOpening.findMany() : Promise.resolve([]),
    canSeeRecruitment ? prisma.candidate.findMany() : Promise.resolve([]),
  ]);

  const statusBreakdown = employees.reduce<Record<string, number>>((acc, e) => {
    acc[e.status] = (acc[e.status] || 0) + 1;
    return acc;
  }, {});

  const attendanceSummary = {
    totalRecords: attendances.length,
    present: attendances.filter((a) => a.status === 'PRESENT').length,
    late: attendances.filter((a) => a.isLate || a.status === 'LATE').length,
    wfh: attendances.filter((a) => a.status === 'WFH').length,
    absent: attendances.filter((a) => a.status === 'ABSENT').length,
    onLeave: attendances.filter((a) => a.status === 'ON_LEAVE').length,
    totalOvertimeHours: Math.round((attendances.reduce((s, a) => s + a.overtimeMinutes, 0) / 60) * 10) / 10,
  };

  const leaveByType = leaveRequests.reduce<Record<string, { name: string; count: number; days: number }>>(
    (acc, lr) => {
      const name = lr.leaveType.name;
      if (!acc[name]) acc[name] = { name, count: 0, days: 0 };
      acc[name].count += 1;
      acc[name].days += lr.totalDays;
      return acc;
    },
    {}
  );

  const payrollTrend = payrollRuns
    .slice()
    .reverse()
    .map((r) => ({
      period: `${String(r.month).padStart(2, '0')}/${r.year}`,
      gross: r.totalGross,
      deductions: r.totalDeductions,
      net: r.totalNet,
      employees: r.totalEmployees,
    }));

  const recruitmentSummary = {
    openPositions: jobs.filter((j) => j.status === 'OPEN').length,
    totalApplications: candidates.length,
    hired: candidates.filter((c) => ['SELECTED', 'OFFER_SENT', 'OFFER_ACCEPTED'].includes(c.stage)).length,
    conversionRate:
      candidates.length > 0
        ? Math.round(
            (candidates.filter((c) => ['SELECTED', 'OFFER_SENT', 'OFFER_ACCEPTED'].includes(c.stage)).length /
              candidates.length) *
              1000
          ) / 10
        : 0,
  };

  return sendSuccess(res, {
    employeeReport: {
      total: employees.length,
      active: employees.filter((e) => e.status === 'ACTIVE').length,
      turnoverCount: employees.filter((e) => ['TERMINATED', 'INACTIVE'].includes(e.status)).length,
      statusBreakdown: Object.entries(statusBreakdown).map(([status, count]) => ({ status, count })),
      departmentDistribution: departments.map((d) => ({ name: d.name, count: d._count.employees })),
    },
    attendanceReport: attendanceSummary,
    leaveReport: {
      totalRequests: leaveRequests.length,
      approved: leaveRequests.filter((l) => l.status === 'APPROVED').length,
      byType: Object.values(leaveByType),
    },
    payrollReport: {
      trend: payrollTrend,
      latestRun: payrollRuns[0]
        ? {
            period: `${payrollRuns[0].month}/${payrollRuns[0].year}`,
            totalGross: payrollRuns[0].totalGross,
            totalDeductions: payrollRuns[0].totalDeductions,
            totalNet: payrollRuns[0].totalNet,
            status: payrollRuns[0].status,
          }
        : null,
    },
    recruitmentReport: recruitmentSummary,
  });
}));

export default router;
