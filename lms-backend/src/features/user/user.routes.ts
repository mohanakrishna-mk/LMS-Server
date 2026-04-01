import { Router } from 'express';
import { auth, adminOnly } from '@shared/middleware/auth.middleware';
import { asyncHandler } from '@shared/utils/asyncHandler';
import User from './user.model';
import Course from '@features/course/course.model';
import { buildPagination, formatPaginatedResponse } from '@shared/utils/pagination';
import { ApiError } from '@shared/utils/ApiError';

const router = Router();

// List users (admin) or public instructor listing
router.get('/', asyncHandler(async (req, res) => {
  const where: any = {};
  if (req.query.role) where.role = req.query.role;

  const { count, rows } = await User.findAndCountAll({
    where,
    ...buildPagination(req.query as any),
    attributes: { exclude: ['password'] },
  });
  res.json(formatPaginatedResponse('users', rows, count, req.query.skip || '0', req.query.limit || '30'));
}));

// Get user by ID (public profile)
router.get('/:id', asyncHandler(async (req, res) => {
  const user = await User.findByPk(req.params.id, {
    attributes: { exclude: ['password'] },
    include: [
      { model: Course, as: 'taughtCourses', attributes: ['id', 'title', 'slug', 'thumbnail', 'rating', 'totalEnrollments', 'status'],
        where: { status: 'published' }, required: false },
    ],
  });
  if (!user) throw ApiError.notFound('User not found');
  res.json(user);
}));

// Admin: toggle active status
router.patch('/:id/status', auth, adminOnly, asyncHandler(async (req, res) => {
  const user = await User.findByPk(req.params.id);
  if (!user) throw ApiError.notFound('User not found');
  user.isActive = !user.isActive;
  await user.save();
  res.json({ id: user.id, isActive: user.isActive });
}));

// Admin: change user role
router.patch('/:id/role', auth, adminOnly, asyncHandler(async (req, res) => {
  const { role } = req.body;
  if (!['student', 'instructor', 'admin'].includes(role)) {
    throw ApiError.badRequest('Invalid role');
  }
  const user = await User.findByPk(req.params.id);
  if (!user) throw ApiError.notFound('User not found');
  user.role = role;
  await user.save();
  res.json({ id: user.id, role: user.role });
}));

export default router;
