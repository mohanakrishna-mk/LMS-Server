import { body } from 'express-validator';

export const createCourseValidation = [
  body('title').notEmpty().isLength({ min: 5, max: 200 }).withMessage('Title must be 5-200 characters'),
  body('description').optional().isLength({ max: 10000 }),
  body('shortDescription').optional().isLength({ max: 500 }),
  body('categoryId').optional().isInt(),
  body('level').optional().isIn(['beginner', 'intermediate', 'advanced', 'all-levels']),
  body('language').optional().isLength({ max: 30 }),
  body('price').optional().isFloat({ min: 0 }),
  body('discountPrice').optional().isFloat({ min: 0 }),
  body('tags').optional().isArray(),
  body('requirements').optional().isArray(),
  body('whatYouLearn').optional().isArray(),
];

export const updateCourseValidation = [
  body('title').optional().isLength({ min: 5, max: 200 }),
  body('description').optional().isLength({ max: 10000 }),
  body('shortDescription').optional().isLength({ max: 500 }),
  body('categoryId').optional().isInt(),
  body('level').optional().isIn(['beginner', 'intermediate', 'advanced', 'all-levels']),
  body('price').optional().isFloat({ min: 0 }),
  body('discountPrice').optional().isFloat({ min: 0 }),
  body('status').optional().isIn(['draft', 'under-review', 'published', 'archived']),
];
