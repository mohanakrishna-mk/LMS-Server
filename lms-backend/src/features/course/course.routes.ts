import { Router } from 'express';
import { asyncHandler } from '@shared/utils/asyncHandler';
import { auth, optionalAuth, instructorOnly } from '@shared/middleware/auth.middleware';
import { validate } from '@shared/middleware/validate';
import { createCourseValidation, updateCourseValidation } from './course.validation';
import courseService from './course.service';

const router = Router();

// ─── Public routes ───
router.get('/', asyncHandler(async (req, res) => {
  res.json(await courseService.getAll(req.query));
}));

router.get('/search', asyncHandler(async (req, res) => {
  res.json(await courseService.search(req.query.q as string, req.query));
}));

router.get('/featured', asyncHandler(async (req, res) => {
  res.json(await courseService.getFeatured());
}));

router.get('/category/:slug', asyncHandler(async (req, res) => {
  res.json(await courseService.getByCategory(req.params.slug, req.query));
}));

router.get('/slug/:slug', optionalAuth, asyncHandler(async (req, res) => {
  res.json(await courseService.getBySlug(req.params.slug));
}));

// ─── Instructor routes ───
router.get('/my-courses', auth, instructorOnly, asyncHandler(async (req, res) => {
  res.json(await courseService.getInstructorCourses(req.userId!, req.query));
}));

router.post('/', auth, instructorOnly, createCourseValidation, validate, asyncHandler(async (req, res) => {
  res.status(201).json(await courseService.create(req.userId!, req.body));
}));

router.put('/:id', auth, instructorOnly, updateCourseValidation, validate, asyncHandler(async (req, res) => {
  res.json(await courseService.update(parseInt(req.params.id), req.userId!, req.body));
}));

router.patch('/:id/status', auth, instructorOnly, asyncHandler(async (req, res) => {
  res.json(await courseService.updateStatus(parseInt(req.params.id), req.userId!, req.body.status));
}));

router.delete('/:id', auth, instructorOnly, asyncHandler(async (req, res) => {
  res.json(await courseService.delete(parseInt(req.params.id), req.userId!));
}));

export default router;
