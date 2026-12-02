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

const branchSchema = z.object({
  name: z.string().min(2).max(120).trim(),
  code: z.string().min(2).max(20).trim().toUpperCase(),
  address: z.string().optional().nullable(),
  city: z.string().min(2),
  state: z.string().optional().nullable(),
  country: z.string().default('India'),
  workMode: z.enum(['ONSITE', 'HYBRID', 'REMOTE']).default('ONSITE'),
  phone: z.string().optional().nullable(),
  isHeadquarters: z.boolean().optional().default(false),
  isActive: z.boolean().optional().default(true),
});

const shiftSchema = z.object({
  name: z.string().min(2).max(80),
  startTime: z.string().regex(/^\d{2}:\d{2}$/),
  endTime: z.string().regex(/^\d{2}:\d{2}$/),
  breakMinutes: z.number().int().min(0).max(180).default(60),
  graceMinutes: z.number().int().min(0).max(60).default(15),
  isDefault: z.boolean().optional().default(false),
});

router.get(
  '/branches',
  authorizePermissions(PERMISSIONS.ORG_READ, PERMISSIONS.EMPLOYEES_READ_ALL),
  asyncHandler(async (_req, res) => {
    const branches = await prisma.branch.findMany({
      orderBy: [{ isHeadquarters: 'desc' }, { name: 'asc' }],
      include: { _count: { select: { employees: { where: { deletedAt: null } } } } },
    });
    return sendSuccess(res, branches);
  })
);

router.post(
  '/branches',
  authorizePermissions(PERMISSIONS.ORG_MANAGE),
  validateBody(branchSchema),
  asyncHandler(async (req, res) => {
    const branch = await prisma.branch.create({ data: req.body });
    return sendSuccess(res, branch, 'Branch created', 201);
  })
);

router.put(
  '/branches/:id',
  authorizePermissions(PERMISSIONS.ORG_MANAGE),
  validateBody(branchSchema.partial()),
  asyncHandler(async (req, res) => {
    const existing = await prisma.branch.findUnique({ where: { id: String(req.params.id) } });
    if (!existing) throw ApiError.notFound('Branch not found');
    const updated = await prisma.branch.update({ where: { id: existing.id }, data: req.body });
    return sendSuccess(res, updated, 'Branch updated');
  })
);

router.get(
  '/shifts',
  authorizePermissions(PERMISSIONS.ORG_READ, PERMISSIONS.SETTINGS_READ),
  asyncHandler(async (_req, res) => {
    const shifts = await prisma.workShift.findMany({ orderBy: { name: 'asc' } });
    return sendSuccess(res, shifts);
  })
);

router.post(
  '/shifts',
  authorizePermissions(PERMISSIONS.ORG_MANAGE, PERMISSIONS.SETTINGS_MANAGE),
  validateBody(shiftSchema),
  asyncHandler(async (req, res) => {
    const shift = await prisma.workShift.create({ data: req.body });
    return sendSuccess(res, shift, 'Work shift created', 201);
  })
);

router.get(
  '/chart',
  authorizePermissions(PERMISSIONS.ORG_READ),
  asyncHandler(async (_req, res) => {
    const employees = await prisma.employee.findMany({
      where: { deletedAt: null, status: { not: 'TERMINATED' } },
      select: {
        id: true,
        employeeId: true,
        firstName: true,
        lastName: true,
        avatarUrl: true,
        workEmail: true,
        reportingManagerId: true,
        status: true,
        department: { select: { id: true, name: true } },
        designation: { select: { id: true, name: true, level: true } },
        branch: { select: { id: true, name: true } },
      },
      orderBy: [{ designation: { level: 'asc' } }, { firstName: 'asc' }],
    });

    type OrgNode = (typeof employees)[number] & { fullName: string; children: OrgNode[] };
    const nodeMap = new Map<string, OrgNode>();
    employees.forEach((emp) => {
      nodeMap.set(emp.id, {
        ...emp,
        fullName: `${emp.firstName} ${emp.lastName}`,
        children: [],
      });
    });

    const roots: OrgNode[] = [];
    nodeMap.forEach((node) => {
      if (node.reportingManagerId && nodeMap.has(node.reportingManagerId) && node.reportingManagerId !== node.id) {
        nodeMap.get(node.reportingManagerId)!.children.push(node);
      } else {
        roots.push(node);
      }
    });

    return sendSuccess(res, { roots, totalNodes: employees.length });
  })
);

export default router;
