import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../../database/prisma';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendSuccess } from '../../utils/apiResponse';
import { parsePagination } from '../../utils/pagination';
import { authenticate, authorizePermissions } from '../../middleware/auth.middleware';
import { validateBody } from '../../middleware/validate.middleware';
import { PERMISSIONS } from '../../config/permissions';
import { ApiError } from '../../utils/apiError';
import { createAuditLog } from '../../services/audit.service';
import { getHrAndAdminUserIds, notifyUser, notifyUsers } from '../../services/notification.service';

const router = Router();
router.use(authenticate);

const leaveTypeSchema = z.object({
  name: z.string().min(2).max(80),
  code: z.string().min(2).max(16).toUpperCase(),
  description: z.string().optional().nullable(),
  annualQuota: z.number().min(0).max(365),
  isPaid: z.boolean().default(true),
  allowHalfDay: z.boolean().default(true),
  carryForwardLimit: z.number().min(0).max(90).default(0),
  requiresDocument: z.boolean().default(false),
  isActive: z.boolean().default(true),
  color: z.string().default('#155DFC'),
});

const applyLeaveSchema = z.object({
  leaveTypeId: z.string().uuid(),
  startDate: z.string(),
  endDate: z.string(),
  isHalfDay: z.boolean().optional().default(false),
  halfDaySession: z.enum(['FIRST_HALF', 'SECOND_HALF']).optional().nullable(),
  reason: z.string().min(5),
  contactDuringLeave: z.string().optional().nullable(),
  documentUrl: z.string().optional().nullable(),
});

const reviewLeaveSchema = z.object({
  action: z.enum(['APPROVE', 'REJECT', 'REQUEST_CLARIFICATION']),
  comment: z.string().optional(),
});

const adjustBalanceSchema = z.object({
  employeeId: z.string().uuid(),
  leaveTypeId: z.string().uuid(),
  year: z.number().int().min(2020).max(2040),
  allocated: z.number().min(0),
  carriedForward: z.number().min(0).optional().default(0),
});

const calculateLeaveDays = (start: Date, end: Date, isHalfDay: boolean, holidayDates: Set<string> = new Set()): number => {
  if (isHalfDay) return 0.5;
  const s = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), start.getUTCDate()));
  const e = new Date(Date.UTC(end.getUTCFullYear(), end.getUTCMonth(), end.getUTCDate()));
  let count = 0;
  const cursor = new Date(s);
  while (cursor <= e) {
    const day = cursor.getUTCDay();
    const iso = cursor.toISOString().split('T')[0];
    if (day !== 0 && day !== 6 && !holidayDates.has(iso)) count += 1;
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }
  return Math.max(0.5, count);
};

router.get('/types', asyncHandler(async (_req, res) => {
  const types = await prisma.leaveType.findMany({ orderBy: { name: 'asc' } });
  return sendSuccess(res, types);
}));

router.post(
  '/types',
  authorizePermissions(PERMISSIONS.LEAVE_POLICY_MANAGE),
  validateBody(leaveTypeSchema),
  asyncHandler(async (req, res) => {
    const created = await prisma.leaveType.create({ data: req.body });

    // Initialize balance for active employees for current year
    const activeEmployees = await prisma.employee.findMany({
      where: { deletedAt: null },
      select: { id: true },
    });
    const year = new Date().getFullYear();
    if (activeEmployees.length > 0) {
      await prisma.leaveBalance.createMany({
        data: activeEmployees.map((emp) => ({
          employeeId: emp.id,
          leaveTypeId: created.id,
          year,
          allocated: created.annualQuota,
        })),
        skipDuplicates: true,
      });
    }

    return sendSuccess(res, created, 'Leave type created', 201);
  })
);

router.put(
  '/types/:id',
  authorizePermissions(PERMISSIONS.LEAVE_POLICY_MANAGE),
  validateBody(leaveTypeSchema.partial()),
  asyncHandler(async (req, res) => {
    const updated = await prisma.leaveType.update({
      where: { id: String(req.params.id) },
      data: req.body,
    });
    return sendSuccess(res, updated, 'Leave type updated');
  })
);

router.get('/balances', asyncHandler(async (req, res) => {
  const user = req.user!;
  const year = Number(req.query.year) || new Date().getFullYear();
  const targetEmployeeId =
    typeof req.query.employeeId === 'string' &&
    (user.role === 'SUPER_ADMIN' || user.permissions.includes(PERMISSIONS.LEAVE_READ_ALL))
      ? req.query.employeeId
      : user.employeeId;

  if (!targetEmployeeId) return sendSuccess(res, []);

  const balances = await prisma.leaveBalance.findMany({
    where: { employeeId: targetEmployeeId, year },
    include: { leaveType: true },
    orderBy: { leaveType: { name: 'asc' } },
  });

  const formatted = balances.map((b) => ({
    ...b,
    available: Math.max(0, b.allocated + b.carriedForward - b.used - b.pending),
  }));

  return sendSuccess(res, formatted);
}));

