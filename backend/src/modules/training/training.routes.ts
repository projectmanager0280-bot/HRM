import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../../database/prisma';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendSuccess } from '../../utils/apiResponse';
import { authenticate, authorizePermissions } from '../../middleware/auth.middleware';
import { validateBody } from '../../middleware/validate.middleware';
import { PERMISSIONS } from '../../config/permissions';
import { ApiError } from '../../utils/apiError';
import { notifyUsers } from '../../services/notification.service';

const router = Router();
router.use(authenticate);

const courseSchema = z.object({
  title: z.string().min(2).max(160),
  code: z.string().min(2).max(30).optional(),
  category: z.string().min(2),
  description: z.string().optional().nullable(),
  instructor: z.string().optional().nullable(),
  durationHours: z.number().min(0.5).max(500).default(2),
  materialUrl: z.string().optional().nullable(),
  isMandatory: z.boolean().default(false),
});

const assignSchema = z.object({
  courseId: z.string().uuid(),
  employeeIds: z.array(z.string().uuid()).min(1),
  dueDate: z.string().optional().nullable(),
});

const progressSchema = z.object({
  progressPercent: z.number().int().min(0).max(100),
  score: z.number().min(0).max(100).optional(),
});

router.get('/courses', asyncHandler(async (_req, res) => {
  const courses = await prisma.trainingCourse.findMany({
    where: { isActive: true },
    orderBy: { createdAt: 'desc' },
    include: { _count: { select: { enrollments: true } } },
  });
  return sendSuccess(res, courses);
}));

router.post(
  '/courses',
  authorizePermissions(PERMISSIONS.TRAINING_MANAGE),
  validateBody(courseSchema),
  asyncHandler(async (req, res) => {
    let code = req.body.code;
    if (!code) {
      const existingCourses = await prisma.trainingCourse.findMany({
        where: { code: { startsWith: 'TRN-' } },
        select: { code: true },
      });
      let maxNum = 0;
      for (const row of existingCourses) {
        const num = parseInt(row.code.slice(4), 10);
        if (Number.isFinite(num) && num > maxNum) maxNum = num;
      }
      code = `TRN-${String(maxNum + 1).padStart(3, '0')}`;
    }
    const course = await prisma.trainingCourse.create({
      data: { ...req.body, code },
    });
    return sendSuccess(res, course, 'Training course created', 201);
  })
);

router.get('/enrollments', asyncHandler(async (req, res) => {
  const user = req.user!;
  const canManage = user.role === 'SUPER_ADMIN' || user.permissions.includes(PERMISSIONS.TRAINING_MANAGE);

  const where: Record<string, unknown> = {};
  if (!canManage) {
    if (!user.employeeId) return sendSuccess(res, []);
    where.employeeId = user.employeeId;
  }

  const enrollments = await prisma.trainingEnrollment.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    include: {
      course: true,
      employee: {
        select: { id: true, employeeId: true, firstName: true, lastName: true, department: { select: { name: true } } },
      },
    },
  });
  return sendSuccess(res, enrollments);
}));

router.post(
  '/enrollments',
  authorizePermissions(PERMISSIONS.TRAINING_MANAGE),
  validateBody(assignSchema),
  asyncHandler(async (req, res) => {
    const { courseId, employeeIds, dueDate } = req.body;
    const course = await prisma.trainingCourse.findUnique({ where: { id: courseId } });
    if (!course) throw ApiError.notFound('Course not found');

    await prisma.trainingEnrollment.createMany({
      data: employeeIds.map((employeeId: string) => ({
        courseId,
        employeeId,
        dueDate: dueDate ? new Date(dueDate) : null,
      })),
      skipDuplicates: true,
    });

    const emps = await prisma.employee.findMany({
      where: { id: { in: employeeIds } },
      select: { userId: true },
    });
    await notifyUsers(
      emps.map((e) => e.userId),
      {
        type: 'TRAINING_ASSIGNED',
        title: 'New Training Assigned',
        message: `You have been enrolled in "${course.title}".`,
        link: '/training',
      }
    );

    return sendSuccess(res, null, `Enrolled ${employeeIds.length} employee(s)`, 201);
  })
);

router.patch(
  '/enrollments/:id/progress',
  validateBody(progressSchema),
  asyncHandler(async (req, res) => {
    const enrollment = await prisma.trainingEnrollment.findUnique({ where: { id: String(req.params.id) } });
    if (!enrollment) throw ApiError.notFound('Enrollment not found');

    const canManage = req.user!.role === 'SUPER_ADMIN' || req.user!.permissions.includes(PERMISSIONS.TRAINING_MANAGE);
    if (!canManage && enrollment.employeeId !== req.user!.employeeId) {
      throw ApiError.forbidden();
    }

    const { progressPercent, score } = req.body;
    const isDone = progressPercent >= 100;
    const updated = await prisma.trainingEnrollment.update({
      where: { id: enrollment.id },
      data: {
        progressPercent,
        status: isDone ? 'COMPLETED' : progressPercent > 0 ? 'IN_PROGRESS' : 'ASSIGNED',
        completedAt: isDone ? new Date() : null,
        score,
      },
    });
    return sendSuccess(res, updated, 'Training progress updated');
  })
);

export default router;
