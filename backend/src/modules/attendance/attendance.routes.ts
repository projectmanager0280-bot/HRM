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

const toDateOnly = (date = new Date()) => {
  const d = new Date(date);
  return new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
};

const parseTimeToMinutes = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};

const checkInSchema = z.object({
  workMode: z.enum(['ONSITE', 'HYBRID', 'REMOTE']).optional().default('ONSITE'),
  remarks: z.string().max(300).optional(),
});

const manualAttendanceSchema = z.object({
  employeeId: z.string().uuid(),
  date: z.string(),
  checkIn: z.string().optional().nullable(),
  checkOut: z.string().optional().nullable(),
  breakMinutes: z.number().int().min(0).max(300).optional().default(0),
  status: z.enum(['PRESENT', 'ABSENT', 'HALF_DAY', 'LATE', 'ON_LEAVE', 'HOLIDAY', 'WFH', 'WEEK_OFF']),
  workMode: z.enum(['ONSITE', 'HYBRID', 'REMOTE']).optional().default('ONSITE'),
  remarks: z.string().optional(),
});

const correctionRequestSchema = z.object({
  date: z.string(),
  requestedCheckIn: z.string().optional().nullable(),
  requestedCheckOut: z.string().optional().nullable(),
  requestedStatus: z
    .enum(['PRESENT', 'ABSENT', 'HALF_DAY', 'LATE', 'ON_LEAVE', 'HOLIDAY', 'WFH', 'WEEK_OFF'])
    .optional()
    .default('PRESENT'),
  reason: z.string().min(5, 'Please provide a clear reason for the correction'),
});

const reviewCorrectionSchema = z.object({
  status: z.enum(['APPROVED', 'REJECTED']),
  reviewComment: z.string().optional(),
});

router.get('/today', asyncHandler(async (req, res) => {
  if (!req.user!.employeeId) {
    return sendSuccess(res, null);
  }
  const today = toDateOnly();
  const record = await prisma.attendance.findUnique({
    where: { employeeId_date: { employeeId: req.user!.employeeId, date: today } },
  });
  return sendSuccess(res, record);
}));

router.post('/check-in', validateBody(checkInSchema), asyncHandler(async (req, res) => {
  const empId = req.user!.employeeId;
  if (!empId) throw ApiError.badRequest('Employee profile is required for attendance');

  const today = toDateOnly();
  const existing = await prisma.attendance.findUnique({
    where: { employeeId_date: { employeeId: empId, date: today } },
  });
  if (existing?.checkIn) {
    throw ApiError.conflict('You have already checked in today');
  }
  if (existing?.status === 'ON_LEAVE') {
    throw ApiError.badRequest('You are marked on approved leave today');
  }

  const employee = await prisma.employee.findUnique({
    where: { id: empId },
    include: { workShift: true },
  });
  const settings = await prisma.companySettings.findUnique({ where: { id: 'default' } });

  const shiftStart = employee?.workShift?.startTime || settings?.workStartTime || '09:30';
  const grace = employee?.workShift?.graceMinutes ?? settings?.gracePeriodMinutes ?? 15;
  const now = new Date();
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const startMinutes = parseTimeToMinutes(shiftStart);
  const lateMinutes = Math.max(0, nowMinutes - (startMinutes + grace));
  const isLate = lateMinutes > 0;

  const status =
    req.body.workMode === 'REMOTE' ? 'WFH' : isLate ? 'LATE' : 'PRESENT';

  const record = await prisma.attendance.upsert({
    where: { employeeId_date: { employeeId: empId, date: today } },
    update: {
      checkIn: now,
      isLate,
      lateMinutes,
      status,
      workMode: req.body.workMode,
      remarks: req.body.remarks,
    },
    create: {
      employeeId: empId,
      date: today,
      checkIn: now,
      isLate,
      lateMinutes,
      status,
      workMode: req.body.workMode,
      remarks: req.body.remarks,
    },
  });

  return sendSuccess(res, record, isLate ? `Checked in (${lateMinutes}m late)` : 'Checked in successfully', 201);
}));