router.post(
  '/balances/adjust',
  authorizePermissions(PERMISSIONS.LEAVE_POLICY_MANAGE, PERMISSIONS.LEAVE_APPROVE_HR),
  validateBody(adjustBalanceSchema),
  asyncHandler(async (req, res) => {
    const { employeeId, leaveTypeId, year, allocated, carriedForward } = req.body;
    const balance = await prisma.leaveBalance.upsert({
      where: { employeeId_leaveTypeId_year: { employeeId, leaveTypeId, year } },
      update: { allocated, carriedForward },
      create: { employeeId, leaveTypeId, year, allocated, carriedForward },
    });

    await createAuditLog({
      action: 'LEAVE_BALANCE_ADJUSTED',
      module: 'LEAVE',
      recordId: balance.id,
      req,
      newValues: req.body,
    });

    return sendSuccess(res, balance, 'Leave balance updated');
  })
);

router.get('/requests', asyncHandler(async (req, res) => {
  const user = req.user!;
  const { page, limit, skip } = parsePagination(req);
  const status = typeof req.query.status === 'string' ? req.query.status : undefined;
  const scope = typeof req.query.scope === 'string' ? req.query.scope : 'default';

  const canReadAll = user.role === 'SUPER_ADMIN' || user.permissions.includes(PERMISSIONS.LEAVE_READ_ALL);
  const canReadTeam = user.permissions.includes(PERMISSIONS.LEAVE_READ_TEAM);

  const where: Record<string, unknown> = {};
  if (status) where.status = status;

  if (scope === 'mine' || (!canReadAll && !canReadTeam)) {
    if (!user.employeeId) return sendSuccess(res, [], 'Requests retrieved', 200, { page, limit, total: 0, totalPages: 0 });
    where.employeeId = user.employeeId;
  } else if (!canReadAll && canReadTeam && user.employeeId) {
    const team = await prisma.employee.findMany({
      where:
        user.role === 'DEPARTMENT_MANAGER' && user.departmentId
          ? { departmentId: user.departmentId, deletedAt: null }
          : { reportingManagerId: user.employeeId, deletedAt: null },
      select: { id: true },
    });
    where.employeeId = { in: [user.employeeId, ...team.map((t) => t.id)] };
  }

  const [requests, total] = await Promise.all([
    prisma.leaveRequest.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        leaveType: true,
        employee: {
          select: {
            id: true,
            employeeId: true,
            firstName: true,
            lastName: true,
            avatarUrl: true,
            department: { select: { name: true } },
            designation: { select: { name: true } },
          },
        },
      },
    }),
    prisma.leaveRequest.count({ where }),
  ]);

  return sendSuccess(res, requests, 'Leave requests retrieved', 200, {
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
  });
}));

