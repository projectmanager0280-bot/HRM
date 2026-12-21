import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { prisma } from '../../database/prisma';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendSuccess } from '../../utils/apiResponse';
import { parsePagination } from '../../utils/pagination';
import { ApiError } from '../../utils/apiError';
import { authenticate, authorizePermissions } from '../../middleware/auth.middleware';
import { validateBody } from '../../middleware/validate.middleware';
import { PERMISSIONS } from '../../config/permissions';
import { createAuditLog } from '../../services/audit.service';

const router = Router();
router.use(authenticate);

const createUserSchema = z.object({
  email: z.string().email().trim().toLowerCase(),
  password: z.string().min(8),
  roleId: z.string().uuid(),
  employeeCode: z.string().optional(),
  mustChangePassword: z.boolean().optional().default(true),
});

const updateStatusSchema = z.object({
  status: z.enum(['ACTIVE', 'INACTIVE', 'SUSPENDED', 'LOCKED']),
});

const resetUserPasswordSchema = z.object({
  temporaryPassword: z.string().min(8),
  mustChangePassword: z.boolean().optional().default(true),
});

const updateRoleSchema = z.object({
  roleId: z.string().uuid(),
});

const updateRolePermissionsSchema = z.object({
  permissionIds: z.array(z.string().uuid()),
});

router.get(
  '/',
  authorizePermissions(PERMISSIONS.USERS_READ, PERMISSIONS.USERS_MANAGE),
  asyncHandler(async (req, res) => {
    const { page, limit, skip, search } = parsePagination(req);
    const status = typeof req.query.status === 'string' ? req.query.status : undefined;
    const roleId = typeof req.query.roleId === 'string' ? req.query.roleId : undefined;

    const where: Record<string, unknown> = { deletedAt: null };
    if (status) where.status = status;
    if (roleId) where.roleId = roleId;
    if (search) {
      where.OR = [
        { email: { contains: search, mode: 'insensitive' } },
        { employeeCode: { contains: search, mode: 'insensitive' } },
        { employee: { firstName: { contains: search, mode: 'insensitive' } } },
        { employee: { lastName: { contains: search, mode: 'insensitive' } } },
      ];
    }

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          email: true,
          employeeCode: true,
          status: true,
          mustChangePassword: true,
          lastLoginAt: true,
          createdAt: true,
          role: { select: { id: true, name: true, displayName: true } },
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
      }),
      prisma.user.count({ where }),
    ]);

    return sendSuccess(res, users, 'Users retrieved', 200, {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    });
  })
);

router.post(
  '/',
  authorizePermissions(PERMISSIONS.USERS_MANAGE),
  validateBody(createUserSchema),
  asyncHandler(async (req, res) => {
    const role = await prisma.role.findUnique({ where: { id: req.body.roleId } });
    if (!role) throw ApiError.badRequest('Invalid role ID');

    if (role.name === 'SUPER_ADMIN' && req.user!.role !== 'SUPER_ADMIN') {
      throw ApiError.forbidden('Only Super Admin can create Super Admin accounts');
    }

    const passwordHash = await bcrypt.hash(req.body.password, 12);
    const created = await prisma.user.create({
      data: {
        email: req.body.email,
        employeeCode: req.body.employeeCode || null,
        passwordHash,
        roleId: req.body.roleId,
        mustChangePassword: req.body.mustChangePassword,
      },
      select: {
        id: true,
        email: true,
        employeeCode: true,
        status: true,
        role: { select: { id: true, name: true, displayName: true } },
      },
    });

    await createAuditLog({
      action: 'USER_CREATED',
      module: 'USERS',
      recordId: created.id,
      req,
      newValues: { email: created.email, role: created.role.name },
    });

    return sendSuccess(res, created, 'User account created', 201);
  })
);

router.patch(
  '/:id/status',
  authorizePermissions(PERMISSIONS.USERS_MANAGE),
  validateBody(updateStatusSchema),
  asyncHandler(async (req, res) => {
    const existing = await prisma.user.findUnique({
      where: { id: String(req.params.id) },
      include: { role: true },
    });
    if (!existing) throw ApiError.notFound('User not found');

    if (existing.role.name === 'SUPER_ADMIN' && req.user!.role !== 'SUPER_ADMIN') {
      throw ApiError.forbidden('Only Super Admin can change Super Admin account status');
    }

    if (existing.id === req.user!.id && req.body.status !== 'ACTIVE') {
      throw ApiError.badRequest('You cannot deactivate your own account');
    }

    const updated = await prisma.user.update({
      where: { id: existing.id },
      data: {
        status: req.body.status,
        failedLoginAttempts: req.body.status === 'ACTIVE' ? 0 : existing.failedLoginAttempts,
        lockedUntil: req.body.status === 'ACTIVE' ? null : existing.lockedUntil,
      },
      select: { id: true, email: true, status: true },
    });

    if (req.body.status !== 'ACTIVE') {
      await prisma.refreshToken.updateMany({
        where: { userId: existing.id, revokedAt: null },
        data: { revokedAt: new Date() },
      });
    }

    await createAuditLog({
      action: 'USER_STATUS_UPDATED',
      module: 'USERS',
      recordId: existing.id,
      req,
      previousValues: { status: existing.status },
      newValues: { status: updated.status },
    });

    return sendSuccess(res, updated, `Account status updated to ${updated.status}`);
  })
);

