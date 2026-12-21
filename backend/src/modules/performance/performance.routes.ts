import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../../database/prisma';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendSuccess } from '../../utils/apiResponse';
import { authenticate, authorizePermissions } from '../../middleware/auth.middleware';
import { validateBody } from '../../middleware/validate.middleware';
import { PERMISSIONS } from '../../config/permissions';
import { ApiError } from '../../utils/apiError';

const router = Router();
router.use(authenticate);

const goalSchema = z.object({
  employeeId: z.string().uuid().optional(),
  title: z.string().min(2).max(160),
  description: z.string().optional().nullable(),
  kpiMetric: z.string().optional().nullable(),
  targetValue: z.string().optional().nullable(),
  currentValue: z.string().optional().nullable(),
  progressPercent: z.number().int().min(0).max(100).default(0),
  weightage: z.number().int().min(1).max(100).default(25),
  dueDate: z.string().optional().nullable(),
  status: z.enum(['NOT_STARTED', 'IN_PROGRESS', 'AT_RISK', 'COMPLETED']).default('IN_PROGRESS'),
});

const reviewCreateSchema = z.object({
  employeeId: z.string().uuid(),
  reviewerId: z.string().uuid().optional().nullable(),
  cycleType: z.enum(['QUARTERLY', 'HALF_YEARLY', 'ANNUAL']).default('QUARTERLY'),
  reviewPeriod: z.string().min(2),
});

const reviewUpdateSchema = z.object({
  technicalRating: z.number().min(1).max(5).optional(),
  communicationRating: z.number().min(1).max(5).optional(),
  teamworkRating: z.number().min(1).max(5).optional(),
  productivityRating: z.number().min(1).max(5).optional(),
  leadershipRating: z.number().min(1).max(5).optional(),
  selfAssessment: z.string().optional(),
  managerFeedback: z.string().optional(),
  hrFeedback: z.string().optional(),
  pipRequired: z.boolean().optional(),
  promotionRecommended: z.boolean().optional(),
  submitStage: z.enum(['SELF', 'MANAGER', 'HR']).optional(),
});

router.get('/goals', asyncHandler(async (req, res) => {
  const user = req.user!;
  const canAll = user.role === 'SUPER_ADMIN' || user.permissions.includes(PERMISSIONS.PERFORMANCE_READ_ALL);
  const canTeam = user.permissions.includes(PERMISSIONS.PERFORMANCE_READ_TEAM);
  const employeeIdParam = typeof req.query.employeeId === 'string' ? req.query.employeeId : undefined;

  const where: Record<string, unknown> = {};
  if (!canAll) {
    if (canTeam && user.employeeId) {
      const team = await prisma.employee.findMany({
        where: { reportingManagerId: user.employeeId, deletedAt: null },
        select: { id: true },
      });
      where.employeeId = { in: [user.employeeId, ...team.map((t) => t.id)] };
    } else if (user.employeeId) {
      where.employeeId = user.employeeId;
    }
  } else if (employeeIdParam) {
    where.employeeId = employeeIdParam;
  }

  const goals = await prisma.goal.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    include: {
      employee: { select: { id: true, firstName: true, lastName: true, employeeId: true } },
    },
  });
  return sendSuccess(res, goals);
}));

const canAccessEmployeePerf = async (
  user: NonNullable<Express.Request['user']>,
  targetEmployeeId: string
): Promise<{ isSelf: boolean; isHr: boolean; isTeamManager: boolean }> => {
  const isSelf = Boolean(user.employeeId && user.employeeId === targetEmployeeId);
  const isHr = user.role === 'SUPER_ADMIN' || user.permissions.includes(PERMISSIONS.PERFORMANCE_MANAGE);
  let isTeamManager = false;
  if (!isSelf && !isHr && user.permissions.includes(PERMISSIONS.PERFORMANCE_READ_TEAM) && user.employeeId) {
    const target = await prisma.employee.findUnique({
      where: { id: targetEmployeeId },
      select: { reportingManagerId: true, departmentId: true },
    });
    if (target) {
      isTeamManager =
        target.reportingManagerId === user.employeeId ||
        (user.role === 'DEPARTMENT_MANAGER' && Boolean(user.departmentId) && target.departmentId === user.departmentId);
    }
  }
  return { isSelf, isHr, isTeamManager };
};

router.post('/goals', validateBody(goalSchema), asyncHandler(async (req, res) => {
  const user = req.user!;
  const empId = req.body.employeeId || user.employeeId;
  if (!empId) throw ApiError.badRequest('Employee ID required');

  const { isSelf, isHr, isTeamManager } = await canAccessEmployeePerf(user, empId);
  if (!isSelf && !isHr && !isTeamManager) {
    throw ApiError.forbidden('You can only create goals for yourself or your direct reports');
  }

  const goal = await prisma.goal.create({
    data: {
      ...req.body,
      employeeId: empId,
      dueDate: req.body.dueDate ? new Date(req.body.dueDate) : null,
      createdById: user.id,
    },
  });
  return sendSuccess(res, goal, 'Goal created', 201);
}));

router.put('/goals/:id', validateBody(goalSchema.partial()), asyncHandler(async (req, res) => {
  const existing = await prisma.goal.findUnique({ where: { id: String(req.params.id) } });
  if (!existing) throw ApiError.notFound('Goal not found');

  const { isSelf, isHr, isTeamManager } = await canAccessEmployeePerf(req.user!, existing.employeeId);
  if (!isSelf && !isHr && !isTeamManager) {
    throw ApiError.forbidden('You do not have permission to update this goal');
  }

  const data: Record<string, unknown> = { ...req.body };
  delete data.employeeId;
  if (req.body.dueDate) data.dueDate = new Date(req.body.dueDate);

  const updated = await prisma.goal.update({
    where: { id: existing.id },
    data,
  });
  return sendSuccess(res, updated, 'Goal updated');
}));

