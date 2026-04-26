import { apiSlice } from '@/app/api';
import type { Course, PaginatedResponse } from '@shared/types';

export const courseApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // ─── Public ───
    getCourses: builder.query<PaginatedResponse<Course>, Record<string, string | undefined>>({
      query: (params) => ({
        url: '/courses',
        params,
      }),
      providesTags: ['CourseList'],
    }),

    searchCourses: builder.query<PaginatedResponse<Course>, { q: string; limit?: number }>({
      query: ({ q, limit = 12 }) => `/courses/search?q=${q}&limit=${limit}`,
    }),

    getFeaturedCourses: builder.query<Course[], void>({
      query: () => '/courses/featured',
      providesTags: ['CourseList'],
    }),

    getCoursesByCategory: builder.query<PaginatedResponse<Course>, { slug: string; limit?: number; skip?: number }>({
      query: ({ slug, ...params }) => ({
        url: `/courses/category/${slug}`,
        params,
      }),
    }),

    getCourseBySlug: builder.query<Course, string>({
      query: (slug) => `/courses/slug/${slug}`,
      providesTags: (_result, _err, slug) => [{ type: 'CourseDetail', id: slug }],
    }),

    // ─── Instructor ───
    getMyCourses: builder.query<PaginatedResponse<Course>, Record<string, string | undefined>>({
      query: (params) => ({
        url: '/courses/my-courses',
        params,
      }),
      providesTags: ['CourseList'],
    }),

    createCourse: builder.mutation<Course, Partial<Course>>({
      query: (body) => ({
        url: '/courses',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['CourseList'],
    }),

    updateCourse: builder.mutation<Course, { id: number; data: Partial<Course> }>({
      query: ({ id, data }) => ({
        url: `/courses/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: (_r, _e, { id }) => ['CourseList', { type: 'CourseDetail', id }],
    }),

    updateCourseStatus: builder.mutation<Course, { id: number; status: string }>({
      query: ({ id, status }) => ({
        url: `/courses/${id}/status`,
        method: 'PATCH',
        body: { status },
      }),
      invalidatesTags: ['CourseList'],
    }),

    deleteCourse: builder.mutation<void, number>({
      query: (id) => ({
        url: `/courses/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['CourseList'],
    }),
  }),
});

export const {
  useGetCoursesQuery,
  useSearchCoursesQuery,
  useGetFeaturedCoursesQuery,
  useGetCoursesByCategoryQuery,
  useGetCourseBySlugQuery,
  useGetMyCoursesQuery,
  useCreateCourseMutation,
  useUpdateCourseMutation,
  useUpdateCourseStatusMutation,
  useDeleteCourseMutation,
} = courseApi;
