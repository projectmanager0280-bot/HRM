import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../../database/prisma';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendSuccess } from '../../utils/apiResponse';
import { authenticate, authorizePermissions } from '../../middleware/auth.middleware';
import { validateBody } from '../../middleware/validate.middleware';
import { PERMISSIONS } from '../../config/permissions';

const router = Router();
router.use(authenticate);

const holidaySchema = z.object({
  name: z.string().min(2).max(120),
  date: z.string(),
  type: z.enum(['PUBLIC', 'COMPANY', 'OPTIONAL']).default('PUBLIC'),
  branchId: z.string().uuid().optional().nullable(),
  description: z.string().optional().nullable(),
});

router.get('/holidays', asyncHandler(async (req, res) => {
  const year = Number(req.query.year) || new Date().getFullYear();
  const start = new Date(Date.UTC(year, 0, 1));
  const end = new Date(Date.UTC(year, 11, 31));

  const holidays = await prisma.holiday.findMany({
    where: { date: { gte: start, lte: end } },
    include: { branch: { select: { id: true, name: true } } },
    orderBy: { date: 'asc' },
  });
  return sendSuccess(res, holidays);
}));

router.post(
  '/holidays',
  authorizePermissions(PERMISSIONS.CALENDAR_MANAGE, PERMISSIONS.SETTINGS_MANAGE),
  validateBody(holidaySchema),
  asyncHandler(async (req, res) => {
    const holiday = await prisma.holiday.create({
      data: {
        ...req.body,
        date: new Date(req.body.date),
      },
    });
    return sendSuccess(res, holiday, 'Holiday added', 201);
  })
);

router.delete(
  '/holidays/:id',
  authorizePermissions(PERMISSIONS.CALENDAR_MANAGE, PERMISSIONS.SETTINGS_MANAGE),
  asyncHandler(async (req, res) => {
    await prisma.holiday.delete({ where: { id: String(req.params.id) } });
    return sendSuccess(res, null, 'Holiday removed');
  })
);