router.post('/break-start', asyncHandler(async (req, res) => {
  const empId = req.user!.employeeId;
  if (!empId) throw ApiError.badRequest('Employee profile required');

  const today = toDateOnly();
  const record = await prisma.attendance.findUnique({
    where: { employeeId_date: { employeeId: empId, date: today } },
  });
  if (!record?.checkIn) throw ApiError.badRequest('Please check in before starting a break');
  if (record.checkOut) throw ApiError.badRequest('Cannot start break after checking out');
  if (record.breakStart && !record.breakEnd) throw ApiError.conflict('Break is already in progress');

  const updated = await prisma.attendance.update({
    where: { id: record.id },
    data: { breakStart: new Date(), breakEnd: null },
  });
  return sendSuccess(res, updated, 'Break started');
}));

router.post('/break-end', asyncHandler(async (req, res) => {
  const empId = req.user!.employeeId;
  if (!empId) throw ApiError.badRequest('Employee profile required');

  const today = toDateOnly();
  const record = await prisma.attendance.findUnique({
    where: { employeeId_date: { employeeId: empId, date: today } },
  });
  if (!record?.breakStart || record.breakEnd) {
    throw ApiError.badRequest('No active break to end');
  }

  const now = new Date();
  const addedBreak = Math.max(1, Math.round((now.getTime() - record.breakStart.getTime()) / 60000));
  const updated = await prisma.attendance.update({
    where: { id: record.id },
    data: {
      breakEnd: now,
      breakMinutes: record.breakMinutes + addedBreak,
    },
  });
  return sendSuccess(res, updated, 'Break ended');
}));

router.post('/check-out', asyncHandler(async (req, res) => {
  const empId = req.user!.employeeId;
  if (!empId) throw ApiError.badRequest('Employee profile required');

  const today = toDateOnly();
  const record = await prisma.attendance.findUnique({
    where: { employeeId_date: { employeeId: empId, date: today } },
  });
  if (!record?.checkIn) throw ApiError.badRequest('You must check in before checking out');
  if (record.checkOut) throw ApiError.conflict('You have already checked out today');

  const now = new Date();
  let breakMins = record.breakMinutes;
  let breakEnd = record.breakEnd;
  if (record.breakStart && !record.breakEnd) {
    breakMins += Math.max(0, Math.round((now.getTime() - record.breakStart.getTime()) / 60000));
    breakEnd = now;
  }

  const grossMinutes = Math.max(0, Math.round((now.getTime() - record.checkIn.getTime()) / 60000));
  const totalWorkingMinutes = Math.max(0, grossMinutes - breakMins);

  const employee = await prisma.employee.findUnique({
    where: { id: empId },
    include: { workShift: true },
  });
  const settings = await prisma.companySettings.findUnique({ where: { id: 'default' } });
  const shiftStart = employee?.workShift?.startTime || settings?.workStartTime || '09:30';
  const shiftEnd = employee?.workShift?.endTime || settings?.workEndTime || '18:30';
  const standardWorkMinutes = Math.max(
    240,
    parseTimeToMinutes(shiftEnd) - parseTimeToMinutes(shiftStart) - (employee?.workShift?.breakMinutes ?? 60)
  );

  const overtimeMinutes = Math.max(0, totalWorkingMinutes - standardWorkMinutes);
  const nowMins = now.getHours() * 60 + now.getMinutes();
  const endMins = parseTimeToMinutes(shiftEnd);
  const earlyMinutes = Math.max(0, endMins - nowMins);
  const isEarlyDeparture = earlyMinutes > 15 && totalWorkingMinutes < standardWorkMinutes;

  const finalStatus =
    totalWorkingMinutes < standardWorkMinutes / 2 && record.status !== 'WFH' ? 'HALF_DAY' : record.status;

  const updated = await prisma.attendance.update({
    where: { id: record.id },
    data: {
      checkOut: now,
      breakEnd,
      breakMinutes: breakMins,
      totalWorkingMinutes,
      overtimeMinutes,
      isEarlyDeparture,
      earlyMinutes,
      status: finalStatus,
    },
  });

  return sendSuccess(res, updated, 'Checked out successfully');
}));

