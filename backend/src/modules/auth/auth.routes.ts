import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendSuccess } from '../../utils/apiResponse';
import { authenticate } from '../../middleware/auth.middleware';
import { validateBody } from '../../middleware/validate.middleware';
import {
  changePasswordSchema,
  forgotPasswordSchema,
  loginSchema,
  refreshTokenSchema,
  resetPasswordSchema,
} from './auth.validator';
import {
  changeUserPassword,
  getCurrentUserProfile,
  loginUser,
  logoutSession,
  refreshSession,
  requestPasswordReset,
  resetPasswordWithToken,
} from './auth.service';
import { prisma } from '../../database/prisma';

const router = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  message: { success: false, message: 'Too many authentication attempts. Try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
});

/**
 * @openapi
 * /auth/login:
 *   post:
 *     tags: [Auth]
 *     summary: Authenticate user via Email or Employee ID
 *     security: []
 *     responses:
 *       200:
 *         description: Authenticated with access & refresh tokens
 */
router.post(
  '/login',
  authLimiter,
  validateBody(loginSchema),
  asyncHandler(async (req, res) => {
    const result = await loginUser(req.body, req);
    return sendSuccess(res, result, 'Signed in successfully');
  })
);

router.post(
  '/refresh',
  validateBody(refreshTokenSchema),
  asyncHandler(async (req, res) => {
    const result = await refreshSession(req.body.refreshToken, req);
    return sendSuccess(res, result, 'Session refreshed');
  })
);

router.post(
  '/forgot-password',
  authLimiter,
  validateBody(forgotPasswordSchema),
  asyncHandler(async (req, res) => {
    const result = await requestPasswordReset(req.body.email, req);
    return sendSuccess(
      res,
      result,
      'If an account exists for this email, password reset instructions have been issued'
    );
  })
);

router.post(
  '/reset-password',
  authLimiter,
  validateBody(resetPasswordSchema),
  asyncHandler(async (req, res) => {
    await resetPasswordWithToken(req.body.token, req.body.newPassword, req);
    return sendSuccess(res, null, 'Password has been reset successfully');
  })
);

router.post(
  '/change-password',
  authenticate,
  validateBody(changePasswordSchema),
  asyncHandler(async (req, res) => {
    await changeUserPassword(req.user!.id, req.body.currentPassword, req.body.newPassword, req);
    return sendSuccess(res, null, 'Password updated successfully');
  })
);

router.post(
  '/logout',
  authenticate,
  asyncHandler(async (req, res) => {
    await logoutSession(req.user!.id, req.body?.refreshToken, Boolean(req.body?.allDevices), req);
    return sendSuccess(res, null, 'Signed out successfully');
  })
);

router.get(
  '/me',
  authenticate,
  asyncHandler(async (req, res) => {
    const profile = await getCurrentUserProfile(req.user!.id);
    return sendSuccess(res, profile);
  })
);

router.get(
  '/sessions',
  authenticate,
  asyncHandler(async (req, res) => {
    const sessions = await prisma.refreshToken.findMany({
      where: { userId: req.user!.id, revokedAt: null, expiresAt: { gt: new Date() } },
      select: { id: true, userAgent: true, ipAddress: true, createdAt: true, expiresAt: true },
      orderBy: { createdAt: 'desc' },
    });
    return sendSuccess(res, sessions);
  })
);

export default router;
