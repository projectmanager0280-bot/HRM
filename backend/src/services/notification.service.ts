import { prisma } from '../database/prisma';

export interface CreateNotificationInput {
  userId: string;
  type: string;
  title: string;
  message: string;
  link?: string;
}

export const notifyUser = async (input: CreateNotificationInput): Promise<void> => {
  try {
    await prisma.notification.create({
      data: {
        userId: input.userId,
        type: input.type,
        title: input.title,
        message: input.message,
        link: input.link,
      },
    });
  } catch (err) {
    console.error('Failed to create notification:', err);
  }
};

export const notifyUsers = async (
  userIds: string[],
  payload: Omit<CreateNotificationInput, 'userId'>
): Promise<void> => {
  const uniqueIds = [...new Set(userIds.filter(Boolean))];
  if (uniqueIds.length === 0) return;

  try {
    await prisma.notification.createMany({
      data: uniqueIds.map((userId) => ({
        userId,
        type: payload.type,
        title: payload.title,
        message: payload.message,
        link: payload.link,
      })),
    });
  } catch (err) {
    console.error('Failed to batch-create notifications:', err);
  }
};

export const getHrAndAdminUserIds = async (): Promise<string[]> => {
  const users = await prisma.user.findMany({
    where: {
      status: 'ACTIVE',
      deletedAt: null,
      role: {
        name: { in: ['SUPER_ADMIN', 'ADMIN', 'HR_MANAGER', 'HR_EXECUTIVE'] },
      },
    },
    select: { id: true },
  });
  return users.map((u) => u.id);
};
