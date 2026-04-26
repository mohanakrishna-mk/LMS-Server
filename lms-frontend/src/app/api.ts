import { createApi, fetchBaseQuery, BaseQueryFn, FetchArgs, FetchBaseQueryError } from '@reduxjs/toolkit/query/react';
import type { RootState } from './store';
import { setCredentials, logout } from '@features/auth/auth.slice';

// ─── Base query with auth header ───
const baseQuery = fetchBaseQuery({
  baseUrl: import.meta.env.VITE_API_URL || '/api/v1',
  prepareHeaders: (headers, { getState }) => {
    const token = (getState() as RootState).auth.accessToken;
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
    return headers;
  },
});

// ─── Base query with automatic token refresh ───
// If a 401 is returned, try to refresh the token and retry the original request
const baseQueryWithReauth: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = async (
  args,
  api,
  extraOptions
) => {
  let result = await baseQuery(args, api, extraOptions);

  if (result.error && result.error.status === 401) {
    const state = api.getState() as RootState;
    const refreshToken = state.auth.refreshToken;

    if (refreshToken) {
      // Try to refresh
      const refreshResult = await baseQuery(
        {
          url: '/auth/refresh',
          method: 'POST',
          body: { refreshToken },
        },
        api,
        extraOptions
      );

      if (refreshResult.data) {
        // Store new tokens
        const tokens = refreshResult.data as { accessToken: string; refreshToken: string };
        api.dispatch(setCredentials(tokens));

        // Retry the original request with new token
        result = await baseQuery(args, api, extraOptions);
      } else {
        // Refresh failed — logout
        api.dispatch(logout());
      }
    } else {
      api.dispatch(logout());
    }
  }

  return result;
};

// ─── API slice (all feature APIs extend this) ───
export const apiSlice = createApi({
  reducerPath: 'api',
  baseQuery: baseQueryWithReauth,
  tagTypes: [
    'Course', 'CourseList', 'CourseDetail',
    'Category',
    'Enrollment', 'EnrollmentCheck',
    'Progress',
    'Review', 'ReviewDistribution',
    'Notification', 'UnreadCount',
    'User', 'UserProfile',
    'Lesson', 'Section',
  ],
  endpoints: () => ({}), // Extended by feature API slices
});
