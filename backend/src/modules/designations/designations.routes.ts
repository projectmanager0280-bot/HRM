import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../../database/prisma';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendSuccess } from '../../utils/apiResponse';
import { authenticate, authorizePermissions } from '../../middleware/auth.middleware';
import { validateBody } from '../../middleware/validate.middleware';
import { PERMISSIONS } from '../../config/permissions';
import { ApiError } from '../../utils/apiError';
import { createAuditLog } from '../../services/audit.service';

const router = Router();
router.use(authenticate);

const designationSchema = z.object({
  name: z.string().min(2).max(100).trim(),
  level: z.number().int().min(1).max(20).default(1),
  departmentId: z.string().uuid().optional().nullable(),
  description: z.string().optional().nullable(),
  isActive: z.boolean().optional().default(true),
});

router.get(
  '/',
  authorizePermissions(PERMISSIONS.ORG_READ, PERMISSIONS.EMPLOYEES_READ_ALL, PERMISSIONS.EMPLOYEES_READ_TEAM),
  asyncHandler(async (req, res) => {
    const departmentId = typeof req.query.departmentId === 'string' ? req.query.departmentId : undefined;
    const where: Record<string, unknown> = {};
    if (departmentId) where.departmentId = departmentId;

    const designations = await prisma.designation.findMany({
      where,
      orderBy: [{ level: 'asc' }, { name: 'asc' }],
      include: {
        department: { select: { id: true, name: true, code: true } },
        _count: { select: { employees: { where: { deletedAt: null } } } },
      },
    });
    return sendSuccess(res, designations);
  })
);

router.post(
  '/',
  authorizePermissions(PERMISSIONS.ORG_MANAGE),
  validateBody(designationSchema),
  asyncHandler(async (req, res) => {
    const created = await prisma.designation.create({
      data: req.body,
      include: { department: { select: { id: true, name: true } } },
    });
    await createAuditLog({
      action: 'DESIGNATION_CREATED',
      module: 'ORGANIZATION',
      recordId: created.id,
      req,
      newValues: created,
    });
    return sendSuccess(res, created, 'Designation created', 201);
  })
);

router.put(
  '/:id',
  authorizePermissions(PERMISSIONS.ORG_MANAGE),
  validateBody(designationSchema.partial()),
  asyncHandler(async (req, res) => {
    const existing = await prisma.designation.findUnique({ where: { id: String(req.params.id) } });
    if (!existing) throw ApiError.notFound('Designation not found');

    const updated = await prisma.designation.update({
      where: { id: existing.id },
      data: req.body,
      include: { department: { select: { id: true, name: true } } },
    });
    return sendSuccess(res, updated, 'Designation updated');
  })
);

router.delete(
  '/:id',
  authorizePermissions(PERMISSIONS.ORG_MANAGE),
  asyncHandler(async (req, res) => {
    const existing = await prisma.designation.findUnique({
      where: { id: String(req.params.id) },
      include: { _count: { select: { employees: { where: { deletedAt: null } } } } },
    });
    if (!existing) throw ApiError.notFound('Designation not found');
    if (existing._count.employees > 0) {
      throw ApiError.badRequest('Reassign employees before deleting this designation');
    }
    await prisma.designation.delete({ where: { id: existing.id } });
    return sendSuccess(res, null, 'Designation deleted');
  })
);

export default router;
