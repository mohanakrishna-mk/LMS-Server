import { Router } from 'express';
import authRoutes from '@features/auth/auth.routes';
import userRoutes from '@features/user/user.routes';
import categoryRoutes from '@features/category/category.routes';
import courseRoutes from '@features/course/course.routes';
import lessonRoutes from '@features/lesson/lesson.routes';
import enrollmentRoutes from '@features/enrollment/enrollment.routes';
import progressRoutes from '@features/progress/progress.routes';
import reviewRoutes from '@features/review/review.routes';
import notificationRoutes from '@features/notification/notification.routes';

const v1Router = Router();

v1Router.use('/auth', authRoutes);
v1Router.use('/users', userRoutes);
v1Router.use('/categories', categoryRoutes);
v1Router.use('/courses', courseRoutes);
v1Router.use('/lessons', lessonRoutes);
v1Router.use('/enrollments', enrollmentRoutes);
v1Router.use('/progress', progressRoutes);
v1Router.use('/reviews', reviewRoutes);
v1Router.use('/notifications', notificationRoutes);

export default v1Router;
