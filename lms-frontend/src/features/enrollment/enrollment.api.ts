import { apiSlice } from '@/app/api';
import type { Enrollment, PaginatedResponse } from '@shared/types';

export const enrollmentApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getMyEnrollments: builder.query<PaginatedResponse<Enrollment>, Record<string, string | undefined>>({
      query: (params) => ({
        url: '/enrollments/mine',
        params,
      }),
      providesTags: ['Enrollment'],
    }),

    checkEnrollment: builder.query<{ enrolled: boolean; enrollment: Enrollment | null }, number>({
      query: (courseId) => `/enrollments/check/${courseId}`,
      providesTags: (_r, _e, courseId) => [{ type: 'EnrollmentCheck', id: courseId }],
    }),

    enrollInCourse: builder.mutation<Enrollment, number>({
      query: (courseId) => ({
        url: `/enrollments/courses/${courseId}`,
        method: 'POST',
      }),
      invalidatesTags: (_r, _e, courseId) => [
        'Enrollment',
        { type: 'EnrollmentCheck', id: courseId },
        'CourseList',
      ],
    }),

    dropCourse: builder.mutation<{ message: string }, number>({
      query: (courseId) => ({
        url: `/enrollments/courses/${courseId}`,
        method: 'DELETE',
      }),
      invalidatesTags: (_r, _e, courseId) => [
        'Enrollment',
        { type: 'EnrollmentCheck', id: courseId },
      ],
    }),
  }),
});

export const {
  useGetMyEnrollmentsQuery,
  useCheckEnrollmentQuery,
  useEnrollInCourseMutation,
  useDropCourseMutation,
} = enrollmentApi;
