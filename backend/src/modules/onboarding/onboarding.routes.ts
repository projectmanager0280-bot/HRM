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

const createOnboardingSchema = z.object({
  employeeId: z.string().uuid(),
  targetDate: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
  tasks: z
    .array(
      z.object({
        title: z.string().min(2),
        category: z.string().default('ORIENTATION'),
        description: z.string().optional(),
      })
    )
    .optional(),
});

const createOffboardingSchema = z.object({
  employeeId: z.string().uuid(),
  resignationDate: z.string(),
  lastWorkingDate: z.string(),
  reason: z.string().optional(),
  finalSettlementAmount: z.number().min(0).optional(),
});

router.get(
  '/onboarding',
  authorizePermissions(PERMISSIONS.ONBOARDING_READ, PERMISSIONS.ONBOARDING_MANAGE),
  asyncHandler(async (_req, res) => {
    const checklists = await prisma.onboardingChecklist.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        employee: {
          select: {
            id: true,
            employeeId: true,
            firstName: true,
            lastName: true,
            joiningDate: true,
            department: { select: { name: true } },
            designation: { select: { name: true } },
          },
        },
        tasks: { orderBy: { sortOrder: 'asc' } },
      },
    });
    return sendSuccess(res, checklists);
  })
);

router.post(
  '/onboarding',
  authorizePermissions(PERMISSIONS.ONBOARDING_MANAGE),
  validateBody(createOnboardingSchema),
  asyncHandler(async (req, res) => {
    const defaultTasks = [
      { title: 'Send welcome email & portal credentials', category: 'ACCOUNT', sortOrder: 1 },
      { title: 'Collect & verify KYC, ID, and education documents', category: 'DOCUMENTS', sortOrder: 2 },
      { title: 'Issue offer & appointment letter', category: 'POLICY', sortOrder: 3 },
      { title: 'Assign laptop, monitor, and access ID card', category: 'ASSETS', sortOrder: 4 },
      { title: 'Schedule manager & team orientation', category: 'ORIENTATION', sortOrder: 5 },
      { title: 'Assign mandatory compliance training', category: 'TRAINING', sortOrder: 6 },
    ];

    const checklist = await prisma.onboardingChecklist.create({
      data: {
        employeeId: req.body.employeeId,
        targetDate: req.body.targetDate ? new Date(req.body.targetDate) : null,
        notes: req.body.notes,
        status: 'IN_PROGRESS',
        tasks: {
          create: (req.body.tasks?.length ? req.body.tasks : defaultTasks).map(
            (t: { title: string; category?: string; description?: string }, idx: number) => ({
              title: t.title,
              category: t.category || 'ORIENTATION',
              description: t.description,
              sortOrder: idx + 1,
            })
          ),
        },
      },
      include: { tasks: true, employee: true },
    });

    return sendSuccess(res, checklist, 'Onboarding workflow created', 201);
  })
);

router.patch(
  '/onboarding/tasks/:taskId',
  authorizePermissions(PERMISSIONS.ONBOARDING_MANAGE),
  asyncHandler(async (req, res) => {
    const task = await prisma.onboardingTask.findUnique({ where: { id: String(req.params.taskId) } });
    if (!task) throw ApiError.notFound('Onboarding task not found');

    const isCompleted = req.body.isCompleted !== undefined ? Boolean(req.body.isCompleted) : !task.isCompleted;
    const updatedTask = await prisma.onboardingTask.update({
      where: { id: task.id },
      data: {
        isCompleted,
        completedAt: isCompleted ? new Date() : null,
        completedById: isCompleted ? req.user!.id : null,
      },
    });

    const siblingTasks = await prisma.onboardingTask.findMany({ where: { checklistId: task.checklistId } });
    const allDone = siblingTasks.every((t) => t.isCompleted);
    await prisma.onboardingChecklist.update({
      where: { id: task.checklistId },
      data: {
        status: allDone ? 'COMPLETED' : 'IN_PROGRESS',
        completedAt: allDone ? new Date() : null,
      },
    });

    return sendSuccess(res, updatedTask, 'Task updated');
  })
);

