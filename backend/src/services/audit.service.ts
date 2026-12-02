import { Request } from 'express';
import { Prisma } from '@prisma/client';
import { prisma } from '../database/prisma';

export interface AuditInput {
  userId?: string | null;
  userEmail?: string | null;
  action: string;
  module: string;
  recordId?: string | null;
  req?: Request;
  previousValues?: unknown;
  newValues?: unknown;
}

const sanitizeForAudit = (val: unknown): Prisma.InputJsonValue | undefined => {
  if (val === undefined || val === null) return undefined;
  const clone = JSON.parse(JSON.stringify(val));
  const redactKeys = ['password', 'passwordHash', 'token', 'refreshToken', 'accountNumber'];
  const walk = (obj: unknown) => {
    if (obj && typeof obj === 'object') {
      if (Array.isArray(obj)) {
        obj.forEach(walk);
      } else {
        for (const key of Object.keys(obj as Record<string, unknown>)) {
          if (redactKeys.some((rk) => key.toLowerCase().includes(rk.toLowerCase()))) {
            (obj as Record<string, unknown>)[key] = '[REDACTED]';
          } else {
            walk((obj as Record<string, unknown>)[key]);
          }
        }
      }
    }
  };
  walk(clone);
  return clone as Prisma.InputJsonValue;
};

export const createAuditLog = async (input: AuditInput): Promise<void> => {
  try {
    const ipAddress =
      (input.req?.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() ||
      input.req?.socket?.remoteAddress ||
      null;
    const userAgent = input.req?.headers['user-agent'] || null;

    await prisma.auditLog.create({
      data: {
        userId: input.userId ?? input.req?.user?.id ?? null,
        userEmail: input.userEmail ?? input.req?.user?.email ?? null,
        action: input.action,
        module: input.module,
        recordId: input.recordId ?? null,
        ipAddress,
        userAgent,
        previousValues: sanitizeForAudit(input.previousValues),
        newValues: sanitizeForAudit(input.newValues),
      },
    });
  } catch (error) {
    console.error('Failed to write audit log:', error);
  }
};
