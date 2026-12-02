import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app';
import { ROLE_PERMISSION_MATRIX, ROLES, PERMISSIONS } from '../src/config/permissions';
import { signAccessToken, verifyAccessToken } from '../src/utils/jwt';

describe('PulseHR Backend Core & Security Verification', () => {
  const app = createApp();

  it('returns healthy status from /api/v1/health', async () => {
    const res = await request(app).get('/api/v1/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.message).toContain('healthy');
  });

  it('rejects unauthenticated requests to protected endpoints', async () => {
    const endpoints = [
      '/api/v1/employees',
      '/api/v1/dashboard',
      '/api/v1/payroll/runs',
      '/api/v1/attendance/history',
      '/api/v1/leave/requests',
      '/api/v1/settings/audit-logs',
    ];
    for (const url of endpoints) {
      const res = await request(app).get(url);
      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    }
  });

  it('validates login input payload with Zod', async () => {
    const res = await request(app).post('/api/v1/auth/login').send({ identifier: '', password: '' });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toBe('Validation failed');
  });

  it('returns 404 JSON on unknown routes', async () => {
    const res = await request(app).get('/api/v1/non-existent-route');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });

  it('signs and verifies JWT access tokens accurately', () => {
    const token = signAccessToken({
      userId: 'user-123',
      email: 'admin@pulsehr.io',
      role: 'ADMIN',
      employeeId: 'emp-123',
    });
    const decoded = verifyAccessToken(token);
    expect(decoded.userId).toBe('user-123');
    expect(decoded.role).toBe('ADMIN');
  });

  it('enforces strict RBAC separation between roles', () => {
    expect(ROLE_PERMISSION_MATRIX[ROLES.EMPLOYEE]).not.toContain(PERMISSIONS.PAYROLL_APPROVE);
    expect(ROLE_PERMISSION_MATRIX[ROLES.EMPLOYEE]).not.toContain(PERMISSIONS.EMPLOYEES_CREATE);
    expect(ROLE_PERMISSION_MATRIX[ROLES.HR_EXECUTIVE]).not.toContain(PERMISSIONS.PAYROLL_APPROVE);
    expect(ROLE_PERMISSION_MATRIX[ROLES.HR_MANAGER]).toContain(PERMISSIONS.PAYROLL_PREPARE);
    expect(ROLE_PERMISSION_MATRIX[ROLES.ADMIN]).toContain(PERMISSIONS.PAYROLL_APPROVE);
    expect(ROLE_PERMISSION_MATRIX[ROLES.SUPER_ADMIN]).toContain(PERMISSIONS.ROLES_MANAGE);
  });
});
