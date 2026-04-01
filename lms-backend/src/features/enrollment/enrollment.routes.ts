import { Router } from 'express';
import { asyncHandler } from '@shared/utils/asyncHandler';
import { auth, instructorOnly } from '@shared/middleware/auth.middleware';
import enrollmentService from './enrollment.service';

const router = Router();

// Student: enroll in a course
router.post('/courses/:courseId', auth, asyncHandler(async (req, res) => {
  res.status(201).json(await enrollmentService.enroll(req.userId!, parseInt(req.params.courseId)));
}));

// Student: drop / unenroll
router.delete('/courses/:courseId', auth, asyncHandler(async (req, res) => {
  res.json(await enrollmentService.drop(req.userId!, parseInt(req.params.courseId)));
}));

// Student: get my enrollments
router.get('/mine', auth, asyncHandler(async (req, res) => {
  res.json(await enrollmentService.getMyEnrollments(req.userId!, req.query));
}));

// Student: check enrollment in a specific course
router.get('/check/:courseId', auth, asyncHandler(async (req, res) => {
  res.json(await enrollmentService.checkEnrollment(req.userId!, parseInt(req.params.courseId)));
}));

// Instructor: get students for a course
router.get('/course/:courseId/students', auth, instructorOnly, asyncHandler(async (req, res) => {
  res.json(await enrollmentService.getCourseStudents(parseInt(req.params.courseId), req.userId!, req.query));
}));

export default router;
