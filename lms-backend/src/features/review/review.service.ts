import Review from './review.model';
import Course from '@features/course/course.model';
import User from '@features/user/user.model';
import Enrollment from '@features/enrollment/enrollment.model';
import { ApiError } from '@shared/utils/ApiError';
import { buildPagination, formatPaginatedResponse } from '@shared/utils/pagination';
import { delCachePattern } from '@shared/database/redis';
import sequelize from '@shared/database/connection';

class ReviewService {
  // ─── Recalculate course average rating ───
  private async recalculateRating(courseId: number) {
    const result = await Review.findOne({
      where: { courseId },
      attributes: [
        [sequelize.fn('AVG', sequelize.col('rating')), 'avgRating'],
        [sequelize.fn('COUNT', sequelize.col('id')), 'totalReviews'],
      ],
      raw: true,
    }) as any;

    await Course.update(
      {
        rating: parseFloat(result?.avgRating || 0).toFixed(2),
        totalReviews: parseInt(result?.totalReviews || 0),
      },
      { where: { id: courseId } }
    );

    await delCachePattern(`course:*`);
    await delCachePattern('courses:*');
  }

  // ─── Get reviews for a course ───
  async getCourseReviews(courseId: number, query: Record<string, any>) {
    const where: any = { courseId };
    if (query.rating) where.rating = parseInt(query.rating);

    const { count, rows } = await Review.findAndCountAll({
      where,
      ...buildPagination({ ...query, sortBy: query.sortBy || 'created_at', order: query.order || 'desc' }),
      include: [
        { model: User, as: 'reviewer', attributes: ['id', 'first_name', 'last_name', 'avatar'] },
      ],
    });

    return formatPaginatedResponse('reviews', rows, count, query.skip || 0, query.limit || 10);
  }

  // ─── Create review ───
  async create(userId: number, courseId: number, data: { rating: number; title?: string; comment?: string }) {
    const course = await Course.findByPk(courseId);
    if (!course) throw ApiError.notFound('Course not found');

    // Check if user is enrolled
    const enrollment = await Enrollment.findOne({
      where: { userId, courseId },
    });

    // Check for existing review
    const existing = await Review.findOne({ where: { userId, courseId } });
    if (existing) throw ApiError.conflict('You have already reviewed this course');

    const review = await Review.create({
      userId,
      courseId,
      rating: data.rating,
      title: data.title,
      comment: data.comment,
      isVerified: !!enrollment, // verified if enrolled
    });

    await this.recalculateRating(courseId);
    return review;
  }

  // ─── Update review ───
  async update(userId: number, reviewId: number, data: { rating?: number; title?: string; comment?: string }) {
    const review = await Review.findByPk(reviewId);
    if (!review) throw ApiError.notFound('Review not found');
    if (review.userId !== userId) throw ApiError.forbidden('You can only edit your own reviews');

    await review.update(data);
    await this.recalculateRating(review.courseId);
    return review;
  }

  // ─── Delete review ───
  async delete(userId: number, reviewId: number) {
    const review = await Review.findByPk(reviewId);
    if (!review) throw ApiError.notFound('Review not found');
    if (review.userId !== userId) throw ApiError.forbidden('You can only delete your own reviews');

    const courseId = review.courseId;
    await review.destroy();
    await this.recalculateRating(courseId);
    return { id: reviewId, deleted: true };
  }

  // ─── Mark review as helpful ───
  async markHelpful(reviewId: number) {
    const review = await Review.findByPk(reviewId);
    if (!review) throw ApiError.notFound('Review not found');
    await review.increment('helpful_count');
    return { id: reviewId, helpfulCount: review.helpfulCount + 1 };
  }

  // ─── Get rating distribution for a course ───
  async getRatingDistribution(courseId: number) {
    const distribution = await Review.findAll({
      where: { courseId },
      attributes: [
        'rating',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count'],
      ],
      group: ['rating'],
      raw: true,
    });

    // Fill in missing ratings with 0
    const result: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    (distribution as any[]).forEach((d) => {
      result[d.rating] = parseInt(d.count);
    });

    return result;
  }
}

export default new ReviewService();