router.post(
  '/requests',
  validateBody(applyLeaveSchema),
  asyncHandler(async (req, res) => {
    const empId = req.user!.employeeId;
    if (!empId) throw ApiError.badRequest('Employee profile is required to apply for leave');

    const { leaveTypeId, startDate, endDate, isHalfDay, halfDaySession, reason, contactDuringLeave, documentUrl } =
      req.body;

    const start = new Date(startDate);
    const end = new Date(endDate);
    if (end < start) throw ApiError.badRequest('End date cannot be before start date');

    const startIso = start.toISOString().split('T')[0];
    const endIso = end.toISOString().split('T')[0];
    if (isHalfDay && startIso !== endIso) {
      throw ApiError.badRequest('Half-day leave must be for a single date');
    }

    const leaveType = await prisma.leaveType.findUnique({ where: { id: leaveTypeId } });
    if (!leaveType || !leaveType.isActive) throw ApiError.badRequest('Invalid or inactive leave type');
    if (isHalfDay && !leaveType.allowHalfDay) {
      throw ApiError.badRequest(`${leaveType.name} does not allow half-day leave`);
    }

    const holidays = await prisma.holiday.findMany({
      where: { date: { gte: start, lte: end } },
      select: { date: true },
    });
    const holidaySet = new Set(holidays.map((h) => h.date.toISOString().split('T')[0]));

    const totalDays = calculateLeaveDays(start, end, isHalfDay, holidaySet);
    const year = start.getUTCFullYear();

    // Check overlap
    const overlap = await prisma.leaveRequest.findFirst({
      where: {
        employeeId: empId,
        status: { in: ['PENDING', 'MANAGER_APPROVED', 'APPROVED'] },
        startDate: { lte: end },
        endDate: { gte: start },
      },
    });
    if (overlap) {
      throw ApiError.conflict('You already have a leave request overlapping with these dates');
    }

    let balance = await prisma.leaveBalance.findUnique({
      where: { employeeId_leaveTypeId_year: { employeeId: empId, leaveTypeId, year } },
    });

    if (leaveType.isPaid) {
      const available = balance
        ? balance.allocated + balance.carriedForward - balance.used - balance.pending
        : leaveType.annualQuota;
      if (totalDays > available) {
        throw ApiError.badRequest(`Insufficient ${leaveType.name} balance (available: ${available} days)`);
      }
    }

    const created = await prisma.$transaction(async (tx) => {
      const reqRecord = await tx.leaveRequest.create({
        data: {
          employeeId: empId,
          leaveTypeId,
          startDate: start,
          endDate: end,
          totalDays,
          isHalfDay,
          halfDaySession: isHalfDay ? halfDaySession || 'FIRST_HALF' : null,
          reason,
          contactDuringLeave,
          documentUrl,
          status: 'PENDING',
        },
        include: { leaveType: true },
      });

      if (balance) {
        await tx.leaveBalance.update({
          where: { id: balance.id },
          data: { pending: { increment: totalDays } },
        });
      } else {
        await tx.leaveBalance.create({
          data: {
            employeeId: empId,
            leaveTypeId,
            year,
            allocated: leaveType.annualQuota,
            pending: totalDays,
          },
        });
      }
      return reqRecord;
    });

    const emp = await prisma.employee.findUnique({
      where: { id: empId },
      include: { reportingManager: { select: { userId: true } } },
    });
    const hrIds = await getHrAndAdminUserIds();
    const recipients = [
      ...(emp?.reportingManager?.userId ? [emp.reportingManager.userId] : []),
      ...hrIds,
    ];
    await notifyUsers(recipients, {
      type: 'LEAVE_SUBMITTED',
      title: 'New Leave Request',
      message: `${emp?.firstName} ${emp?.lastName} applied for ${totalDays} day(s) of ${leaveType.name}.`,
      link: '/leave',
    });

    return sendSuccess(res, created, 'Leave request submitted', 201);
  })
);