router.patch(
  '/:id/role',
  authorizePermissions(PERMISSIONS.USERS_MANAGE, PERMISSIONS.ROLES_MANAGE),
  validateBody(updateRoleSchema),
  asyncHandler(async (req, res) => {
    const existing = await prisma.user.findUnique({
      where: { id: String(req.params.id) },
      include: { role: true },
    });
    if (!existing) throw ApiError.notFound('User not found');

    const newRole = await prisma.role.findUnique({ where: { id: req.body.roleId } });
    if (!newRole) throw ApiError.badRequest('Invalid role ID');

    if (existing.role.name === 'SUPER_ADMIN' && req.user!.role !== 'SUPER_ADMIN') {
      throw ApiError.forbidden('Only Super Admin can change Super Admin role');
    }

    if (newRole.name === 'SUPER_ADMIN' && req.user!.role !== 'SUPER_ADMIN') {
      throw ApiError.forbidden('Only Super Admin can assign Super Admin role');
    }

    const updated = await prisma.user.update({
      where: { id: existing.id },
      data: { roleId: newRole.id },
      select: {
        id: true,
        email: true,
        role: { select: { id: true, name: true, displayName: true } },
      },
    });

    await createAuditLog({
      action: 'USER_ROLE_CHANGED',
      module: 'USERS',
      recordId: existing.id,
      req,
      previousValues: { role: existing.role.name },
      newValues: { role: newRole.name },
    });

    return sendSuccess(res, updated, 'User role updated');
  })
);

router.post(
  '/:id/reset-password',
  authorizePermissions(PERMISSIONS.USERS_MANAGE),
  validateBody(resetUserPasswordSchema),
  asyncHandler(async (req, res) => {
    const user = await prisma.user.findUnique({
      where: { id: String(req.params.id) },
      include: { role: true },
    });
    if (!user) throw ApiError.notFound('User not found');

    if (user.role.name === 'SUPER_ADMIN' && req.user!.role !== 'SUPER_ADMIN') {
      throw ApiError.forbidden('Only Super Admin can reset Super Admin credentials');
    }

    const passwordHash = await bcrypt.hash(req.body.temporaryPassword, 12);
    await prisma.$transaction([
      prisma.user.update({
        where: { id: user.id },
        data: {
          passwordHash,
          mustChangePassword: req.body.mustChangePassword,
          failedLoginAttempts: 0,
          lockedUntil: null,
          status: user.status === 'LOCKED' ? 'ACTIVE' : user.status,
        },
      }),
      prisma.refreshToken.updateMany({
        where: { userId: user.id, revokedAt: null },
        data: { revokedAt: new Date() },
      }),
    ]);

    await createAuditLog({
      action: 'ADMIN_PASSWORD_RESET',
      module: 'USERS',
      recordId: user.id,
      req,
    });

    return sendSuccess(res, null, 'User credentials have been reset');
  })
);

router.get(
  '/roles/list',
  authorizePermissions(PERMISSIONS.USERS_READ, PERMISSIONS.ROLES_MANAGE, PERMISSIONS.SETTINGS_READ),
  asyncHandler(async (_req, res) => {
    const roles = await prisma.role.findMany({
      orderBy: { name: 'asc' },
      include: {
        permissions: { include: { permission: true } },
        _count: { select: { users: true } },
      },
    });
    return sendSuccess(res, roles);
  })
);

router.get(
  '/permissions/list',
  authorizePermissions(PERMISSIONS.ROLES_MANAGE, PERMISSIONS.SETTINGS_READ),
  asyncHandler(async (_req, res) => {
    const permissions = await prisma.permission.findMany({
      orderBy: [{ module: 'asc' }, { action: 'asc' }],
    });
    return sendSuccess(res, permissions);
  })
);

router.put(
  '/roles/:roleId/permissions',
  authorizePermissions(PERMISSIONS.ROLES_MANAGE),
  validateBody(updateRolePermissionsSchema),
  asyncHandler(async (req, res) => {
    const role = await prisma.role.findUnique({ where: { id: String(req.params.roleId) } });
    if (!role) throw ApiError.notFound('Role not found');
    if (role.name === 'SUPER_ADMIN') {
      throw ApiError.badRequest('Super Admin permissions cannot be restricted');
    }

    await prisma.$transaction([
      prisma.rolePermission.deleteMany({ where: { roleId: role.id } }),
      prisma.rolePermission.createMany({
        data: req.body.permissionIds.map((permissionId: string) => ({
          roleId: role.id,
          permissionId,
        })),
        skipDuplicates: true,
      }),
    ]);

    await createAuditLog({
      action: 'ROLE_PERMISSIONS_UPDATED',
      module: 'RBAC',
      recordId: role.id,
      req,
      newValues: { role: role.name, permissionCount: req.body.permissionIds.length },
    });

    return sendSuccess(res, null, 'Role permissions updated');
  })
);

export default router;
