import { Op } from 'sequelize';
import Course from './course.model';
import Category from '@features/category/category.model';
import User from '@features/user/user.model';
import Section from '@features/lesson/section.model';
import Lesson from '@features/lesson/lesson.model';
import Review from '@features/review/review.model';
import { buildPagination, formatPaginatedResponse } from '@shared/utils/pagination';
import { ApiError } from '@shared/utils/ApiError';
import { generateSlug } from '@shared/utils/helpers';
import { getCache, setCache, delCachePattern } from '@shared/database/redis';

class CourseService {
  // ─── Public: List published courses with filters ───
  async getAll(query: Record<string, any>) {
    const where: any = { status: 'published' };

    if (query.level && query.level !== 'all') where.level = query.level;
    if (query.categoryId) where.categoryId = query.categoryId;
    if (query.isFree === 'true') where.price = 0;
    if (query.isFree === 'false') where.price = { [Op.gt]: 0 };
    if (query.minPrice || query.maxPrice) {
      where.price = {
        ...(query.minPrice && { [Op.gte]: parseFloat(query.minPrice) }),
        ...(query.maxPrice && { [Op.lte]: parseFloat(query.maxPrice) }),
      };
    }
    if (query.minRating) where.rating = { [Op.gte]: parseFloat(query.minRating) };
    if (query.language) where.language = query.language;

    const { count, rows } = await Course.findAndCountAll({
      where,
      ...buildPagination(query),
      include: [
        { model: Category, as: 'category', attributes: ['id', 'name', 'slug'] },
        { model: User, as: 'instructor', attributes: ['id', 'first_name', 'last_name', 'avatar'] },
      ],
      ...(query.select && { attributes: (query.select as string).split(',') }),
    });

    return formatPaginatedResponse('courses', rows, count, query.skip || 0, query.limit || 12);
  }

  // ─── Public: Get course detail by slug ───
  async getBySlug(slug: string) {
    const cacheKey = `course:${slug}`;
    const cached = await getCache(cacheKey);
    if (cached) return cached;

    const course = await Course.findOne({
      where: { slug },
      include: [
        { model: Category, as: 'category' },
        { model: User, as: 'instructor', attributes: ['id', 'first_name', 'last_name', 'avatar', 'bio'] },
        {
          model: Section, as: 'sections',
          include: [{ model: Lesson, as: 'lessons', attributes: { exclude: ['content', 'video_url'] } }],
          order: [['sort_order', 'ASC']],
        },
        {
          model: Review, as: 'reviews',
          include: [{ model: User, as: 'reviewer', attributes: ['id', 'first_name', 'last_name', 'avatar'] }],
          limit: 10,
          order: [['created_at', 'DESC']],
        },
      ],
    });

    if (!course) throw ApiError.notFound('Course not found');
    await setCache(cacheKey, course, 600); // 10 min cache
    return course;
  }

  // ─── Public: Search courses ───
  async search(q: string, query: Record<string, any>) {
    if (!q || q.trim().length < 2) throw ApiError.badRequest('Search query must be at least 2 characters');

    const { count, rows } = await Course.findAndCountAll({
      where: {
        status: 'published',
        [Op.or]: [
          { title: { [Op.iLike]: `%${q}%` } },
          { description: { [Op.iLike]: `%${q}%` } },
          { tags: { [Op.overlap]: [q.toLowerCase()] } },
        ],
      },
      ...buildPagination(query),
      include: [
        { model: Category, as: 'category', attributes: ['id', 'name', 'slug'] },
        { model: User, as: 'instructor', attributes: ['id', 'first_name', 'last_name', 'avatar'] },
      ],
    });

    return formatPaginatedResponse('courses', rows, count, query.skip || 0, query.limit || 12);
  }

