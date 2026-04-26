import { apiSlice } from '@/app/api';
import type { Review, PaginatedResponse } from '@shared/types';

export const reviewApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getCourseReviews: builder.query<PaginatedResponse<Review>, { courseId: number; limit?: number; skip?: number }>({
      query: ({ courseId, ...params }) => ({
        url: `/reviews/course/${courseId}`,
        params,
      }),
      providesTags: (_r, _e, { courseId }) => [{ type: 'Review', id: courseId }],
    }),

    getRatingDistribution: builder.query<Record<number, number>, number>({
      query: (courseId) => `/reviews/course/${courseId}/distribution`,
      providesTags: (_r, _e, courseId) => [{ type: 'ReviewDistribution', id: courseId }],
    }),

    createReview: builder.mutation<Review, { courseId: number; rating: number; title?: string; comment?: string }>({
      query: ({ courseId, ...body }) => ({
        url: `/reviews/course/${courseId}`,
        method: 'POST',
        body,
      }),
      invalidatesTags: (_r, _e, { courseId }) => [
        { type: 'Review', id: courseId },
        { type: 'ReviewDistribution', id: courseId },
        'CourseList', 'CourseDetail',
      ],
    }),

    updateReview: builder.mutation<Review, { id: number; data: Partial<Review> }>({
      query: ({ id, data }) => ({
        url: `/reviews/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: ['Review', 'ReviewDistribution', 'CourseList'],
    }),

    deleteReview: builder.mutation<void, number>({
      query: (id) => ({
        url: `/reviews/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Review', 'ReviewDistribution', 'CourseList'],
    }),

    markHelpful: builder.mutation<{ helpfulCount: number }, number>({
      query: (id) => ({
        url: `/reviews/${id}/helpful`,
        method: 'POST',
      }),
    }),
  }),
});

export const {
  useGetCourseReviewsQuery,
  useGetRatingDistributionQuery,
  useCreateReviewMutation,
  useUpdateReviewMutation,
  useDeleteReviewMutation,
  useMarkHelpfulMutation,
} = reviewApi;
