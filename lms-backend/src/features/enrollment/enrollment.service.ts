import Enrollment from './enrollment.model';
import Course from '@features/course/course.model';
import User from '@features/user/user.model';
import Category from '@features/category/category.model';
import Progress from '@features/progress/progress.model';
import Lesson from '@features/lesson/lesson.model';
import { ApiError } from '@shared/utils/ApiError';
import { buildPagination, formatPaginatedResponse } from '@shared/utils/pagination';
import { delCachePattern } from '@shared/database/redis';

class EnrollmentService {
  // ─── Enroll in a course ───
  async enroll(userId: number, courseId: number) {
    const course = await Course.findByPk(courseId);
    if (!course) throw ApiError.notFound('Course not found');
    if (course.status !== 'published') throw ApiError.badRequest('Course is not available for enrollment');
    if (course.instructorId === userId) throw ApiError.badRequest('Instructors cannot enroll in their own courses');

    // Check for existing enrollment
    const existing = await Enrollment.findOne({ where: { userId, courseId } });
    if (existing) {
      if (existing.status === 'dropped') {
        // Re-enroll
        existing.status = 'active';
        existing.enrolledAt = new Date();
        await existing.save();
        return existing;
      }
      throw ApiError.conflict('Already enrolled in this course');
    }

    const enrollment = await Enrollment.create({
      userId,
      courseId,
      pricePaid: Number(course.discountPrice ?? course.price),
    });

    // Increment enrollment count
    await Course.increment('total_enrollments', { where: { id: courseId } });
    await delCachePattern(`course:${course.slug}`);
    await delCachePattern('courses:*');

    return enrollment;
  }

  // ─── Drop / unenroll ───
  async drop(userId: number, courseId: number) {
    const enrollment = await Enrollment.findOne({ where: { userId, courseId } });
    if (!enrollment) throw ApiError.notFound('Enrollment not found');
    if (enrollment.status !== 'active') throw ApiError.badRequest('Can only drop active enrollments');

    enrollment.status = 'dropped';
    await enrollment.save();

    await Course.decrement('total_enrollments', { where: { id: courseId } });
    return { message: 'Successfully unenrolled' };
  }

  // ─── Get user's enrolled courses ───
  async getMyEnrollments(userId: number, query: Record<string, any>) {
    const where: any = { userId };
    if (query.status) where.status = query.status;

    const { count, rows } = await Enrollment.findAndCountAll({
      where,
      ...buildPagination(query),
      include: [
        {
          model: Course, as: 'course',
          include: [
            { model: Category, as: 'category', attributes: ['id', 'name', 'slug'] },
            { model: User, as: 'instructor', attributes: ['id', 'first_name', 'last_name', 'avatar'] },
          ],
        },
      ],
      order: [['enrolled_at', 'DESC']],
    });

    return formatPaginatedResponse('enrollments', rows, count, query.skip || 0, query.limit || 12);
  }

  // ─── Check enrollment status ───
  async checkEnrollment(userId: number, courseId: number) {
    const enrollment = await Enrollment.findOne({
      where: { userId, courseId, status: 'active' },
    });
    return { enrolled: !!enrollment, enrollment };
  }

  // ─── Get students enrolled in an instructor's course ───
  async getCourseStudents(courseId: number, instructorId: number, query: Record<string, any>) {
    const course = await Course.findByPk(courseId);
    if (!course) throw ApiError.notFound('Course not found');
    if (course.instructorId !== instructorId) throw ApiError.forbidden('Not your course');

    const { count, rows } = await Enrollment.findAndCountAll({
      where: { courseId },
      ...buildPagination(query),
      include: [
        { model: User, as: 'student', attributes: ['id', 'first_name', 'last_name', 'email', 'avatar'] },
      ],
      order: [['enrolled_at', 'DESC']],
    });

    return formatPaginatedResponse('students', rows, count, query.skip || 0, query.limit || 30);
  }

  // ─── Mark course as completed ───
  async markCompleted(enrollmentId: number) {
    const enrollment = await Enrollment.findByPk(enrollmentId);
    if (!enrollment) return;

    const totalLessons = await Lesson.count({
      where: { courseId: enrollment.courseId, isPublished: true },
    });
    const completedLessons = await Progress.count({
      where: { enrollmentId, isCompleted: true },
    });

    const percent = totalLessons > 0 ? (completedLessons / totalLessons) * 100 : 0;
    enrollment.progressPercent = Math.round(percent * 100) / 100;

    if (percent >= 100 && enrollment.status === 'active') {
      enrollment.status = 'completed';
      enrollment.completedAt = new Date();
    }

    await enrollment.save();
  }
}

export default new EnrollmentService();
