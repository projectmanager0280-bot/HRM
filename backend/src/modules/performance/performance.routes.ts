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

router.post('/goals', validateBody(goalSchema), asyncHandler(async (req, res) => {
  const empId = req.body.employeeId || req.user!.employeeId;
  if (!empId) throw ApiError.badRequest('Employee ID required');

  const goal = await prisma.goal.create({
    data: {
      ...req.body,
      employeeId: empId,
      dueDate: req.body.dueDate ? new Date(req.body.dueDate) : null,
      createdById: req.user!.id,
    },
  });
  return sendSuccess(res, goal, 'Goal created', 201);
}));

router.put('/goals/:id', validateBody(goalSchema.partial()), asyncHandler(async (req, res) => {
  const updated = await prisma.goal.update({
    where: { id: String(req.params.id) },
    data: {
      ...req.body,
      ...(req.body.dueDate ? { dueDate: new Date(req.body.dueDate) } : {}),
    },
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
  const existing = await prisma.performanceReview.findUnique({ where: { id: String(req.params.id) } });
  if (!existing) throw ApiError.notFound('Performance review not found');

  const d = req.body;
  const ratings = [
    d.technicalRating ?? existing.technicalRating,
    d.communicationRating ?? existing.communicationRating,
    d.teamworkRating ?? existing.teamworkRating,
    d.productivityRating ?? existing.productivityRating,
    d.leadershipRating ?? existing.leadershipRating,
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
      technicalRating: d.technicalRating,
      communicationRating: d.communicationRating,
      teamworkRating: d.teamworkRating,
      productivityRating: d.productivityRating,
      leadershipRating: d.leadershipRating,
      overallRating,
      selfAssessment: d.selfAssessment,
      managerFeedback: d.managerFeedback,
      hrFeedback: d.hrFeedback,
      pipRequired: d.pipRequired,
      promotionRecommended: d.promotionRecommended,
      status: nextStatus,
      ...(d.submitStage === 'SELF' ? { submittedAt: new Date() } : {}),
      ...(d.submitStage === 'HR' ? { completedAt: new Date() } : {}),
    },
  });

  return sendSuccess(res, updated, 'Performance review updated');
}));

export default router;
