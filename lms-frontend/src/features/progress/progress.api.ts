import { apiSlice } from '@/app/api';
import type { Progress, Enrollment } from '@shared/types';

interface CourseProgressResponse {
  enrollment: Pick<Enrollment, 'id' | 'status' | 'progressPercent' | 'enrolledAt' | 'completedAt' | 'lastAccessedAt'>;
  lessons: Progress[];
}

export const progressApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getCourseProgress: builder.query<CourseProgressResponse, number>({
      query: (courseId) => `/progress/course/${courseId}`,
      providesTags: (_r, _e, courseId) => [{ type: 'Progress', id: courseId }],
    }),

    markLessonComplete: builder.mutation<Progress, number>({
      query: (lessonId) => ({
        url: `/progress/lessons/${lessonId}/complete`,
        method: 'POST',
      }),
      invalidatesTags: ['Progress', 'Enrollment'],
    }),

    markLessonIncomplete: builder.mutation<Progress, number>({
      query: (lessonId) => ({
        url: `/progress/lessons/${lessonId}/incomplete`,
        method: 'POST',
      }),
      invalidatesTags: ['Progress', 'Enrollment'],
    }),

    updateVideoProgress: builder.mutation<Progress, { lessonId: number; watchedSeconds: number; lastPosition: number }>({
      query: ({ lessonId, ...body }) => ({
        url: `/progress/lessons/${lessonId}/video`,
        method: 'PATCH',
        body,
      }),
      // Don't invalidate cache on video progress — too frequent
    }),

    submitScore: builder.mutation<Progress, { lessonId: number; score: number }>({
      query: ({ lessonId, score }) => ({
        url: `/progress/lessons/${lessonId}/score`,
        method: 'POST',
        body: { score },
      }),
      invalidatesTags: ['Progress', 'Enrollment'],
    }),
  }),
});

export const {
  useGetCourseProgressQuery,
  useMarkLessonCompleteMutation,
  useMarkLessonIncompleteMutation,
  useUpdateVideoProgressMutation,
  useSubmitScoreMutation,
} = progressApi;