router.get('/history', asyncHandler(async (req, res) => {
  const user = req.user!;
  const { page, limit, skip } = parsePagination(req);

  const canReadAll = user.role === 'SUPER_ADMIN' || user.permissions.includes(PERMISSIONS.ATTENDANCE_READ_ALL);
  const canReadTeam = user.permissions.includes(PERMISSIONS.ATTENDANCE_READ_TEAM);

  const employeeIdParam = typeof req.query.employeeId === 'string' ? req.query.employeeId : undefined;
  const departmentId = typeof req.query.departmentId === 'string' ? req.query.departmentId : undefined;
  const status = typeof req.query.status === 'string' ? req.query.status : undefined;
  const startDate = typeof req.query.startDate === 'string' ? req.query.startDate : undefined;
  const endDate = typeof req.query.endDate === 'string' ? req.query.endDate : undefined;

  const where: Record<string, unknown> = {};

  if (!canReadAll) {
    if (canReadTeam && user.employeeId) {
      const team = await prisma.employee.findMany({
        where:
          user.role === 'DEPARTMENT_MANAGER' && user.departmentId
            ? { departmentId: user.departmentId, deletedAt: null }
            : { reportingManagerId: user.employeeId, deletedAt: null },
        select: { id: true },
      });
      const allowedIds = [user.employeeId, ...team.map((t) => t.id)];
      where.employeeId = employeeIdParam && allowedIds.includes(employeeIdParam) ? employeeIdParam : { in: allowedIds };
    } else if (user.employeeId) {
      where.employeeId = user.employeeId;
    } else {
      return sendSuccess(res, [], 'Attendance retrieved', 200, { page, limit, total: 0, totalPages: 0 });
    }
  } else if (employeeIdParam) {
    where.employeeId = employeeIdParam;
  }

  if (departmentId) {
    where.employee = { departmentId };
  }
  if (status) where.status = status;
  if (startDate || endDate) {
    where.date = {
      ...(startDate ? { gte: toDateOnly(new Date(startDate)) } : {}),
      ...(endDate ? { lte: toDateOnly(new Date(endDate)) } : {}),
    };
  }

  const [records, total] = await Promise.all([
    prisma.attendance.findMany({
      where,
      skip,
      take: limit,
      orderBy: { date: 'desc' },
      include: {
        employee: {
          select: {
            id: true,
            employeeId: true,
            firstName: true,
            lastName: true,
            avatarUrl: true,
            department: { select: { id: true, name: true } },
          },
        },
      },
    }),
    prisma.attendance.count({ where }),
  ]);

  return sendSuccess(res, records, 'Attendance records retrieved', 200, {
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
  });
}));

router.post(
  '/manual',
  authorizePermissions(PERMISSIONS.ATTENDANCE_MANAGE),
  validateBody(manualAttendanceSchema),
  asyncHandler(async (req, res) => {
    const { employeeId, date, checkIn, checkOut, breakMinutes, status, workMode, remarks } = req.body;
    const dateOnly = toDateOnly(new Date(date));

    const checkInDate = checkIn ? new Date(checkIn) : null;
    const checkOutDate = checkOut ? new Date(checkOut) : null;
    if (checkInDate && checkOutDate && checkOutDate <= checkInDate) {
      throw ApiError.badRequest('Check-out time must be after check-in time');
    }
    let totalWorkingMinutes = 0;
    if (checkInDate && checkOutDate) {
      totalWorkingMinutes = Math.max(
        0,
        Math.round((checkOutDate.getTime() - checkInDate.getTime()) / 60000) - (breakMinutes || 0)
      );
    }

    const existing = await prisma.attendance.findUnique({
      where: { employeeId_date: { employeeId, date: dateOnly } },
    });

    const record = await prisma.attendance.upsert({
      where: { employeeId_date: { employeeId, date: dateOnly } },
      update: {
        checkIn: checkInDate,
        checkOut: checkOutDate,
        breakMinutes: breakMinutes || 0,
        totalWorkingMinutes,
        status,
        workMode,
        remarks,
        isManual: true,
      },
      create: {
        employeeId,
        date: dateOnly,
        checkIn: checkInDate,
        checkOut: checkOutDate,
        breakMinutes: breakMinutes || 0,
        totalWorkingMinutes,
        status,
        workMode,
        remarks,
        isManual: true,
      },
    });

    await createAuditLog({
      action: existing ? 'ATTENDANCE_CORRECTED_MANUAL' : 'ATTENDANCE_ADDED_MANUAL',
      module: 'ATTENDANCE',
      recordId: record.id,
      req,
      previousValues: existing,
      newValues: record,
    });

    return sendSuccess(res, record, 'Attendance saved', 201);
  })
);

