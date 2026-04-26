# LearnHub Frontend

React 18 + TypeScript + Redux Toolkit + RTK Query + Tailwind CSS

## Quick Start

```bash
npm install
npm run dev          # http://localhost:5173
```

## Architecture

```
src/
├── app/
│   ├── api.ts           ← RTK Query base API (auth header injection + token refresh)
│   ├── store.ts         ← Redux store (RTK Query middleware + Thunk middleware)
│   └── hooks.ts         ← Typed useAppDispatch / useAppSelector
├── features/
│   ├── auth/
│   │   ├── auth.slice.ts    ← createAsyncThunk (login/register) + local state
│   │   └── auth.api.ts      ← RTK Query (getMe, updateProfile, changePassword)
│   ├── course/
│   │   ├── course.api.ts    ← RTK Query (list, search, featured, CRUD)
│   │   └── category.api.ts  ← RTK Query (categories)
│   ├── enrollment/
│   │   └── enrollment.api.ts ← RTK Query (enroll, drop, check, list)
│   ├── progress/
│   │   └── progress.api.ts  ← RTK Query (complete, video progress, score)
│   ├── review/
│   │   └── review.api.ts    ← RTK Query (CRUD, distribution, helpful)
│   ├── lesson/
│   │   └── lesson.api.ts    ← RTK Query (sections, lessons, reorder)
│   ├── notification/
│   │   └── notification.api.ts ← RTK Query (list, unread, mark read)
│   └── ui.slice.ts          ← Global UI state (sidebar, theme)
├── pages/
│   └── index.tsx            ← All page components
├── routes/
│   └── AppRouter.tsx        ← React Router v6 with ProtectedRoute
└── shared/
    ├── components/
    │   ├── layout/MainLayout.tsx  ← Navbar + Footer + Layout
    │   └── ui/index.tsx           ← Spinner, ErrorMessage, CourseCard, ProtectedRoute
    ├── types/index.ts             ← All TypeScript interfaces
    └── styles/globals.css         ← Tailwind + component classes
```

## State Management Strategy

| What | Where | Why |
|------|-------|-----|
| Auth (login/register) | `createAsyncThunk` in auth.slice.ts | Needs localStorage persistence + complex flow |
| Server data (courses, reviews, etc.) | RTK Query (*.api.ts files) | Auto-caching, invalidation, loading states |
| UI state (sidebar, theme) | Redux slice (ui.slice.ts) | Simple sync state shared across components |

**RTK Query handles:** Caching, deduplication, background refetching, optimistic updates, cache invalidation via tags, automatic loading/error states.

**Thunk middleware handles:** Login/register async flows that need localStorage side effects and aren't typical server cache patterns.

## Docker

```bash
# Dev mode (Vite hot reload)
docker-compose --profile dev up

# Prod mode (Nginx serving built files)
docker-compose --profile prod up
```

## Deploy to EC2 with Nginx

```bash
# 1. Build locally
npm run build

# 2. Copy to EC2
rsync -avz dist/ ubuntu@your-ec2:/var/www/learnhub/dist/

# 3. Copy Nginx config
scp nginx/learnhub.conf ubuntu@your-ec2:/tmp/
ssh ubuntu@your-ec2 "sudo cp /tmp/learnhub.conf /etc/nginx/sites-available/learnhub && sudo ln -sf /etc/nginx/sites-available/learnhub /etc/nginx/sites-enabled/ && sudo nginx -t && sudo systemctl reload nginx"
```

Or use the GitLab CI pipeline — it does all of this automatically.

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| VITE_API_URL | http://localhost:5000/api/v1 | Backend API base URL |
| VITE_APP_NAME | LearnHub | App display name |
