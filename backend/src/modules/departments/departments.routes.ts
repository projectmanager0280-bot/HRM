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

const departmentSchema = z.object({
  name: z.string().min(2).max(100).trim(),
  code: z.string().min(2).max(20).trim().toUpperCase(),
  description: z.string().optional().nullable(),
  headId: z.string().uuid().optional().nullable(),
  isActive: z.boolean().optional().default(true),
});

router.get(
  '/',
  authorizePermissions(PERMISSIONS.ORG_READ, PERMISSIONS.EMPLOYEES_READ_ALL, PERMISSIONS.EMPLOYEES_READ_TEAM),
  asyncHandler(async (req, res) => {
    const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
    const where: Record<string, unknown> = { deletedAt: null };
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { code: { contains: search, mode: 'insensitive' } },
      ];
    }

    const departments = await prisma.department.findMany({
      where,
      orderBy: { name: 'asc' },
      include: {
        _count: {
          select: {
            employees: { where: { deletedAt: null } },
            designations: true,
          },
        },
      },
    });

    const headIds = departments.map((d) => d.headId).filter((id): id is string => Boolean(id));
    const heads = headIds.length
      ? await prisma.employee.findMany({
          where: { id: { in: headIds } },
          select: { id: true, firstName: true, lastName: true, employeeId: true, avatarUrl: true },
        })
      : [];
    const headMap = new Map(heads.map((h) => [h.id, h]));

    const enriched = departments.map((d) => ({
      ...d,
      head: d.headId ? headMap.get(d.headId) || null : null,
      employeeCount: d._count.employees,
      designationCount: d._count.designations,
    }));

    return sendSuccess(res, enriched);
  })
);

router.post(
  '/',
  authorizePermissions(PERMISSIONS.ORG_MANAGE),
  validateBody(departmentSchema),
  asyncHandler(async (req, res) => {
    const created = await prisma.department.create({ data: req.body });
    await createAuditLog({
      action: 'DEPARTMENT_CREATED',
      module: 'ORGANIZATION',
      recordId: created.id,
      req,
      newValues: created,
    });
    return sendSuccess(res, created, 'Department created', 201);
  })
);

router.put(
  '/:id',
  authorizePermissions(PERMISSIONS.ORG_MANAGE),
  validateBody(departmentSchema.partial()),
  asyncHandler(async (req, res) => {
    const existing = await prisma.department.findUnique({ where: { id: String(req.params.id) } });
    if (!existing || existing.deletedAt) throw ApiError.notFound('Department not found');

    const updated = await prisma.department.update({
      where: { id: existing.id },
      data: req.body,
    });

    await createAuditLog({
      action: 'DEPARTMENT_UPDATED',
      module: 'ORGANIZATION',
      recordId: updated.id,
      req,
      previousValues: existing,
      newValues: updated,
    });
    return sendSuccess(res, updated, 'Department updated');
  })
);

router.delete(
  '/:id',
  authorizePermissions(PERMISSIONS.ORG_MANAGE),
  asyncHandler(async (req, res) => {
    const existing = await prisma.department.findUnique({
      where: { id: String(req.params.id) },
      include: { _count: { select: { employees: { where: { deletedAt: null } } } } },
    });
    if (!existing || existing.deletedAt) throw ApiError.notFound('Department not found');
    if (existing._count.employees > 0) {
      throw ApiError.badRequest('Reassign employees before deleting this department');
    }

    await prisma.department.update({
      where: { id: existing.id },
      data: { deletedAt: new Date(), isActive: false },
    });

    await createAuditLog({
      action: 'DEPARTMENT_DELETED',
      module: 'ORGANIZATION',
      recordId: existing.id,
      req,
    });
    return sendSuccess(res, null, 'Department deleted');
  })
);

export default router;