router.get('/reviews', asyncHandler(async (req, res) => {
  const user = req.user!;
  const canAll = user.role === 'SUPER_ADMIN' || user.permissions.includes(PERMISSIONS.PERFORMANCE_READ_ALL);
  const canTeam = user.permissions.includes(PERMISSIONS.PERFORMANCE_READ_TEAM);

  const where: Record<string, unknown> = {};
  if (!canAll) {
    if (canTeam && user.employeeId) {
      const team = await prisma.employee.findMany({
        where: { reportingManagerId: user.employeeId, deletedAt: null },
        select: { id: true },
      });
      where.employeeId = { in: [user.employeeId, ...team.map((t) => t.id)] };
    } else if (user.employeeId) {
      where.employeeId = user.employeeId;
    }
  }

  const reviews = await prisma.performanceReview.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    include: {
      employee: {
        select: {
          id: true,
          employeeId: true,
          firstName: true,
          lastName: true,
          department: { select: { name: true } },
          designation: { select: { name: true } },
        },
      },
      reviewer: { select: { id: true, firstName: true, lastName: true } },
    },
  });
  return sendSuccess(res, reviews);
}));

router.post(
  '/reviews',
  authorizePermissions(PERMISSIONS.PERFORMANCE_MANAGE, PERMISSIONS.PERFORMANCE_READ_TEAM),
  validateBody(reviewCreateSchema),
  asyncHandler(async (req, res) => {
    const emp = await prisma.employee.findUnique({ where: { id: req.body.employeeId } });
    if (!emp) throw ApiError.notFound('Employee not found');

    const review = await prisma.performanceReview.create({
      data: {
        employeeId: emp.id,
        reviewerId: req.body.reviewerId || emp.reportingManagerId || req.user!.employeeId,
        cycleType: req.body.cycleType,
        reviewPeriod: req.body.reviewPeriod,
        status: 'PENDING_SELF',
      },
    });
    return sendSuccess(res, review, 'Performance review initiated', 201);
  })
);

router.put('/reviews/:id', validateBody(reviewUpdateSchema), asyncHandler(async (req, res) => {
  const user = req.user!;
  const existing = await prisma.performanceReview.findUnique({ where: { id: String(req.params.id) } });
  if (!existing) throw ApiError.notFound('Performance review not found');

  const { isSelf, isHr, isTeamManager } = await canAccessEmployeePerf(user, existing.employeeId);
  const isAssignedReviewer = Boolean(user.employeeId && existing.reviewerId === user.employeeId);
  const canManagerReview = (isTeamManager || isAssignedReviewer) && !isSelf;

  if (!isSelf && !isHr && !canManagerReview) {
    throw ApiError.forbidden('You do not have permission to update this performance review');
  }

  const d = req.body;

  if (d.submitStage === 'SELF' && !isSelf && !isHr) {
    throw ApiError.forbidden('Only the employee can submit a self-assessment');
  }
  if (d.submitStage === 'MANAGER' && !canManagerReview && !isHr) {
    throw ApiError.forbidden('Only an assigned manager or HR can submit a manager review');
  }
  if (d.submitStage === 'HR' && (!isHr || (isSelf && user.role !== 'SUPER_ADMIN'))) {
    throw ApiError.forbidden('Only HR can finalize a performance review');
  }

  const allowRatingsAndManagerFields = canManagerReview || (isHr && !isSelf) || user.role === 'SUPER_ADMIN';
  const allowHrFields = (isHr && !isSelf) || user.role === 'SUPER_ADMIN';

  const ratings = [
    (allowRatingsAndManagerFields ? d.technicalRating : undefined) ?? existing.technicalRating,
    (allowRatingsAndManagerFields ? d.communicationRating : undefined) ?? existing.communicationRating,
    (allowRatingsAndManagerFields ? d.teamworkRating : undefined) ?? existing.teamworkRating,
    (allowRatingsAndManagerFields ? d.productivityRating : undefined) ?? existing.productivityRating,
    (allowRatingsAndManagerFields ? d.leadershipRating : undefined) ?? existing.leadershipRating,
  ].filter((n): n is number => typeof n === 'number');

  const overallRating =
    ratings.length > 0 ? Math.round((ratings.reduce((a, b) => a + b, 0) / ratings.length) * 10) / 10 : null;

  let nextStatus = existing.status;
  if (d.submitStage === 'SELF') nextStatus = 'PENDING_MANAGER';
  if (d.submitStage === 'MANAGER') nextStatus = 'PENDING_HR';
  if (d.submitStage === 'HR') nextStatus = 'COMPLETED';

  const updated = await prisma.performanceReview.update({
    where: { id: existing.id },
    data: {
      ...(allowRatingsAndManagerFields
        ? {
            technicalRating: d.technicalRating,
            communicationRating: d.communicationRating,
            teamworkRating: d.teamworkRating,
            productivityRating: d.productivityRating,
            leadershipRating: d.leadershipRating,
            overallRating,
            managerFeedback: d.managerFeedback,
            pipRequired: d.pipRequired,
            promotionRecommended: d.promotionRecommended,
          }
        : {}),
      ...(isSelf || isHr ? { selfAssessment: d.selfAssessment } : {}),
      ...(allowHrFields ? { hrFeedback: d.hrFeedback } : {}),
      status: nextStatus,
      ...(d.submitStage === 'SELF' ? { submittedAt: new Date() } : {}),
      ...(d.submitStage === 'HR' ? { completedAt: new Date() } : {}),
    },
  });

  return sendSuccess(res, updated, 'Performance review updated');
}));

export default router;
