import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../../database/prisma';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendSuccess } from '../../utils/apiResponse';
import { authenticate } from '../../middleware/auth.middleware';
import { validateBody } from '../../middleware/validate.middleware';
import { PERMISSIONS } from '../../config/permissions';
import { ApiError } from '../../utils/apiError';
import { notifyUser } from '../../services/notification.service';

const router = Router();
router.use(authenticate);

const taskSchema = z.object({
  title: z.string().min(2).max(160),
  description: z.string().optional().nullable(),
  assignedToId: z.string().uuid().optional().nullable(),
  departmentId: z.string().uuid().optional().nullable(),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']).default('MEDIUM'),
  status: z.enum(['TODO', 'IN_PROGRESS', 'REVIEW', 'COMPLETED', 'CANCELLED']).default('TODO'),
  dueDate: z.string().optional().nullable(),
});

const commentSchema = z.object({
  content: z.string().min(1).max(1000),
});

router.get('/', asyncHandler(async (req, res) => {
  const user = req.user!;
  const canAll = user.role === 'SUPER_ADMIN' || user.permissions.includes(PERMISSIONS.TASKS_ALL);
  const canTeam = user.permissions.includes(PERMISSIONS.TASKS_TEAM);
  const status = typeof req.query.status === 'string' ? req.query.status : undefined;
  const priority = typeof req.query.priority === 'string' ? req.query.priority : undefined;

  const where: Record<string, unknown> = {};
  if (status) where.status = status;
  if (priority) where.priority = priority;

  if (!canAll) {
    if (canTeam && user.employeeId) {
      const team = await prisma.employee.findMany({
        where:
          user.role === 'DEPARTMENT_MANAGER' && user.departmentId
            ? { departmentId: user.departmentId, deletedAt: null }
            : { reportingManagerId: user.employeeId, deletedAt: null },
        select: { id: true },
      });
      const ids = [user.employeeId, ...team.map((t) => t.id)];
      where.OR = [{ assignedToId: { in: ids } }, { assignedById: user.employeeId }];
    } else if (user.employeeId) {
      where.OR = [{ assignedToId: user.employeeId }, { assignedById: user.employeeId }];
    }
  }

  const tasks = await prisma.task.findMany({
    where,
    orderBy: [{ createdAt: 'desc' }],
    include: {
      assignedTo: { select: { id: true, firstName: true, lastName: true, employeeId: true, avatarUrl: true } },
      assignedBy: { select: { id: true, firstName: true, lastName: true } },
      department: { select: { id: true, name: true } },
      comments: {
        orderBy: { createdAt: 'asc' },
        include: { author: { select: { id: true, firstName: true, lastName: true } } },
      },
    },
  });

  return sendSuccess(res, tasks);
}));

router.post('/', validateBody(taskSchema), asyncHandler(async (req, res) => {
  const assigneeId = req.body.assignedToId || req.user!.employeeId;
  const task = await prisma.task.create({
    data: {
      title: req.body.title,
      description: req.body.description,
      assignedToId: assigneeId,
      assignedById: req.user!.employeeId,
      departmentId: req.body.departmentId || req.user!.departmentId,
      priority: req.body.priority,
      status: req.body.status,
      dueDate: req.body.dueDate ? new Date(req.body.dueDate) : null,
    },
    include: {
      assignedTo: { select: { userId: true, firstName: true, lastName: true } },
    },
  });

  if (task.assignedTo?.userId && task.assignedTo.userId !== req.user!.id) {
    await notifyUser({
      userId: task.assignedTo.userId,
      type: 'TASK_ASSIGNED',
      title: 'New Task Assigned',
      message: `You were assigned "${task.title}" (${task.priority} priority).`,
      link: '/tasks',
    });
  }

  return sendSuccess(res, task, 'Task created', 201);
}));

router.put('/:id', validateBody(taskSchema.partial()), asyncHandler(async (req, res) => {
  const existing = await prisma.task.findUnique({ where: { id: String(req.params.id) } });
  if (!existing) throw ApiError.notFound('Task not found');

  const updated = await prisma.task.update({
    where: { id: existing.id },
    data: {
      ...req.body,
      ...(req.body.dueDate ? { dueDate: new Date(req.body.dueDate) } : {}),
    },
  });
  return sendSuccess(res, updated, 'Task updated');
}));

router.post('/:id/comments', validateBody(commentSchema), asyncHandler(async (req, res) => {
  if (!req.user!.employeeId) throw ApiError.badRequest('Employee profile required to comment');
  const comment = await prisma.taskComment.create({
    data: {
      taskId: String(req.params.id),
      authorId: req.user!.employeeId,
      content: req.body.content,
    },
    include: { author: { select: { id: true, firstName: true, lastName: true } } },
  });
  return sendSuccess(res, comment, 'Comment added', 201);
}));

router.delete('/:id', asyncHandler(async (req, res) => {
  await prisma.task.delete({ where: { id: String(req.params.id) } });
  return sendSuccess(res, null, 'Task deleted');
}));

export default router;
