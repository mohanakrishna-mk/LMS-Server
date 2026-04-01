import { Router } from 'express';
import { asyncHandler } from '@shared/utils/asyncHandler';
import { auth } from '@shared/middleware/auth.middleware';
import { validate } from '@shared/middleware/validate';
import { authLimiter } from '@shared/middleware/rateLimiter';
import {
  loginValidation, registerValidation,
  updateProfileValidation, changePasswordValidation,
} from './auth.validation';
import authService from './auth.service';

const router = Router();

// Public
router.post('/login', authLimiter, loginValidation, validate, asyncHandler(async (req, res) => {
  res.json(await authService.login(req.body.username, req.body.password));
}));

router.post('/register', registerValidation, validate, asyncHandler(async (req, res) => {
  res.status(201).json(await authService.register(req.body));
}));

router.post('/refresh', asyncHandler(async (req, res) => {
  res.json(await authService.refreshToken(req.body.refreshToken));
}));

// Protected
router.get('/me', auth, asyncHandler(async (req, res) => {
  res.json(await authService.getMe(req.userId!));
}));

router.patch('/me', auth, updateProfileValidation, validate, asyncHandler(async (req, res) => {
  res.json(await authService.updateProfile(req.userId!, req.body));
}));

router.post('/change-password', auth, changePasswordValidation, validate, asyncHandler(async (req, res) => {
  res.json(await authService.changePassword(req.userId!, req.body.currentPassword, req.body.newPassword));
}));

export default router;
