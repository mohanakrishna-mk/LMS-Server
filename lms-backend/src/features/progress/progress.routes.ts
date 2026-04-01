import { Router } from 'express';
import { asyncHandler } from '@shared/utils/asyncHandler';
import { auth } from '@shared/middleware/auth.middleware';
import progressService from './progress.service';

const router = Router();

// Get all progress for a course
router.get('/course/:courseId', auth, asyncHandler(async (req, res) => {
  res.json(await progressService.getCourseProgress(req.userId!, parseInt(req.params.courseId)));
}));

// Mark lesson complete
router.post('/lessons/:lessonId/complete', auth, asyncHandler(async (req, res) => {
  res.json(await progressService.markComplete(req.userId!, parseInt(req.params.lessonId)));
}));

// Mark lesson incomplete
router.post('/lessons/:lessonId/incomplete', auth, asyncHandler(async (req, res) => {
  res.json(await progressService.markIncomplete(req.userId!, parseInt(req.params.lessonId)));
}));

// Update video watch progress
router.patch('/lessons/:lessonId/video', auth, asyncHandler(async (req, res) => {
  res.json(await progressService.updateVideoProgress(
    req.userId!,
    parseInt(req.params.lessonId),
    req.body
  ));
}));

// Save quiz/assignment score
router.post('/lessons/:lessonId/score', auth, asyncHandler(async (req, res) => {
  res.json(await progressService.saveScore(
    req.userId!,
    parseInt(req.params.lessonId),
    req.body.score
  ));
}));

export default router;
