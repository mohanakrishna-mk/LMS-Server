import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { MainLayout } from '@shared/components/layout/MainLayout';
import { ProtectedRoute } from '@shared/components/ui';
import { HomePage, LoginPage, RegisterPage, CoursesPage, CourseDetailPage, DashboardPage } from '@pages/index';

export function AppRouter() {
  return (
    <BrowserRouter>
      <MainLayout>
        <Routes>
          {/* Public */}
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/courses" element={<CoursesPage />} />
          <Route path="/courses/:slug" element={<CourseDetailPage />} />

          {/* Protected — Any authenticated user */}
          <Route path="/dashboard" element={
            <ProtectedRoute><DashboardPage /></ProtectedRoute>
          } />

          {/* 404 */}
          <Route path="*" element={
            <div className="text-center py-20">
              <h1 className="text-4xl font-bold text-gray-300 mb-2">404</h1>
              <p className="text-gray-500">Page not found</p>
            </div>
          } />
        </Routes>
      </MainLayout>
    </BrowserRouter>
  );
}
