import { Router } from 'express';
import { prisma } from '../../database/prisma';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendSuccess } from '../../utils/apiResponse';
import { authenticate } from '../../middleware/auth.middleware';

const router = Router();
router.use(authenticate);

router.get('/', asyncHandler(async (req, res) => {
  const [notifications, unreadCount] = await Promise.all([
    prisma.notification.findMany({
      where: { userId: req.user!.id },
      orderBy: { createdAt: 'desc' },
      take: 50,
    }),
    prisma.notification.count({ where: { userId: req.user!.id, isRead: false } }),
  ]);

  return sendSuccess(res, { notifications, unreadCount });
}));

router.patch('/:id/read', asyncHandler(async (req, res) => {
  await prisma.notification.updateMany({
    where: { id: String(req.params.id), userId: req.user!.id },
    data: { isRead: true, readAt: new Date() },
  });
  return sendSuccess(res, null, 'Marked as read');
}));

router.post('/read-all', asyncHandler(async (req, res) => {
  await prisma.notification.updateMany({
    where: { userId: req.user!.id, isRead: false },
    data: { isRead: true, readAt: new Date() },
  });
  return sendSuccess(res, null, 'All notifications marked as read');
}));

router.get('/preferences', asyncHandler(async (req, res) => {
  const pref = await prisma.notificationPreference.upsert({
    where: { userId: req.user!.id },
    update: {},
    create: { userId: req.user!.id },
  });
  return sendSuccess(res, pref);
}));

router.put('/preferences', asyncHandler(async (req, res) => {
  const pref = await prisma.notificationPreference.upsert({
    where: { userId: req.user!.id },
    update: req.body,
    create: { userId: req.user!.id, ...req.body },
  });
  return sendSuccess(res, pref, 'Notification preferences updated');
}));

export default router;
