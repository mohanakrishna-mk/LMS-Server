import Progress from './progress.model';
import Enrollment from '@features/enrollment/enrollment.model';
import Lesson from '@features/lesson/lesson.model';
import enrollmentService from '@features/enrollment/enrollment.service';
import { ApiError } from '@shared/utils/ApiError';

class ProgressService {
  // ─── Verify enrollment and get enrollmentId ───
  private async getEnrollment(userId: number, courseId: number) {
    const enrollment = await Enrollment.findOne({
      where: { userId, courseId, status: 'active' },
    });
    if (!enrollment) throw ApiError.forbidden('You must be enrolled in this course');
    return enrollment;
  }

  // ─── Get or create progress for a lesson ───
  async getOrCreateProgress(userId: number, lessonId: number) {
    const lesson = await Lesson.findByPk(lessonId);
    if (!lesson) throw ApiError.notFound('Lesson not found');

    const enrollment = await this.getEnrollment(userId, lesson.courseId);

    // Update last accessed
    enrollment.lastAccessedAt = new Date();
    await enrollment.save();

    const [progress] = await Progress.findOrCreate({
      where: { userId, lessonId },
      defaults: {
        userId,
        lessonId,
        courseId: lesson.courseId,
        enrollmentId: enrollment.id,
      },
    });

    return progress;
  }

  // ─── Mark lesson as completed ───
  async markComplete(userId: number, lessonId: number) {
    const progress = await this.getOrCreateProgress(userId, lessonId);

    if (!progress.isCompleted) {
      progress.isCompleted = true;
      progress.completedAt = new Date();
      await progress.save();

      // Recalculate enrollment progress
      await enrollmentService.markCompleted(progress.enrollmentId);
    }

    return progress;
  }

  // ─── Mark lesson as incomplete ───
  async markIncomplete(userId: number, lessonId: number) {
    const progress = await Progress.findOne({ where: { userId, lessonId } });
    if (!progress) throw ApiError.notFound('Progress not found');

    progress.isCompleted = false;
    progress.completedAt = undefined;
    await progress.save();

    await enrollmentService.markCompleted(progress.enrollmentId);
    return progress;
  }

  // ─── Update video watch position (for resume) ───
  async updateVideoProgress(userId: number, lessonId: number, data: {
    watchedSeconds: number;
    lastPosition: number;
  }) {
    const progress = await this.getOrCreateProgress(userId, lessonId);

    // Only update if new position is further than before
    if (data.watchedSeconds > (progress.watchedSeconds || 0)) {
      progress.watchedSeconds = data.watchedSeconds;
    }
    progress.lastPosition = data.lastPosition;
    await progress.save();

    // Auto-complete if watched >= 90% of video
    const lesson = await Lesson.findByPk(lessonId);
    if (lesson?.videoDuration && !progress.isCompleted) {
      const percent = (progress.watchedSeconds || 0) / lesson.videoDuration;
      if (percent >= 0.9) {
        progress.isCompleted = true;
        progress.completedAt = new Date();
        await progress.save();
        await enrollmentService.markCompleted(progress.enrollmentId);
      }
    }

    return progress;
  }

  // ─── Save quiz/assignment score ───
  async saveScore(userId: number, lessonId: number, score: number) {
    const progress = await this.getOrCreateProgress(userId, lessonId);

    progress.score = score;
    progress.attempts = (progress.attempts || 0) + 1;

    // Auto-complete if score >= 70%
    if (score >= 70 && !progress.isCompleted) {
      progress.isCompleted = true;
      progress.completedAt = new Date();
    }

    await progress.save();
    await enrollmentService.markCompleted(progress.enrollmentId);
    return progress;
  }

  // ─── Get all progress for a course (for a student) ───
  async getCourseProgress(userId: number, courseId: number) {
    const enrollment = await this.getEnrollment(userId, courseId);

    const progressRecords = await Progress.findAll({
      where: { userId, courseId },
      include: [{ model: Lesson, as: 'lesson', attributes: ['id', 'title', 'type', 'section_id', 'sort_order'] }],
      order: [['lesson', 'sort_order', 'ASC']],
    });

    return {
      enrollment: {
        id: enrollment.id,
        status: enrollment.status,
        progressPercent: enrollment.progressPercent,
        enrolledAt: enrollment.enrolledAt,
        completedAt: enrollment.completedAt,
        lastAccessedAt: enrollment.lastAccessedAt,
      },
      lessons: progressRecords,
    };
  }
}

export default new ProgressService();
