import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { Request } from 'express';
import { prisma } from '../../database/prisma';
import { ApiError } from '../../utils/apiError';
import { hashToken, signAccessToken, signRefreshToken, verifyRefreshToken } from '../../utils/jwt';
import { createAuditLog } from '../../services/audit.service';
import { env } from '../../config/env';

const MAX_FAILED_ATTEMPTS = 5;
const LOCK_DURATION_MINUTES = 15;

export const formatUserAuthPayload = (user: {
  id: string;
  email: string;
  employeeCode: string | null;
  status: string;
  mustChangePassword: boolean;
  lastLoginAt: Date | null;
  role: {
    id: string;
    name: string;
    displayName: string;
    permissions: Array<{ permission: { code: string } }>;
  };
  employee: {
    id: string;
    employeeId: string;
    firstName: string;
    lastName: string;
    avatarUrl: string | null;
    departmentId: string | null;
    designation?: { name: string } | null;
    department?: { name: string } | null;
  } | null;
}) => ({
  id: user.id,
  email: user.email,
  employeeCode: user.employeeCode,
  status: user.status,
  mustChangePassword: user.mustChangePassword,
  lastLoginAt: user.lastLoginAt,
  role: user.role.name,
  roleDisplayName: user.role.displayName,
  permissions: user.role.permissions.map((p) => p.permission.code),
  employee: user.employee
    ? {
        id: user.employee.id,
        employeeId: user.employee.employeeId,
        firstName: user.employee.firstName,
        lastName: user.employee.lastName,
        fullName: `${user.employee.firstName} ${user.employee.lastName}`,
        avatarUrl: user.employee.avatarUrl,
        departmentId: user.employee.departmentId,
        departmentName: user.employee.department?.name ?? null,
        designationName: user.employee.designation?.name ?? null,
      }
    : null,
});

const userAuthInclude = {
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
      employeeId: true,
      firstName: true,
      lastName: true,
      avatarUrl: true,
      departmentId: true,
      department: { select: { name: true } },
      designation: { select: { name: true } },
    },
  },
};