router.get('/corrections', asyncHandler(async (req, res) => {
  const user = req.user!;
  const canManage = user.role === 'SUPER_ADMIN' || user.permissions.includes(PERMISSIONS.ATTENDANCE_MANAGE);
  const status = typeof req.query.status === 'string' ? req.query.status : undefined;

  const where: Record<string, unknown> = {};
  if (status) where.status = status;
  if (!canManage) {
    if (!user.employeeId) return sendSuccess(res, []);
    where.employeeId = user.employeeId;
  }

  const corrections = await prisma.attendanceCorrection.findMany({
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
        },
      },
    },
  });

  return sendSuccess(res, corrections);
}));

router.post(
  '/corrections',
  validateBody(correctionRequestSchema),
  asyncHandler(async (req, res) => {
    const empId = req.user!.employeeId;
    if (!empId) throw ApiError.badRequest('Employee profile required');

    const dateOnly = toDateOnly(new Date(req.body.date));
    const existingAtt = await prisma.attendance.findUnique({
      where: { employeeId_date: { employeeId: empId, date: dateOnly } },
    });

    const correction = await prisma.attendanceCorrection.create({
      data: {
        attendanceId: existingAtt?.id || null,
        employeeId: empId,
        date: dateOnly,
        requestedCheckIn: req.body.requestedCheckIn ? new Date(req.body.requestedCheckIn) : null,
        requestedCheckOut: req.body.requestedCheckOut ? new Date(req.body.requestedCheckOut) : null,
        requestedStatus: req.body.requestedStatus,
        reason: req.body.reason,
      },
    });

    const hrIds = await getHrAndAdminUserIds();
    await notifyUsers(hrIds, {
      type: 'ATTENDANCE_CORRECTION',
      title: 'Attendance Correction Requested',
      message: `An attendance correction for ${dateOnly.toISOString().split('T')[0]} requires review.`,
      link: '/attendance',
    });

    return sendSuccess(res, correction, 'Correction request submitted', 201);
  })
);

router.patch(
  '/corrections/:id/review',
  authorizePermissions(PERMISSIONS.ATTENDANCE_MANAGE),
  validateBody(reviewCorrectionSchema),
  asyncHandler(async (req, res) => {
    const correction = await prisma.attendanceCorrection.findUnique({
      where: { id: String(req.params.id) },
      include: { employee: { select: { userId: true, firstName: true, lastName: true } } },
    });
    if (!correction) throw ApiError.notFound('Correction request not found');
    if (correction.status !== 'PENDING') throw ApiError.badRequest('Correction request already reviewed');

    const updated = await prisma.$transaction(async (tx) => {
      const reviewed = await tx.attendanceCorrection.update({
        where: { id: correction.id },
        data: {
          status: req.body.status,
          reviewComment: req.body.reviewComment,
          reviewedById: req.user!.id,
          reviewedAt: new Date(),
        },
      });

      if (req.body.status === 'APPROVED') {
        const ci = correction.requestedCheckIn;
        const co = correction.requestedCheckOut;
        const mins = ci && co ? Math.max(0, Math.round((co.getTime() - ci.getTime()) / 60000) - 60) : 480;

        await tx.attendance.upsert({
          where: { employeeId_date: { employeeId: correction.employeeId, date: correction.date } },
          update: {
            checkIn: ci,
            checkOut: co,
            totalWorkingMinutes: mins,
            status: correction.requestedStatus,
            isManual: true,
            remarks: `Correction approved: ${correction.reason}`,
          },
          create: {
            employeeId: correction.employeeId,
            date: correction.date,
            checkIn: ci,
            checkOut: co,
            totalWorkingMinutes: mins,
            status: correction.requestedStatus,
            isManual: true,
            remarks: `Correction approved: ${correction.reason}`,
          },
        });
      }

      return reviewed;
    });

    await notifyUser({
      userId: correction.employee.userId,
      type: 'ATTENDANCE_CORRECTION',
      title: `Attendance Correction ${req.body.status}`,
      message: `Your attendance correction for ${correction.date.toISOString().split('T')[0]} was ${req.body.status.toLowerCase()}.`,
      link: '/attendance',
    });

    await createAuditLog({
      action: `ATTENDANCE_CORRECTION_${req.body.status}`,
      module: 'ATTENDANCE',
      recordId: correction.id,
      req,
      newValues: { status: req.body.status, comment: req.body.reviewComment },
    });

    return sendSuccess(res, updated, `Correction ${req.body.status.toLowerCase()}`);
  })
);

export default router;
