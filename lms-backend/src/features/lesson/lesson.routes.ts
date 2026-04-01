import { Router } from 'express';
import { asyncHandler } from '@shared/utils/asyncHandler';
import { auth, instructorOnly } from '@shared/middleware/auth.middleware';
import { validate } from '@shared/middleware/validate';
import { body } from 'express-validator';
import lessonService from './lesson.service';

const router = Router();

// ─── Validation ───
const sectionValidation = [
  body('title').notEmpty().isLength({ min: 2, max: 200 }).withMessage('Section title is required (2-200 chars)'),
  body('description').optional().isLength({ max: 2000 }),
];

const lessonValidation = [
  body('title').notEmpty().isLength({ min: 2, max: 200 }).withMessage('Lesson title is required (2-200 chars)'),
  body('type').optional().isIn(['video', 'text', 'quiz', 'assignment']),
  body('content').optional(),
  body('videoUrl').optional().isURL(),
  body('videoDuration').optional().isInt({ min: 0 }),
  body('isFreePreview').optional().isBoolean(),
];

// ═══════════════════════════════
// SECTION ROUTES
// ═══════════════════════════════

// Get all sections + lessons for a course
router.get('/course/:courseId/sections', asyncHandler(async (req, res) => {
  res.json(await lessonService.getSections(parseInt(req.params.courseId)));
}));

// Create section
router.post('/course/:courseId/sections', auth, instructorOnly, sectionValidation, validate,
  asyncHandler(async (req, res) => {
    res.status(201).json(
      await lessonService.createSection(parseInt(req.params.courseId), req.userId!, req.body)
    );
  })
);

// Update section
router.put('/sections/:id', auth, instructorOnly, asyncHandler(async (req, res) => {
  res.json(await lessonService.updateSection(parseInt(req.params.id), req.userId!, req.body));
}));

// Delete section
router.delete('/sections/:id', auth, instructorOnly, asyncHandler(async (req, res) => {
  res.json(await lessonService.deleteSection(parseInt(req.params.id), req.userId!));
}));

// Reorder sections
router.patch('/course/:courseId/sections/reorder', auth, instructorOnly, asyncHandler(async (req, res) => {
  res.json(await lessonService.reorderSections(parseInt(req.params.courseId), req.userId!, req.body.orderedIds));
}));

// ═══════════════════════════════
// LESSON ROUTES
// ═══════════════════════════════

// Get single lesson
router.get('/:id', asyncHandler(async (req, res) => {
  res.json(await lessonService.getLesson(parseInt(req.params.id)));
}));

// Create lesson in a section
router.post('/sections/:sectionId', auth, instructorOnly, lessonValidation, validate,
  asyncHandler(async (req, res) => {
    res.status(201).json(
      await lessonService.createLesson(parseInt(req.params.sectionId), req.userId!, req.body)
    );
  })
);

// Update lesson
router.put('/:id', auth, instructorOnly, asyncHandler(async (req, res) => {
  res.json(await lessonService.updateLesson(parseInt(req.params.id), req.userId!, req.body));
}));

// Delete lesson
router.delete('/:id', auth, instructorOnly, asyncHandler(async (req, res) => {
  res.json(await lessonService.deleteLesson(parseInt(req.params.id), req.userId!));
}));

// Toggle publish
router.patch('/:id/publish', auth, instructorOnly, asyncHandler(async (req, res) => {
  res.json(await lessonService.togglePublish(parseInt(req.params.id), req.userId!));
}));

// Reorder lessons in section
router.patch('/sections/:sectionId/reorder', auth, instructorOnly, asyncHandler(async (req, res) => {
  res.json(await lessonService.reorderLessons(parseInt(req.params.sectionId), req.userId!, req.body.orderedIds));
}));

export default router;
