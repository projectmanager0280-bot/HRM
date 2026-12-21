import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../../database/prisma';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendSuccess } from '../../utils/apiResponse';
import { parsePagination } from '../../utils/pagination';
import { authenticate, authorizePermissions } from '../../middleware/auth.middleware';
import { validateBody } from '../../middleware/validate.middleware';
import { PERMISSIONS } from '../../config/permissions';
import { createAuditLog } from '../../services/audit.service';

const companySettingsSchema = z.object({
  companyName: z.string().min(2).max(150).optional(),
  logoUrl: z.string().max(500).optional().nullable(),
  address: z.string().max(300).optional().nullable(),
  phone: z.string().max(40).optional().nullable(),
  email: z.string().email().optional().nullable().or(z.literal('')),
  website: z.string().max(200).optional().nullable(),
  primaryColor: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
  secondaryColor: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
  accentColor: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
  textColor: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
  borderColor: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
  timezone: z.string().max(60).optional(),
  currency: z.string().min(2).max(10).optional(),
  employeeIdPrefix: z.string().min(2).max(10).optional(),
  workStartTime: z.string().regex(/^\d{2}:\d{2}$/).optional(),
  workEndTime: z.string().regex(/^\d{2}:\d{2}$/).optional(),
  gracePeriodMinutes: z.number().int().min(0).max(120).optional(),
  breakDurationMinutes: z.number().int().min(0).max(240).optional(),
  overtimeEnabled: z.boolean().optional(),
  overtimeMultiplier: z.number().min(1).max(5).optional(),
  workDays: z.array(z.string()).optional(),
  probationDaysDefault: z.number().int().min(0).max(365).optional(),
  payrollCycleDay: z.number().int().min(1).max(28).optional(),
  leaveApprovalLevels: z.number().int().min(1).max(3).optional(),
});

const router = Router();
router.use(authenticate);

router.get('/company', asyncHandler(async (_req, res) => {
  const settings = await prisma.companySettings.upsert({
    where: { id: 'default' },
    update: {},
    create: { id: 'default' },
  });
  return sendSuccess(res, settings);
}));

router.put(
  '/company',
  authorizePermissions(PERMISSIONS.SETTINGS_MANAGE),
  validateBody(companySettingsSchema),
  asyncHandler(async (req, res) => {
    const existing = await prisma.companySettings.findUnique({ where: { id: 'default' } });
    const data = {
      ...req.body,
      ...(req.body.email === '' ? { email: null } : {}),
    };
    const updated = await prisma.companySettings.upsert({
      where: { id: 'default' },
      update: data,
      create: { id: 'default', ...data },
    });

    await createAuditLog({
      action: 'COMPANY_SETTINGS_UPDATED',
      module: 'SETTINGS',
      recordId: 'default',
      req,
      previousValues: existing,
      newValues: updated,
    });

    return sendSuccess(res, updated, 'Settings saved');
  })
);

router.get(
  '/audit-logs',
  authorizePermissions(PERMISSIONS.AUDIT_READ),
  asyncHandler(async (req, res) => {
    const { page, limit, skip, search } = parsePagination(req);
    const moduleFilter = typeof req.query.module === 'string' && req.query.module ? req.query.module : undefined;

    const where: Record<string, unknown> = {};
    if (moduleFilter) where.module = moduleFilter;
    if (search) {
      where.OR = [
        { userEmail: { contains: search, mode: 'insensitive' } },
        { action: { contains: search, mode: 'insensitive' } },
        { module: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [logs, total] = await Promise.all([
      prisma.auditLog.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.auditLog.count({ where }),
    ]);

    return sendSuccess(res, logs, 'Audit logs retrieved', 200, {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    });
  })
);

export default router;
