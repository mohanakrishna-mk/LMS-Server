import { apiSlice } from '@/app/api';
import type { Category } from '@shared/types';

export const categoryApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getCategories: builder.query<Category[], void>({
      query: () => '/categories',
      providesTags: ['Category'],
    }),

    getCategoryBySlug: builder.query<Category, string>({
      query: (slug) => `/categories/${slug}`,
    }),
  }),
});

export const { useGetCategoriesQuery, useGetCategoryBySlugQuery } = categoryApi;