export const loginUser = async (
  input: { identifier: string; password: string; rememberMe?: boolean },
  req: Request
) => {
  const normalized = input.identifier.trim();
  const user = await prisma.user.findFirst({
    where: {
      deletedAt: null,
      OR: [
        { email: { equals: normalized, mode: 'insensitive' } },
        { employeeCode: { equals: normalized, mode: 'insensitive' } },
      ],
    },
    include: userAuthInclude,
  });

  if (!user) {
    await createAuditLog({
      userEmail: normalized,
      action: 'FAILED_LOGIN',
      module: 'AUTH',
      req,
      newValues: { reason: 'User not found' },
    });
    throw ApiError.unauthorized('Invalid email/employee ID or password');
  }

  // Check if lock expired
  if (user.status === 'LOCKED' && user.lockedUntil && user.lockedUntil <= new Date()) {
    await prisma.user.update({
      where: { id: user.id },
      data: { status: 'ACTIVE', failedLoginAttempts: 0, lockedUntil: null },
    });
    user.status = 'ACTIVE';
    user.failedLoginAttempts = 0;
    user.lockedUntil = null;
  }

  if (user.status === 'LOCKED') {
    throw ApiError.forbidden(
      `Account is temporarily locked due to multiple failed login attempts. Try again after ${user.lockedUntil?.toLocaleTimeString() || '15 minutes'}.`
    );
  }

  if (user.status !== 'ACTIVE') {
    throw ApiError.forbidden(`Account is ${user.status.toLowerCase()}. Please contact HR or Admin.`);
  }

  const isMatch = await bcrypt.compare(input.password, user.passwordHash);
  if (!isMatch) {
    const attempts = user.failedLoginAttempts + 1;
    const shouldLock = attempts >= MAX_FAILED_ATTEMPTS;
    const lockedUntil = shouldLock
      ? new Date(Date.now() + LOCK_DURATION_MINUTES * 60 * 1000)
      : null;

    await prisma.user.update({
      where: { id: user.id },
      data: {
        failedLoginAttempts: attempts,
        status: shouldLock ? 'LOCKED' : user.status,
        lockedUntil,
      },
    });

    await createAuditLog({
      userId: user.id,
      userEmail: user.email,
      action: 'FAILED_LOGIN',
      module: 'AUTH',
      recordId: user.id,
      req,
      newValues: { attempts, locked: shouldLock },
    });

    throw ApiError.unauthorized(
      shouldLock
        ? `Account locked for ${LOCK_DURATION_MINUTES} minutes after ${MAX_FAILED_ATTEMPTS} failed attempts`
        : 'Invalid email/employee ID or password'
    );
  }

  // Reset failed attempts & record login
  await prisma.user.update({
    where: { id: user.id },
    data: {
      failedLoginAttempts: 0,
      lockedUntil: null,
      lastLoginAt: new Date(),
    },
  });

  const accessToken = signAccessToken({
    userId: user.id,
    email: user.email,
    role: user.role.name,
    employeeId: user.employee?.id ?? null,
  });

  const refreshToken = signRefreshToken(user.id);
  const expiresDays = input.rememberMe ? 30 : 7;
  await prisma.refreshToken.create({
    data: {
      userId: user.id,
      tokenHash: hashToken(refreshToken),
      userAgent: req.headers['user-agent'] || null,
      ipAddress:
        (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() ||
        req.socket?.remoteAddress ||
        null,
      expiresAt: new Date(Date.now() + expiresDays * 24 * 60 * 60 * 1000),
    },
  });

  await createAuditLog({
    userId: user.id,
    userEmail: user.email,
    action: 'LOGIN',
    module: 'AUTH',
    recordId: user.id,
    req,
  });

  return {
    accessToken,
    refreshToken,
    user: formatUserAuthPayload(user),
  };
};

export const refreshSession = async (refreshToken: string, req: Request) => {
  let decoded: { userId: string };
  try {
    decoded = verifyRefreshToken(refreshToken);
  } catch {
    throw ApiError.unauthorized('Invalid or expired refresh token');
  }

  const tokenHash = hashToken(refreshToken);
  const existing = await prisma.refreshToken.findUnique({
    where: { tokenHash },
    include: {
      user: {
        include: userAuthInclude,
      },
    },
  });

  if (!existing || existing.revokedAt || existing.expiresAt <= new Date()) {
    throw ApiError.unauthorized('Refresh session expired or revoked');
  }

  if (existing.user.status !== 'ACTIVE' || existing.user.deletedAt) {
    throw ApiError.forbidden('User account is not active');
  }

  // Rotate refresh token
  await prisma.refreshToken.update({
    where: { id: existing.id },
    data: { revokedAt: new Date() },
  });

  const newAccessToken = signAccessToken({
    userId: existing.user.id,
    email: existing.user.email,
    role: existing.user.role.name,
    employeeId: existing.user.employee?.id ?? null,
  });
  const newRefreshToken = signRefreshToken(existing.user.id);

  await prisma.refreshToken.create({
    data: {
      userId: existing.user.id,
      tokenHash: hashToken(newRefreshToken),
      userAgent: req.headers['user-agent'] || null,
      ipAddress:
        (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() ||
        req.socket?.remoteAddress ||
        null,
      expiresAt: existing.expiresAt,
    },
  });

  return {
    accessToken: newAccessToken,
    refreshToken: newRefreshToken,
    user: formatUserAuthPayload(existing.user),
  };
};

export const logoutSession = async (
  userId: string,
  refreshToken: string | undefined,
  allDevices: boolean,
  req: Request
) => {
  if (allDevices) {
    await prisma.refreshToken.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  } else if (refreshToken) {
    await prisma.refreshToken.updateMany({
      where: { userId, tokenHash: hashToken(refreshToken), revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  await createAuditLog({
    userId,
    userEmail: req.user?.email,
    action: allDevices ? 'LOGOUT_ALL_DEVICES' : 'LOGOUT',
    module: 'AUTH',
    recordId: userId,
    req,
  });
};

export const requestPasswordReset = async (email: string, req: Request) => {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || user.deletedAt) {
    // Do not leak user existence
    return { sent: true };
  }

  const rawToken = crypto.randomBytes(32).toString('hex');
  await prisma.passwordResetToken.create({
    data: {
      userId: user.id,
      tokenHash: hashToken(rawToken),
      expiresAt: new Date(Date.now() + 60 * 60 * 1000), // 1 hour
    },
  });

  await createAuditLog({
    userId: user.id,
    userEmail: user.email,
    action: 'PASSWORD_RESET_REQUESTED',
    module: 'AUTH',
    recordId: user.id,
    req,
  });

  // In development mode, return reset token preview so local testing works without an external SMTP relay
  return {
    sent: true,
    ...(env.isProd ? {} : { devResetToken: rawToken }),
  };
};

export const resetPasswordWithToken = async (
  token: string,
  newPassword: string,
  req: Request
) => {
  const tokenHash = hashToken(token);
  const record = await prisma.passwordResetToken.findUnique({
    where: { tokenHash },
    include: { user: true },
  });

  if (!record || record.usedAt || record.expiresAt <= new Date()) {
    throw ApiError.badRequest('Reset token is invalid or has expired');
  }

  const passwordHash = await bcrypt.hash(newPassword, 12);

  await prisma.$transaction([
    prisma.user.update({
      where: { id: record.userId },
      data: {
        passwordHash,
        mustChangePassword: false,
        failedLoginAttempts: 0,
        lockedUntil: null,
        status: record.user.status === 'LOCKED' ? 'ACTIVE' : record.user.status,
      },
    }),
    prisma.passwordResetToken.update({
      where: { id: record.id },
      data: { usedAt: new Date() },
    }),
    prisma.refreshToken.updateMany({
      where: { userId: record.userId, revokedAt: null },
      data: { revokedAt: new Date() },
    }),
  ]);

  await createAuditLog({
    userId: record.userId,
    userEmail: record.user.email,
    action: 'PASSWORD_RESET_COMPLETED',
    module: 'AUTH',
    recordId: record.userId,
    req,
  });
};

export const changeUserPassword = async (
  userId: string,
  currentPassword: string,
  newPassword: string,
  req: Request
) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw ApiError.notFound('User not found');

  const isMatch = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!isMatch) {
    throw ApiError.badRequest('Current password is incorrect');
  }

  const sameAsCurrent = await bcrypt.compare(newPassword, user.passwordHash);
  if (sameAsCurrent) {
    throw ApiError.badRequest('New password must be different from current password');
  }

  const passwordHash = await bcrypt.hash(newPassword, 12);
  await prisma.user.update({
    where: { id: userId },
    data: {
      passwordHash,
      mustChangePassword: false,
    },
  });

  await createAuditLog({
    userId,
    userEmail: user.email,
    action: 'PASSWORD_CHANGED',
    module: 'AUTH',
    recordId: userId,
    req,
  });
};

export const getCurrentUserProfile = async (userId: string) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: userAuthInclude,
  });
  if (!user || user.deletedAt) throw ApiError.notFound('User not found');
  return formatUserAuthPayload(user);
};
