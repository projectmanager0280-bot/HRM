import { Router } from 'express';
import { prisma } from '../database/prisma';
import { authenticate } from '../middleware/auth.middleware';
import { asyncHandler } from '../utils/asyncHandler';
import { sendSuccess } from '../utils/apiResponse';
import { PERMISSIONS } from '../config/permissions';

import authRoutes from '../modules/auth/auth.routes';
import usersRoutes from '../modules/users/users.routes';
import dashboardRoutes from '../modules/dashboard/dashboard.routes';
import employeesRoutes from '../modules/employees/employees.routes';
import departmentsRoutes from '../modules/departments/departments.routes';
import designationsRoutes from '../modules/designations/designations.routes';
import organizationRoutes from '../modules/organization/organization.routes';
import attendanceRoutes from '../modules/attendance/attendance.routes';
import leaveRoutes from '../modules/leave/leave.routes';
import payrollRoutes from '../modules/payroll/payroll.routes';
import recruitmentRoutes from '../modules/recruitment/recruitment.routes';
import onboardingRoutes from '../modules/onboarding/onboarding.routes';
import documentsRoutes from '../modules/documents/documents.routes';
import performanceRoutes from '../modules/performance/performance.routes';
import tasksRoutes from '../modules/tasks/tasks.routes';
import announcementsRoutes from '../modules/announcements/announcements.routes';
import calendarRoutes from '../modules/calendar/calendar.routes';
import assetsRoutes from '../modules/assets/assets.routes';
import trainingRoutes from '../modules/training/training.routes';
import notificationsRoutes from '../modules/notifications/notifications.routes';
import reportsRoutes from '../modules/reports/reports.routes';
import settingsRoutes from '../modules/settings/settings.routes';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({ success: true, message: 'PulseHR API v1 is healthy', timestamp: new Date().toISOString() });
});

// Global search across permitted entities
router.get(
  '/search',
  authenticate,
  asyncHandler(async (req, res) => {
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    if (q.length < 2) return sendSuccess(res, { employees: [], jobs: [], tasks: [], announcements: [] });

    const canAllEmployees =
      req.user!.role === 'SUPER_ADMIN' || req.user!.permissions.includes(PERMISSIONS.EMPLOYEES_READ_ALL);

    const [employees, tasks, announcements, jobs] = await Promise.all([
      canAllEmployees
        ? prisma.employee.findMany({
            where: {
              deletedAt: null,
              OR: [
                { firstName: { contains: q, mode: 'insensitive' } },
                { lastName: { contains: q, mode: 'insensitive' } },
                { employeeId: { contains: q, mode: 'insensitive' } },
                { workEmail: { contains: q, mode: 'insensitive' } },
              ],
            },
            select: { id: true, firstName: true, lastName: true, employeeId: true, designation: { select: { name: true } } },
            take: 5,
          })
        : Promise.resolve([]),
      prisma.task.findMany({
        where: {
          title: { contains: q, mode: 'insensitive' },
          ...(req.user!.permissions.includes(PERMISSIONS.TASKS_ALL) || req.user!.role === 'SUPER_ADMIN'
            ? {}
            : { assignedToId: req.user!.employeeId || undefined }),
        },
        select: { id: true, title: true, status: true, priority: true },
        take: 5,
      }),
      prisma.announcement.findMany({
        where: { title: { contains: q, mode: 'insensitive' } },
        select: { id: true, title: true, category: true },
        take: 5,
      }),
      req.user!.permissions.includes(PERMISSIONS.RECRUITMENT_READ) || req.user!.role === 'SUPER_ADMIN'
        ? prisma.jobOpening.findMany({
            where: { title: { contains: q, mode: 'insensitive' } },
            select: { id: true, title: true, code: true, status: true },
            take: 5,
          })
        : Promise.resolve([]),
    ]);

    return sendSuccess(res, { employees, tasks, announcements, jobs });
  })
);

router.use('/auth', authRoutes);
router.use('/users', usersRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/employees', employeesRoutes);
router.use('/departments', departmentsRoutes);
router.use('/designations', designationsRoutes);
router.use('/organization', organizationRoutes);
router.use('/attendance', attendanceRoutes);
router.use('/leave', leaveRoutes);
router.use('/payroll', payrollRoutes);
router.use('/recruitment', recruitmentRoutes);
router.use('/onboarding', onboardingRoutes);
router.use('/documents', documentsRoutes);
router.use('/performance', performanceRoutes);
router.use('/tasks', tasksRoutes);
router.use('/announcements', announcementsRoutes);
router.use('/calendar', calendarRoutes);
router.use('/assets', assetsRoutes);
router.use('/training', trainingRoutes);
router.use('/notifications', notificationsRoutes);
router.use('/reports', reportsRoutes);
router.use('/settings', settingsRoutes);

export default router;
