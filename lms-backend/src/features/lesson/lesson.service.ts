import Section from './section.model';
import Lesson from './lesson.model';
import Course from '@features/course/course.model';
import courseService from '@features/course/course.service';
import { ApiError } from '@shared/utils/ApiError';
import { generateSlug } from '@shared/utils/helpers';
import { delCachePattern } from '@shared/database/redis';

class LessonService {
  // ─── Verify instructor owns the course ───
  private async verifyCourseOwner(courseId: number, instructorId: number) {
    const course = await Course.findByPk(courseId);
    if (!course) throw ApiError.notFound('Course not found');
    if (course.instructorId !== instructorId) {
      throw ApiError.forbidden('You can only manage your own courses');
    }
    return course;
  }

  // ═══════════════════════════════
  // SECTIONS
  // ═══════════════════════════════

  async getSections(courseId: number) {
    return Section.findAll({
      where: { courseId },
      include: [
        { model: Lesson, as: 'lessons', order: [['sort_order', 'ASC']] },
      ],
      order: [['sort_order', 'ASC']],
    });
  }

  async createSection(courseId: number, instructorId: number, data: { title: string; description?: string }) {
    await this.verifyCourseOwner(courseId, instructorId);

    const maxOrder = await Section.max('sort_order', { where: { courseId } }) as number || 0;
    const section = await Section.create({
      courseId,
      title: data.title,
      description: data.description,
      sortOrder: maxOrder + 1,
    });

    await courseService.recalculateStats(courseId);
    await delCachePattern(`course:*`);
    return section;
  }

  async updateSection(sectionId: number, instructorId: number, data: { title?: string; description?: string; sortOrder?: number }) {
    const section = await Section.findByPk(sectionId);
    if (!section) throw ApiError.notFound('Section not found');
    await this.verifyCourseOwner(section.courseId, instructorId);

    await section.update(data);
    await delCachePattern(`course:*`);
    return section;
  }

  async deleteSection(sectionId: number, instructorId: number) {
    const section = await Section.findByPk(sectionId);
    if (!section) throw ApiError.notFound('Section not found');
    await this.verifyCourseOwner(section.courseId, instructorId);

    const courseId = section.courseId;
    await section.destroy(); // CASCADE deletes lessons
    await courseService.recalculateStats(courseId);
    await delCachePattern(`course:*`);
    return { id: sectionId, deleted: true };
  }

  // Reorder sections
  async reorderSections(courseId: number, instructorId: number, orderedIds: number[]) {
    await this.verifyCourseOwner(courseId, instructorId);

    await Promise.all(
      orderedIds.map((id, index) =>
        Section.update({ sortOrder: index }, { where: { id, courseId } })
      )
    );

    await delCachePattern(`course:*`);
    return { reordered: true };
  }

  // ═══════════════════════════════
  // LESSONS
  // ═══════════════════════════════

  async getLesson(lessonId: number) {
    const lesson = await Lesson.findByPk(lessonId, {
      include: [{ model: Section, as: 'section', attributes: ['id', 'title'] }],
    });
    if (!lesson) throw ApiError.notFound('Lesson not found');
    return lesson;
  }

  async createLesson(sectionId: number, instructorId: number, data: {
    title: string;
    content?: string;
    videoUrl?: string;
    videoDuration?: number;
    documentUrl?: string;
    type?: string;
    isFreePreview?: boolean;
  }) {
    const section = await Section.findByPk(sectionId);
    if (!section) throw ApiError.notFound('Section not found');
    await this.verifyCourseOwner(section.courseId, instructorId);

    const maxOrder = await Lesson.max('sort_order', { where: { sectionId } }) as number || 0;
    const slug = generateSlug(data.title);

    const lesson = await Lesson.create({
      ...data,
      sectionId,
      courseId: section.courseId,
      slug,
      sortOrder: maxOrder + 1,
    } as any);

    await courseService.recalculateStats(section.courseId);
    await delCachePattern(`course:*`);
    return lesson;
  }

  async updateLesson(lessonId: number, instructorId: number, data: Record<string, any>) {
    const lesson = await Lesson.findByPk(lessonId);
    if (!lesson) throw ApiError.notFound('Lesson not found');
    await this.verifyCourseOwner(lesson.courseId, instructorId);

    if (data.title && data.title !== lesson.title) {
      data.slug = generateSlug(data.title);
    }

    await lesson.update(data);
    await courseService.recalculateStats(lesson.courseId);
    await delCachePattern(`course:*`);
    return lesson;
  }

  async deleteLesson(lessonId: number, instructorId: number) {
    const lesson = await Lesson.findByPk(lessonId);
    if (!lesson) throw ApiError.notFound('Lesson not found');
    await this.verifyCourseOwner(lesson.courseId, instructorId);

    const courseId = lesson.courseId;
    await lesson.destroy();
    await courseService.recalculateStats(courseId);
    await delCachePattern(`course:*`);
    return { id: lessonId, deleted: true };
  }

  // Publish / unpublish a lesson
  async togglePublish(lessonId: number, instructorId: number) {
    const lesson = await Lesson.findByPk(lessonId);
    if (!lesson) throw ApiError.notFound('Lesson not found');
    await this.verifyCourseOwner(lesson.courseId, instructorId);

    lesson.isPublished = !lesson.isPublished;
    await lesson.save();
    await courseService.recalculateStats(lesson.courseId);
    await delCachePattern(`course:*`);
    return lesson;
  }

  // Reorder lessons within a section
  async reorderLessons(sectionId: number, instructorId: number, orderedIds: number[]) {
    const section = await Section.findByPk(sectionId);
    if (!section) throw ApiError.notFound('Section not found');
    await this.verifyCourseOwner(section.courseId, instructorId);

    await Promise.all(
      orderedIds.map((id, index) =>
        Lesson.update({ sortOrder: index }, { where: { id, sectionId } })
      )
    );

    await delCachePattern(`course:*`);
    return { reordered: true };
  }
}

export default new LessonService();
