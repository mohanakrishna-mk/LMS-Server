import { body } from 'express-validator';

export const loginValidation = [
  body('username').notEmpty().withMessage('Username or email is required'),
  body('password').isLength({ min: 4 }).withMessage('Password must be at least 4 characters'),
];

export const registerValidation = [
  body('username').notEmpty().isLength({ min: 3, max: 50 }).withMessage('Username must be 3-50 characters'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('firstName').optional().isLength({ max: 50 }),
  body('lastName').optional().isLength({ max: 50 }),
  body('role').optional().isIn(['student', 'instructor']).withMessage('Role must be student or instructor'),
];

export const updateProfileValidation = [
  body('firstName').optional().isLength({ max: 50 }),
  body('lastName').optional().isLength({ max: 50 }),
  body('bio').optional().isLength({ max: 2000 }),
];

export const changePasswordValidation = [
  body('currentPassword').notEmpty().withMessage('Current password is required'),
  body('newPassword').isLength({ min: 6 }).withMessage('New password must be at least 6 characters'),
];
