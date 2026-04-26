import { apiSlice } from '@/app/api';
import type { Section, Lesson } from '@shared/types';

export const lessonApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getCourseSections: builder.query<Section[], number>({
      query: (courseId) => `/lessons/course/${courseId}/sections`,
      providesTags: (_r, _e, courseId) => [{ type: 'Section', id: courseId }],
    }),

    getLesson: builder.query<Lesson, number>({
      query: (id) => `/lessons/${id}`,
      providesTags: (_r, _e, id) => [{ type: 'Lesson', id }],
    }),

    // ─── Instructor: Sections ───
    createSection: builder.mutation<Section, { courseId: number; title: string; description?: string }>({
      query: ({ courseId, ...body }) => ({
        url: `/lessons/course/${courseId}/sections`,
        method: 'POST',
        body,
      }),
      invalidatesTags: (_r, _e, { courseId }) => [{ type: 'Section', id: courseId }],
    }),

    updateSection: builder.mutation<Section, { id: number; data: Partial<Section> }>({
      query: ({ id, data }) => ({
        url: `/lessons/sections/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: ['Section'],
    }),

    deleteSection: builder.mutation<void, number>({
      query: (id) => ({
        url: `/lessons/sections/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Section'],
    }),

    reorderSections: builder.mutation<void, { courseId: number; orderedIds: number[] }>({
      query: ({ courseId, orderedIds }) => ({
        url: `/lessons/course/${courseId}/sections/reorder`,
        method: 'PATCH',
        body: { orderedIds },
      }),
      invalidatesTags: ['Section'],
    }),

    // ─── Instructor: Lessons ───
    createLesson: builder.mutation<Lesson, { sectionId: number; data: Partial<Lesson> }>({
      query: ({ sectionId, data }) => ({
        url: `/lessons/sections/${sectionId}`,
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Section'],
    }),

    updateLesson: builder.mutation<Lesson, { id: number; data: Partial<Lesson> }>({
      query: ({ id, data }) => ({
        url: `/lessons/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: ['Section', 'Lesson'],
    }),

    deleteLesson: builder.mutation<void, number>({
      query: (id) => ({
        url: `/lessons/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Section'],
    }),

    toggleLessonPublish: builder.mutation<Lesson, number>({
      query: (id) => ({
        url: `/lessons/${id}/publish`,
        method: 'PATCH',
      }),
      invalidatesTags: ['Section', 'Lesson'],
    }),
  }),
});

export const {
  useGetCourseSectionsQuery,
  useGetLessonQuery,
  useCreateSectionMutation,
  useUpdateSectionMutation,
  useDeleteSectionMutation,
  useReorderSectionsMutation,
  useCreateLessonMutation,
  useUpdateLessonMutation,
  useDeleteLessonMutation,
  useToggleLessonPublishMutation,
} = lessonApi;
