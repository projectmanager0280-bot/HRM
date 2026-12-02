import { Router } from 'express';
import { prisma } from '../../database/prisma';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendSuccess } from '../../utils/apiResponse';
import { parsePagination } from '../../utils/pagination';
import { authenticate, authorizePermissions } from '../../middleware/auth.middleware';
import { PERMISSIONS } from '../../config/permissions';
import { createAuditLog } from '../../services/audit.service';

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
  asyncHandler(async (req, res) => {
    const existing = await prisma.companySettings.findUnique({ where: { id: 'default' } });
    const updated = await prisma.companySettings.upsert({
      where: { id: 'default' },
      update: req.body,
      create: { id: 'default', ...req.body },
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
