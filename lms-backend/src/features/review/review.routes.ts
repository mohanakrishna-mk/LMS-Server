import { Router } from 'express';
import { asyncHandler } from '@shared/utils/asyncHandler';
import { auth } from '@shared/middleware/auth.middleware';
import { validate } from '@shared/middleware/validate';
import { body } from 'express-validator';
import reviewService from './review.service';

const router = Router();

const reviewValidation = [
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be 1-5'),
  body('title').optional().isLength({ max: 200 }),
  body('comment').optional().isLength({ max: 5000 }),
];

// Get reviews for a course
router.get('/course/:courseId', asyncHandler(async (req, res) => {
  res.json(await reviewService.getCourseReviews(parseInt(req.params.courseId), req.query));
}));

// Get rating distribution
router.get('/course/:courseId/distribution', asyncHandler(async (req, res) => {
  res.json(await reviewService.getRatingDistribution(parseInt(req.params.courseId)));
}));

// Create review
router.post('/course/:courseId', auth, reviewValidation, validate, asyncHandler(async (req, res) => {
  res.status(201).json(
    await reviewService.create(req.userId!, parseInt(req.params.courseId), req.body)
  );
}));

// Update review
router.put('/:id', auth, asyncHandler(async (req, res) => {
  res.json(await reviewService.update(req.userId!, parseInt(req.params.id), req.body));
}));

// Delete review
router.delete('/:id', auth, asyncHandler(async (req, res) => {
  res.json(await reviewService.delete(req.userId!, parseInt(req.params.id)));
}));

// Mark helpful
router.post('/:id/helpful', asyncHandler(async (req, res) => {
  res.json(await reviewService.markHelpful(parseInt(req.params.id)));
}));

export default router;
