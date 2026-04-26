import { Navigate, useLocation } from 'react-router-dom';
import { useAppSelector } from '@/app/hooks';
import type { Course } from '@shared/types';
import { Link } from 'react-router-dom';

// ─── Loading Spinner ───
export function Spinner({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const s = { sm: 'w-4 h-4', md: 'w-8 h-8', lg: 'w-12 h-12' }[size];
  return (
    <div className="flex items-center justify-center p-8">
      <div className={`${s} border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin`} />
    </div>
  );
}

// ─── Error Message ───
export function ErrorMessage({ message = 'Something went wrong' }: { message?: string }) {
  return (
    <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700 text-sm">
      {message}
    </div>
  );
}

// ─── Empty State ───
export function EmptyState({ title, description }: { title: string; description?: string }) {
  return (
    <div className="text-center py-12">
      <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
        <svg className="w-8 h-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
        </svg>
      </div>
      <h3 className="text-gray-900 font-medium">{title}</h3>
      {description && <p className="text-gray-500 text-sm mt-1">{description}</p>}
    </div>
  );
}

// ─── Protected Route ───
export function ProtectedRoute({
  children,
  roles,
}: {
  children: React.ReactNode;
  roles?: Array<'student' | 'instructor' | 'admin'>;
}) {
  const { isAuthenticated, user } = useAppSelector((s) => s.auth);
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (roles && user && !roles.includes(user.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return <>{children}</>;
}

// ─── Course Card ───
export function CourseCard({ course }: { course: Course }) {
  const levelColors: Record<string, string> = {
    beginner: 'bg-green-100 text-green-700',
    intermediate: 'bg-yellow-100 text-yellow-700',
    advanced: 'bg-red-100 text-red-700',
    'all-levels': 'bg-blue-100 text-blue-700',
  };

  return (
    <Link to={`/courses/${course.slug}`} className="card overflow-hidden hover:shadow-md transition-shadow group">
      {/* Thumbnail */}
      <div className="aspect-video bg-gray-100 relative overflow-hidden">
        {course.thumbnail ? (
          <img src={course.thumbnail} alt={course.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400">
            <svg className="w-12 h-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
        )}
        {course.isFeatured && (
          <span className="absolute top-2 left-2 badge bg-accent-500 text-white">Featured</span>
        )}
      </div>

      {/* Body */}
      <div className="p-4">
        <div className="flex items-center gap-2 mb-2">
          <span className={`badge ${levelColors[course.level] || 'bg-gray-100 text-gray-600'}`}>
            {course.level}
          </span>
          {course.category && (
            <span className="text-xs text-gray-500">{course.category.name}</span>
          )}
        </div>

        <h3 className="font-semibold text-gray-900 line-clamp-2 text-sm mb-2">{course.title}</h3>

        {course.instructor && (
          <p className="text-xs text-gray-500 mb-3">
            {course.instructor.firstName} {course.instructor.lastName}
          </p>
        )}

        {/* Rating */}
        <div className="flex items-center gap-1 mb-3">
          <span className="text-sm font-bold text-accent-600">{Number(course.rating).toFixed(1)}</span>
          <div className="flex">
            {[1, 2, 3, 4, 5].map((star) => (
              <svg key={star} className={`w-3.5 h-3.5 ${star <= Math.round(Number(course.rating)) ? 'text-accent-400' : 'text-gray-200'}`} fill="currentColor" viewBox="0 0 20 20">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
            ))}
          </div>
          <span className="text-xs text-gray-400">({course.totalReviews})</span>
        </div>

        {/* Price */}
        <div className="flex items-center gap-2">
          {course.discountPrice && Number(course.discountPrice) < Number(course.price) ? (
            <>
              <span className="text-lg font-bold text-gray-900">&#8377;{Number(course.discountPrice).toLocaleString()}</span>
              <span className="text-sm text-gray-400 line-through">&#8377;{Number(course.price).toLocaleString()}</span>
            </>
          ) : Number(course.price) === 0 ? (
            <span className="text-lg font-bold text-green-600">Free</span>
          ) : (
            <span className="text-lg font-bold text-gray-900">&#8377;{Number(course.price).toLocaleString()}</span>
          )}
        </div>
      </div>
    </Link>
  );
}