router.get('/events', asyncHandler(async (req, res) => {
  const user = req.user!;
  const month = Number(req.query.month) || new Date().getMonth() + 1;
  const year = Number(req.query.year) || new Date().getFullYear();

  const canSeeAllLeaves = user.role === 'SUPER_ADMIN' || user.permissions.includes(PERMISSIONS.LEAVE_READ_ALL);
  const canSeeTeamLeaves = user.permissions.includes(PERMISSIONS.LEAVE_READ_TEAM);
  const canSeeAllInterviews =
    user.role === 'SUPER_ADMIN' ||
    user.permissions.includes(PERMISSIONS.RECRUITMENT_MANAGE) ||
    user.permissions.includes(PERMISSIONS.RECRUITMENT_READ);
  const canSeeAllTrainings =
    user.role === 'SUPER_ADMIN' || user.permissions.includes(PERMISSIONS.TRAINING_MANAGE);

  const start = new Date(Date.UTC(year, month - 1, 1));
  const end = new Date(Date.UTC(year, month, 0, 23, 59, 59));

  const leaveWhere: Record<string, unknown> = {
    status: 'APPROVED',
    startDate: { lte: end },
    endDate: { gte: start },
  };
  if (!canSeeAllLeaves) {
    if (canSeeTeamLeaves && user.employeeId) {
      const team = await prisma.employee.findMany({
        where:
          user.role === 'DEPARTMENT_MANAGER' && user.departmentId
            ? { departmentId: user.departmentId, deletedAt: null }
            : { reportingManagerId: user.employeeId, deletedAt: null },
        select: { id: true },
      });
      leaveWhere.employeeId = { in: [user.employeeId, ...team.map((t) => t.id)] };
    } else if (user.employeeId) {
      leaveWhere.employeeId = user.employeeId;
    } else {
      leaveWhere.employeeId = '__none__';
    }
  }

  const [holidays, leaves, employees, interviews, announcements, trainings] = await Promise.all([
    prisma.holiday.findMany({ where: { date: { gte: start, lte: end } } }),
    prisma.leaveRequest.findMany({
      where: leaveWhere,
      include: {
        employee: { select: { firstName: true, lastName: true, employeeId: true } },
        leaveType: { select: { name: true, color: true } },
      },
    }),
    prisma.employee.findMany({
      where: { deletedAt: null, status: { not: 'TERMINATED' } },
      select: { id: true, firstName: true, lastName: true, dateOfBirth: true, joiningDate: true },
    }),
    canSeeAllInterviews || user.employeeId
      ? prisma.interview.findMany({
          where: {
            scheduledAt: { gte: start, lte: end },
            status: 'SCHEDULED',
            ...(!canSeeAllInterviews ? { interviewerId: user.employeeId! } : {}),
          },
          include: { candidate: { select: { firstName: true, lastName: true } }, jobOpening: { select: { title: true } } },
        })
      : Promise.resolve([]),
    prisma.announcement.findMany({
      where: { category: 'EVENT', publishedAt: { gte: start, lte: end } },
    }),
    canSeeAllTrainings || user.employeeId
      ? prisma.trainingEnrollment.findMany({
          where: {
            dueDate: { gte: start, lte: end },
            status: { not: 'COMPLETED' },
            ...(!canSeeAllTrainings ? { employeeId: user.employeeId! } : {}),
          },
          include: { course: { select: { title: true } }, employee: { select: { firstName: true, lastName: true } } },
        })
      : Promise.resolve([]),
  ]);

  const events: Array<{
    id: string;
    title: string;
    date: string;
    endDate?: string;
    type: string;
    color: string;
    meta?: string;
  }> = [];

  holidays.forEach((h) => {
    events.push({
      id: `holiday-${h.id}`,
      title: h.name,
      date: h.date.toISOString().split('T')[0],
      type: 'HOLIDAY',
      color: '#DC2626',
      meta: h.type,
    });
  });

  leaves.forEach((l) => {
    events.push({
      id: `leave-${l.id}`,
      title: `${l.employee.firstName} ${l.employee.lastName} — ${l.leaveType.name}`,
      date: l.startDate.toISOString().split('T')[0],
      endDate: l.endDate.toISOString().split('T')[0],
      type: 'LEAVE',
      color: l.leaveType.color || '#F59E0B',
      meta: `${l.totalDays}d`,
    });
  });

  employees.forEach((e) => {
    if (e.dateOfBirth && e.dateOfBirth.getUTCMonth() + 1 === month) {
      const day = String(e.dateOfBirth.getUTCDate()).padStart(2, '0');
      events.push({
        id: `bday-${e.id}`,
        title: `${e.firstName} ${e.lastName}'s Birthday`,
        date: `${year}-${String(month).padStart(2, '0')}-${day}`,
        type: 'BIRTHDAY',
        color: '#8B5CF6',
      });
    }
    const join = new Date(e.joiningDate);
    if (join.getUTCMonth() + 1 === month && join.getUTCFullYear() < year) {
      const day = String(join.getUTCDate()).padStart(2, '0');
      events.push({
        id: `anniv-${e.id}`,
        title: `${e.firstName} ${e.lastName} (${year - join.getUTCFullYear()}yr Anniversary)`,
        date: `${year}-${String(month).padStart(2, '0')}-${day}`,
        type: 'ANNIVERSARY',
        color: '#16A34A',
      });
    }
  });

  interviews.forEach((i) => {
    events.push({
      id: `int-${i.id}`,
      title: `Interview: ${i.candidate.firstName} ${i.candidate.lastName} (${i.jobOpening.title})`,
      date: i.scheduledAt.toISOString().split('T')[0],
      type: 'INTERVIEW',
      color: '#155DFC',
      meta: i.roundName,
    });
  });

  announcements.forEach((a) => {
    events.push({
      id: `evt-${a.id}`,
      title: a.title,
      date: a.publishedAt.toISOString().split('T')[0],
      type: 'EVENT',
      color: '#0EA5E9',
    });
  });

  trainings.forEach((t) => {
    if (t.dueDate) {
      events.push({
        id: `trn-${t.id}`,
        title: `Training Due: ${t.course.title} (${t.employee.firstName})`,
        date: t.dueDate.toISOString().split('T')[0],
        type: 'TRAINING',
        color: '#EC4899',
      });
    }
  });

  return sendSuccess(res, events.sort((a, b) => a.date.localeCompare(b.date)));
}));

export default router;
