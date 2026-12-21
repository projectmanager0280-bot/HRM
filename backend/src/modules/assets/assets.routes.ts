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

const assetSchema = z.object({
  assetCode: z.string().min(2).max(40).optional(),
  name: z.string().min(2).max(120),
  category: z.enum(['LAPTOP', 'DESKTOP', 'MONITOR', 'KEYBOARD', 'MOUSE', 'MOBILE', 'ID_CARD', 'SIM_CARD', 'OTHER']),
  serialNumber: z.string().min(2).max(100),
  brand: z.string().optional().nullable(),
  model: z.string().optional().nullable(),
  purchaseDate: z.string().optional().nullable(),
  warrantyExpiry: z.string().optional().nullable(),
  condition: z.enum(['NEW', 'GOOD', 'FAIR', 'POOR']).default('GOOD'),
  status: z.enum(['AVAILABLE', 'ASSIGNED', 'UNDER_MAINTENANCE', 'RETURNED', 'DAMAGED', 'RETIRED']).default('AVAILABLE'),
  assignedToId: z.string().uuid().optional().nullable(),
  notes: z.string().optional().nullable(),
});

const assignAssetSchema = z.object({
  employeeId: z.string().uuid().nullable(),
  notes: z.string().optional(),
});

router.get('/', asyncHandler(async (req, res) => {
  const user = req.user!;
  const canManage = user.role === 'SUPER_ADMIN' || user.permissions.includes(PERMISSIONS.ASSETS_MANAGE);
  const status = typeof req.query.status === 'string' ? req.query.status : undefined;
  const category = typeof req.query.category === 'string' ? req.query.category : undefined;

  const where: Record<string, unknown> = {};
  if (status) where.status = status;
  if (category) where.category = category;
  if (!canManage) {
    if (!user.employeeId) return sendSuccess(res, []);
    where.assignedToId = user.employeeId;
  }

  const assets = await prisma.asset.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    include: {
      assignedTo: {
        select: { id: true, employeeId: true, firstName: true, lastName: true, department: { select: { name: true } } },
      },
      history: {
        orderBy: { actionDate: 'desc' },
        take: 5,
        include: { employee: { select: { firstName: true, lastName: true } } },
      },
    },
  });
  return sendSuccess(res, assets);
}));

router.post(
  '/',
  authorizePermissions(PERMISSIONS.ASSETS_MANAGE),
  validateBody(assetSchema),
  asyncHandler(async (req, res) => {
    let assetCode = req.body.assetCode;
    if (!assetCode) {
      const existingAssets = await prisma.asset.findMany({
        where: { assetCode: { startsWith: 'AST-' } },
        select: { assetCode: true },
      });
      let maxNum = 0;
      for (const row of existingAssets) {
        const num = parseInt(row.assetCode.slice(4), 10);
        if (Number.isFinite(num) && num > maxNum) maxNum = num;
      }
      assetCode = `AST-${String(maxNum + 1).padStart(4, '0')}`;
    }
    const isAssigned = Boolean(req.body.assignedToId);

    const created = await prisma.asset.create({
      data: {
        ...req.body,
        assetCode,
        purchaseDate: req.body.purchaseDate ? new Date(req.body.purchaseDate) : null,
        warrantyExpiry: req.body.warrantyExpiry ? new Date(req.body.warrantyExpiry) : null,
        status: isAssigned ? 'ASSIGNED' : req.body.status,
        assignedDate: isAssigned ? new Date() : null,
      },
    });
    return sendSuccess(res, created, 'Asset added', 201);
  })
);

router.post(
  '/:id/assign',
  authorizePermissions(PERMISSIONS.ASSETS_MANAGE),
  validateBody(assignAssetSchema),
  asyncHandler(async (req, res) => {
    const asset = await prisma.asset.findUnique({ where: { id: String(req.params.id) } });
    if (!asset) throw ApiError.notFound('Asset not found');

    const { employeeId, notes } = req.body;
    const isReturn = !employeeId;

    const updated = await prisma.$transaction(async (tx) => {
      const saved = await tx.asset.update({
        where: { id: asset.id },
        data: {
          assignedToId: employeeId,
          status: isReturn ? 'AVAILABLE' : 'ASSIGNED',
          assignedDate: isReturn ? asset.assignedDate : new Date(),
          returnDate: isReturn ? new Date() : null,
        },
      });

      await tx.assetHistory.create({
        data: {
          assetId: asset.id,
          employeeId: employeeId || asset.assignedToId,
          action: isReturn ? 'RETURNED' : 'ASSIGNED',
          notes,
          performedById: req.user!.id,
        },
      });

      return saved;
    });

    return sendSuccess(res, updated, isReturn ? 'Asset returned to inventory' : 'Asset assigned');
  })
);

router.put(
  '/:id',
  authorizePermissions(PERMISSIONS.ASSETS_MANAGE),
  validateBody(assetSchema.partial()),
  asyncHandler(async (req, res) => {
    const updated = await prisma.asset.update({
      where: { id: String(req.params.id) },
      data: {
        ...req.body,
        ...(req.body.purchaseDate ? { purchaseDate: new Date(req.body.purchaseDate) } : {}),
        ...(req.body.warrantyExpiry ? { warrantyExpiry: new Date(req.body.warrantyExpiry) } : {}),
      },
    });
    return sendSuccess(res, updated, 'Asset updated');
  })
);

export default router;
