import { configureStore } from '@reduxjs/toolkit';
import { apiSlice } from './api';
import authReducer from '@features/auth/auth.slice';
import uiReducer from '@features/ui.slice';

export const store = configureStore({
  reducer: {
    // RTK Query auto-generated reducer
    [apiSlice.reducerPath]: apiSlice.reducer,
    // Feature slices (local state managed by Redux Thunk / createAsyncThunk)
    auth: authReducer,
    ui: uiReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        // RTK Query manages its own serialization
        ignoredActions: ['persist/PERSIST'],
      },
    }).concat(
      apiSlice.middleware  // RTK Query middleware — handles caching, polling, invalidation
    ),
  devTools: import.meta.env.DEV,
});

// ─── Typed hooks (use these everywhere instead of plain useDispatch/useSelector) ───
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
