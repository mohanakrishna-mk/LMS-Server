import { Router } from 'express';
import { asyncHandler } from '@shared/utils/asyncHandler';
import { auth } from '@shared/middleware/auth.middleware';
import Notification from './notification.model';
import { ApiError } from '@shared/utils/ApiError';
import { buildPagination, formatPaginatedResponse } from '@shared/utils/pagination';
import sequelize from '@shared/database/connection';

// ─── Service ───

class NotificationService {
  async getUserNotifications(userId: number, query: Record<string, any>) {
    const where: any = { userId };
    if (query.unreadOnly === 'true') where.isRead = false;
    if (query.type) where.type = query.type;

    const { count, rows } = await Notification.findAndCountAll({
      where,
      ...buildPagination({ ...query, sortBy: 'created_at', order: 'desc' }),
    });

    return formatPaginatedResponse('notifications', rows, count, query.skip || 0, query.limit || 20);
  }

  async getUnreadCount(userId: number) {
    const count = await Notification.count({ where: { userId, isRead: false } });
    return { unreadCount: count };
  }

  async markAsRead(userId: number, notificationId: number) {
    const notification = await Notification.findOne({ where: { id: notificationId, userId } });
    if (!notification) throw ApiError.notFound('Notification not found');

    notification.isRead = true;
    notification.readAt = new Date();
    await notification.save();
    return notification;
  }

  async markAllAsRead(userId: number) {
    await Notification.update(
      { isRead: true, readAt: new Date() },
      { where: { userId, isRead: false } }
    );
    return { message: 'All notifications marked as read' };
  }

  async deleteNotification(userId: number, notificationId: number) {
    const notification = await Notification.findOne({ where: { id: notificationId, userId } });
    if (!notification) throw ApiError.notFound('Notification not found');
    await notification.destroy();
    return { id: notificationId, deleted: true };
  }

  // ─── Create notification (called by other services) ───
  async create(data: {
    userId: number;
    type: 'enrollment' | 'progress' | 'review' | 'announcement' | 'certificate' | 'system';
    title: string;
    message: string;
    data?: Record<string, any>;
  }) {
    return Notification.create(data);
  }

  // ─── Bulk create (e.g., announcements to all students) ───
  async createBulk(userIds: number[], notification: {
    type: 'enrollment' | 'progress' | 'review' | 'announcement' | 'certificate' | 'system';
    title: string;
    message: string;
    data?: Record<string, any>;
  }) {
    const records = userIds.map((userId) => ({ userId, ...notification }));
    return Notification.bulkCreate(records);
  }
}

export const notificationService = new NotificationService();

// ─── Routes ───

const router = Router();

router.get('/', auth, asyncHandler(async (req, res) => {
  res.json(await notificationService.getUserNotifications(req.userId!, req.query));
}));

router.get('/unread-count', auth, asyncHandler(async (req, res) => {
  res.json(await notificationService.getUnreadCount(req.userId!));
}));

router.patch('/:id/read', auth, asyncHandler(async (req, res) => {
  res.json(await notificationService.markAsRead(req.userId!, parseInt(req.params.id)));
}));

router.patch('/read-all', auth, asyncHandler(async (req, res) => {
  res.json(await notificationService.markAllAsRead(req.userId!));
}));

router.delete('/:id', auth, asyncHandler(async (req, res) => {
  res.json(await notificationService.deleteNotification(req.userId!, parseInt(req.params.id)));
}));

export default router;