  // ─── Public: Featured courses ───
  async getFeatured() {
    const cacheKey = 'courses:featured';
    const cached = await getCache<any[]>(cacheKey);
    if (cached) return cached;

    const courses = await Course.findAll({
      where: { status: 'published', isFeatured: true },
      limit: 10,
      order: [['rating', 'DESC']],
      include: [
        { model: Category, as: 'category', attributes: ['id', 'name', 'slug'] },
        { model: User, as: 'instructor', attributes: ['id', 'first_name', 'last_name', 'avatar'] },
      ],
    });

    await setCache(cacheKey, courses, 1800); // 30 min
    return courses;
  }

  // ─── Public: Courses by category slug ───
  async getByCategory(slug: string, query: Record<string, any>) {
    const category = await Category.findOne({ where: { slug } });
    if (!category) throw ApiError.notFound('Category not found');

    const { count, rows } = await Course.findAndCountAll({
      where: { categoryId: category.id, status: 'published' },
      ...buildPagination(query),
      include: [
        { model: User, as: 'instructor', attributes: ['id', 'first_name', 'last_name', 'avatar'] },
      ],
    });

    return formatPaginatedResponse('courses', rows, count, query.skip || 0, query.limit || 12);
  }

  // ─── Instructor: Create course ───
  async create(instructorId: number, data: Record<string, any>) {
    const slug = generateSlug(data.title);
    const course = await Course.create({ ...data, instructorId, slug });
    await delCachePattern('courses:*');
    return course;
  }

  // ─── Instructor: Update course ───
  async update(courseId: number, instructorId: number, data: Record<string, any>) {
    const course = await Course.findByPk(courseId);
    if (!course) throw ApiError.notFound('Course not found');
    if (course.instructorId !== instructorId) throw ApiError.forbidden('You can only update your own courses');

    if (data.title && data.title !== course.title) {
      data.slug = generateSlug(data.title);
    }

    await course.update(data);
    await delCachePattern(`course:${course.slug}`);
    await delCachePattern('courses:*');
    return course;
  }

  // ─── Instructor: Delete course ───
  async delete(courseId: number, instructorId: number) {
    const course = await Course.findByPk(courseId);
    if (!course) throw ApiError.notFound('Course not found');
    if (course.instructorId !== instructorId) throw ApiError.forbidden('You can only delete your own courses');

    await course.destroy();
    await delCachePattern('courses:*');
    return { id: courseId, deleted: true };
  }

  // ─── Instructor: Publish / unpublish ───
  async updateStatus(courseId: number, instructorId: number, status: string) {
    const course = await Course.findByPk(courseId);
    if (!course) throw ApiError.notFound('Course not found');
    if (course.instructorId !== instructorId) throw ApiError.forbidden('Not your course');

    if (status === 'published') {
      // Validate course has content before publishing
      const lessonCount = await Lesson.count({ where: { courseId, isPublished: true } });
      if (lessonCount === 0) throw ApiError.badRequest('Course must have at least one published lesson');
      course.publishedAt = new Date();
    }

    course.status = status as any;
    await course.save();
    await delCachePattern('courses:*');
    return course;
  }

  // ─── Instructor: Get own courses (all statuses) ───
  async getInstructorCourses(instructorId: number, query: Record<string, any>) {
    const where: any = { instructorId };
    if (query.status) where.status = query.status;

    const { count, rows } = await Course.findAndCountAll({
      where,
      ...buildPagination(query),
      include: [{ model: Category, as: 'category', attributes: ['id', 'name', 'slug'] }],
    });

    return formatPaginatedResponse('courses', rows, count, query.skip || 0, query.limit || 12);
  }

  // ─── Recalculate course stats (called after lesson/enrollment changes) ───
  async recalculateStats(courseId: number) {
    const [sections, lessons, totalDuration] = await Promise.all([
      Section.count({ where: { courseId } }),
      Lesson.count({ where: { courseId, isPublished: true } }),
      Lesson.sum('video_duration', { where: { courseId, isPublished: true } }) || 0,
    ]);

    await Course.update(
      { totalSections: sections, totalLessons: lessons, totalDuration: totalDuration },
      { where: { id: courseId } }
    );
  }
}

export default new CourseService();