router.get(
  '/offboarding',
  authorizePermissions(PERMISSIONS.ONBOARDING_READ, PERMISSIONS.ONBOARDING_MANAGE),
  asyncHandler(async (_req, res) => {
    const processes = await prisma.offboardingProcess.findMany({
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
        tasks: { orderBy: { createdAt: 'asc' } },
      },
    });
    return sendSuccess(res, processes);
  })
);

router.post(
  '/offboarding',
  authorizePermissions(PERMISSIONS.ONBOARDING_MANAGE),
  validateBody(createOffboardingSchema),
  asyncHandler(async (req, res) => {
    const process = await prisma.$transaction(async (tx) => {
      const created = await tx.offboardingProcess.create({
        data: {
          employeeId: req.body.employeeId,
          resignationDate: new Date(req.body.resignationDate),
          lastWorkingDate: new Date(req.body.lastWorkingDate),
          reason: req.body.reason,
          finalSettlementAmount: req.body.finalSettlementAmount,
          approvedById: req.user!.id,
          tasks: {
            create: [
              { title: 'Conduct exit interview', department: 'HR' },
              { title: 'Collect laptop, ID card & company assets', department: 'IT' },
              { title: 'Revoke email, VPN, and system access', department: 'IT' },
              { title: 'Manager knowledge transfer sign-off', department: 'MANAGER' },
              { title: 'Compute & approve final settlement', department: 'FINANCE' },
              { title: 'Issue experience & relieving letter', department: 'HR' },
            ],
          },
        },
        include: { tasks: true },
      });

      await tx.employee.update({
        where: { id: req.body.employeeId },
        data: { status: 'NOTICE_PERIOD', lifecycleStage: 'NOTICE_PERIOD' },
      });

      return created;
    });

    return sendSuccess(res, process, 'Offboarding process initiated', 201);
  })
);

router.patch(
  '/offboarding/tasks/:taskId',
  authorizePermissions(PERMISSIONS.ONBOARDING_MANAGE),
  asyncHandler(async (req, res) => {
    const task = await prisma.offboardingTask.findUnique({ where: { id: String(req.params.taskId) } });
    if (!task) throw ApiError.notFound('Offboarding task not found');

    const isCompleted = req.body.isCompleted !== undefined ? Boolean(req.body.isCompleted) : !task.isCompleted;
    const updated = await prisma.offboardingTask.update({
      where: { id: task.id },
      data: {
        isCompleted,
        completedAt: isCompleted ? new Date() : null,
        completedById: isCompleted ? req.user!.id : null,
        remarks: req.body.remarks,
      },
    });

    const allTasks = await prisma.offboardingTask.findMany({ where: { offboardingId: task.offboardingId } });
    const allDone = allTasks.every((t) => t.isCompleted);
    await prisma.offboardingProcess.update({
      where: { id: task.offboardingId },
      data: { status: allDone ? 'COMPLETED' : 'IN_PROGRESS' },
    });

    return sendSuccess(res, updated, 'Clearance item updated');
  })
);

router.patch(
  '/offboarding/:id/finalize',
  authorizePermissions(PERMISSIONS.ONBOARDING_MANAGE),
  asyncHandler(async (req, res) => {
    const proc = await prisma.offboardingProcess.findUnique({ where: { id: String(req.params.id) } });
    if (!proc) throw ApiError.notFound('Offboarding record not found');

    const updated = await prisma.$transaction(async (tx) => {
      const saved = await tx.offboardingProcess.update({
        where: { id: proc.id },
        data: {
          status: 'COMPLETED',
          exitInterviewNotes: req.body.exitInterviewNotes ?? proc.exitInterviewNotes,
          finalSettlementAmount: req.body.finalSettlementAmount ?? proc.finalSettlementAmount,
          finalSettlementPaid: req.body.finalSettlementPaid ?? true,
        },
      });
      const emp = await tx.employee.update({
        where: { id: proc.employeeId },
        data: { status: 'INACTIVE', lifecycleStage: 'ALUMNI' },
      });
      await tx.user.update({
        where: { id: emp.userId },
        data: { status: 'INACTIVE' },
      });
      await tx.refreshToken.updateMany({
        where: { userId: emp.userId, revokedAt: null },
        data: { revokedAt: new Date() },
      });
      return saved;
    });

    return sendSuccess(res, updated, 'Offboarding finalized');
  })
);

export default router;
