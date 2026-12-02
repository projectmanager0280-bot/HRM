import { NextFunction, Request, Response } from 'express';
import { prisma } from '../database/prisma';
import { ApiError } from '../utils/apiError';
import { verifyAccessToken } from '../utils/jwt';
import { PermissionCode, RoleName } from '../config/permissions';

export interface AuthenticatedUser {
  id: string;
  email: string;
  role: RoleName;
  roleDisplayName: string;
  permissions: string[];
  employeeId: string | null;
  departmentId: string | null;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}

export const authenticate = async (req: Request, _res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : null;

    if (!token) {
      return next(ApiError.unauthorized('Access token is missing'));
    }

    const decoded = verifyAccessToken(token);

    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      include: {
        role: {
          include: {
            permissions: {
              include: { permission: true },
            },
          },
        },
        employee: {
          select: {
            id: true,
            departmentId: true,
          },
        },
      },
    });

    if (!user || user.deletedAt) {
      return next(ApiError.unauthorized('User account not found'));
    }

    if (user.status !== 'ACTIVE') {
      return next(ApiError.forbidden(`Account is ${user.status.toLowerCase()}. Please contact HR.`));
    }

    req.user = {
      id: user.id,
      email: user.email,
      role: user.role.name as RoleName,
      roleDisplayName: user.role.displayName,
      permissions: user.role.permissions.map((rp) => rp.permission.code),
      employeeId: user.employee?.id ?? null,
      departmentId: user.employee?.departmentId ?? null,
    };

    next();
  } catch {
    next(ApiError.unauthorized('Invalid or expired access token'));
  }
};

export const authorizePermissions = (...requiredPermissions: PermissionCode[]) => {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(ApiError.unauthorized());
    }

    if (req.user.role === 'SUPER_ADMIN') {
      return next();
    }

    const hasAny = requiredPermissions.some((perm) => req.user!.permissions.includes(perm));
    if (!hasAny) {
      return next(ApiError.forbidden('Insufficient permissions to access this resource'));
    }

    next();
  };
};

export const authorizeRoles = (...allowedRoles: RoleName[]) => {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(ApiError.unauthorized());
    }
    if (!allowedRoles.includes(req.user.role)) {
      return next(ApiError.forbidden('Your role is not authorized for this action'));
    }
    next();
  };
};