router.patch(
  '/requests/:id/review',
  authorizePermissions(PERMISSIONS.LEAVE_APPROVE_MANAGER, PERMISSIONS.LEAVE_APPROVE_HR),
  validateBody(reviewLeaveSchema),
  asyncHandler(async (req, res) => {
    const user = req.user!;
    const leaveReq = await prisma.leaveRequest.findUnique({
      where: { id: String(req.params.id) },
      include: {
        leaveType: true,
        employee: {
          select: {
            id: true,
            userId: true,
            firstName: true,
            lastName: true,
            reportingManagerId: true,
            departmentId: true,
          },
        },
      },
    });
    if (!leaveReq) throw ApiError.notFound('Leave request not found');
    if (['APPROVED', 'REJECTED', 'CANCELLED'].includes(leaveReq.status)) {
      throw ApiError.badRequest('This leave request is already finalized');
    }

    if (leaveReq.employeeId === user.employeeId && user.role !== 'SUPER_ADMIN') {
      throw ApiError.forbidden('You cannot approve or reject your own leave request');
    }

    const isHr = user.role === 'SUPER_ADMIN' || user.permissions.includes(PERMISSIONS.LEAVE_APPROVE_HR);
    const isManagerOfEmployee =
      Boolean(user.employeeId) &&
      (leaveReq.employee.reportingManagerId === user.employeeId ||
        (user.role === 'DEPARTMENT_MANAGER' &&
          Boolean(user.departmentId) &&
          leaveReq.employee.departmentId === user.departmentId));

    if (!isHr && !isManagerOfEmployee) {
      throw ApiError.forbidden('You can only review leave requests for your own team');
    }

    const { action, comment } = req.body;
    const settings = await prisma.companySettings.findUnique({ where: { id: 'default' } });
    const approvalLevels = settings?.leaveApprovalLevels ?? 2;

    let nextStatus = leaveReq.status;
    if (action === 'REJECT') {
      nextStatus = 'REJECTED';
    } else if (action === 'REQUEST_CLARIFICATION') {
      nextStatus = 'CLARIFICATION_REQUESTED';
    } else if (action === 'APPROVE') {
      const canFinalApprove =
        user.role === 'SUPER_ADMIN' ||
        user.role === 'ADMIN' ||
        user.role === 'HR_MANAGER' ||
        approvalLevels <= 1 ||
        leaveReq.status === 'MANAGER_APPROVED';
      if (isHr && canFinalApprove) {
        nextStatus = 'APPROVED';
      } else {
        nextStatus = 'MANAGER_APPROVED';
      }
    }

    const year = leaveReq.startDate.getFullYear();

    const updated = await prisma.$transaction(async (tx) => {
      const saved = await tx.leaveRequest.update({
        where: { id: leaveReq.id },
        data: {
          status: nextStatus,
          ...(!isHr
            ? { managerApproverId: user.id, managerApprovedAt: new Date(), managerComment: comment }
            : { hrApproverId: user.id, hrApprovedAt: new Date(), hrComment: comment }),
        },
      });

      const balance = await tx.leaveBalance.findUnique({
        where: {
          employeeId_leaveTypeId_year: {
            employeeId: leaveReq.employeeId,
            leaveTypeId: leaveReq.leaveTypeId,
            year,
          },
        },
      });

      if (balance) {
        if (nextStatus === 'APPROVED') {
          await tx.leaveBalance.update({
            where: { id: balance.id },
            data: {
              pending: Math.max(0, balance.pending - leaveReq.totalDays),
              used: { increment: leaveReq.totalDays },
            },
          });
        } else if (nextStatus === 'REJECTED') {
          await tx.leaveBalance.update({
            where: { id: balance.id },
            data: {
              pending: Math.max(0, balance.pending - leaveReq.totalDays),
            },
          });
        }
      }

      // Mark attendance as ON_LEAVE for approved dates
      if (nextStatus === 'APPROVED') {
        const cursor = new Date(leaveReq.startDate);
        while (cursor <= leaveReq.endDate) {
          const day = cursor.getUTCDay();
          if (day !== 0 && day !== 6) {
            const dOnly = new Date(Date.UTC(cursor.getUTCFullYear(), cursor.getUTCMonth(), cursor.getUTCDate()));
            await tx.attendance.upsert({
              where: { employeeId_date: { employeeId: leaveReq.employeeId, date: dOnly } },
              update: { status: leaveReq.isHalfDay ? 'HALF_DAY' : 'ON_LEAVE', remarks: leaveReq.leaveType.name },
              create: {
                employeeId: leaveReq.employeeId,
                date: dOnly,
                status: leaveReq.isHalfDay ? 'HALF_DAY' : 'ON_LEAVE',
                remarks: leaveReq.leaveType.name,
              },
            });
          }
          cursor.setUTCDate(cursor.getUTCDate() + 1);
        }
      }

      return saved;
    });

    await notifyUser({
      userId: leaveReq.employee.userId,
      type: nextStatus === 'APPROVED' ? 'LEAVE_APPROVED' : 'LEAVE_UPDATED',
      title: `Leave Request ${nextStatus.replace('_', ' ')}`,
      message: `Your ${leaveReq.leaveType.name} request (${leaveReq.totalDays} days) status is now ${nextStatus.replace('_', ' ')}.`,
      link: '/leave',
    });

    await createAuditLog({
      action: `LEAVE_${nextStatus}`,
      module: 'LEAVE',
      recordId: leaveReq.id,
      req,
      previousValues: { status: leaveReq.status },
      newValues: { status: nextStatus, comment },
    });

    return sendSuccess(res, updated, `Leave request ${nextStatus.toLowerCase().replace('_', ' ')}`);
  })
);

router.post('/requests/:id/cancel', asyncHandler(async (req, res) => {
  const leaveReq = await prisma.leaveRequest.findUnique({ where: { id: String(req.params.id) } });
  if (!leaveReq) throw ApiError.notFound('Leave request not found');
  if (leaveReq.employeeId !== req.user!.employeeId && req.user!.role !== 'SUPER_ADMIN') {
    throw ApiError.forbidden();
  }
  if (!['PENDING', 'CLARIFICATION_REQUESTED', 'MANAGER_APPROVED'].includes(leaveReq.status)) {
    throw ApiError.badRequest('Only pending leave requests can be cancelled');
  }

  const year = leaveReq.startDate.getFullYear();
  await prisma.$transaction(async (tx) => {
    await tx.leaveRequest.update({
      where: { id: leaveReq.id },
      data: { status: 'CANCELLED' },
    });

    const balance = await tx.leaveBalance.findUnique({
      where: {
        employeeId_leaveTypeId_year: {
          employeeId: leaveReq.employeeId,
          leaveTypeId: leaveReq.leaveTypeId,
          year,
        },
      },
    });
    if (balance) {
      await tx.leaveBalance.update({
        where: { id: balance.id },
        data: { pending: Math.max(0, balance.pending - leaveReq.totalDays) },
      });
    }
  });

  return sendSuccess(res, null, 'Leave request cancelled');
}));

export default router;
