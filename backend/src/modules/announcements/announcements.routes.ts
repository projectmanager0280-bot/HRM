import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../../database/prisma';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendSuccess } from '../../utils/apiResponse';
import { authenticate, authorizePermissions } from '../../middleware/auth.middleware';
import { validateBody } from '../../middleware/validate.middleware';
import { PERMISSIONS } from '../../config/permissions';
import { notifyUsers } from '../../services/notification.service';

const router = Router();
router.use(authenticate);

const announcementSchema = z.object({
  title: z.string().min(3).max(180),
  content: z.string().min(5),
  category: z.enum(['COMPANY', 'HR_UPDATE', 'POLICY', 'HOLIDAY', 'EVENT', 'URGENT']).default('COMPANY'),
  isPinned: z.boolean().default(false),
  targetDepartmentId: z.string().uuid().optional().nullable(),
  targetRoleName: z.string().optional().nullable(),
  scheduledAt: z.string().optional().nullable(),
});

router.get('/', asyncHandler(async (req, res) => {
  const user = req.user!;
  const canManage = user.role === 'SUPER_ADMIN' || user.permissions.includes(PERMISSIONS.ANNOUNCEMENTS_MANAGE);

  const announcements = await prisma.announcement.findMany({
    where: canManage
      ? undefined
      : {
          AND: [
            { OR: [{ targetDepartmentId: null }, { targetDepartmentId: user.departmentId || undefined }] },
            { OR: [{ targetRoleName: null }, { targetRoleName: user.role }] },
            { OR: [{ scheduledAt: null }, { scheduledAt: { lte: new Date() } }] },
          ],
        },
    orderBy: [{ isPinned: 'desc' }, { publishedAt: 'desc' }],
    include: {
      author: { select: { firstName: true, lastName: true, avatarUrl: true } },
      targetDepartment: { select: { id: true, name: true } },
      reads: { where: { userId: user.id } },
      _count: { select: { reads: true } },
    },
  });

  const formatted = announcements.map((a) => ({
    ...a,
    isRead: a.reads.length > 0,
    acknowledged: a.reads[0]?.acknowledged || false,
    readCount: a._count.reads,
  }));

  return sendSuccess(res, formatted);
}));

router.post(
  '/',
  authorizePermissions(PERMISSIONS.ANNOUNCEMENTS_MANAGE),
  validateBody(announcementSchema),
  asyncHandler(async (req, res) => {
    const created = await prisma.announcement.create({
      data: {
        ...req.body,
        authorId: req.user!.employeeId,
        scheduledAt: req.body.scheduledAt ? new Date(req.body.scheduledAt) : null,
        publishedAt: req.body.scheduledAt ? new Date(req.body.scheduledAt) : new Date(),
      },
    });

    const targetUsers = await prisma.user.findMany({
      where: {
        status: 'ACTIVE',
        deletedAt: null,
        ...(req.body.targetRoleName ? { role: { name: req.body.targetRoleName } } : {}),
        ...(req.body.targetDepartmentId ? { employee: { departmentId: req.body.targetDepartmentId } } : {}),
      },
      select: { id: true },
    });

    await notifyUsers(
      targetUsers.map((u) => u.id),
      {
        type: 'NEW_ANNOUNCEMENT',
        title: `Announcement: ${created.title}`,
        message: created.content.slice(0, 120),
        link: '/announcements',
      }
    );

    return sendSuccess(res, created, 'Announcement published', 201);
  })
);

router.post('/:id/acknowledge', asyncHandler(async (req, res) => {
  const read = await prisma.announcementRead.upsert({
    where: { announcementId_userId: { announcementId: String(req.params.id), userId: req.user!.id } },
    update: { acknowledged: true },
    create: { announcementId: String(req.params.id), userId: req.user!.id, acknowledged: true },
  });
  return sendSuccess(res, read, 'Announcement acknowledged');
}));

router.delete(
  '/:id',
  authorizePermissions(PERMISSIONS.ANNOUNCEMENTS_MANAGE),
  asyncHandler(async (req, res) => {
    await prisma.announcement.delete({ where: { id: String(req.params.id) } });
    return sendSuccess(res, null, 'Announcement deleted');
  })
);

export default router;
