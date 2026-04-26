import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { loginThunk, registerThunk } from '@features/auth/auth.slice';
import { useGetFeaturedCoursesQuery, useGetCoursesQuery, useGetCourseBySlugQuery } from '@features/course/course.api';
import { useGetCategoriesQuery } from '@features/course/category.api';
import { useGetMyEnrollmentsQuery, useEnrollInCourseMutation, useCheckEnrollmentQuery } from '@features/enrollment/enrollment.api';
import { Spinner, ErrorMessage, CourseCard, EmptyState } from '@shared/components/ui';
import type { Course } from '@shared/types';
import toast from 'react-hot-toast';

// ═══════════════════════════════════════════
// HOME PAGE
// ═══════════════════════════════════════════
export function HomePage() {
  const { data: featured, isLoading } = useGetFeaturedCoursesQuery();
  const { data: categories } = useGetCategoriesQuery();

  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-br from-primary-900 via-primary-800 to-primary-700 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">Learn Without Limits</h1>
          <p className="text-lg text-primary-200 mb-8 max-w-2xl mx-auto">
            Thousands of courses from expert instructors. Start learning today.
          </p>
          <div className="flex gap-3 justify-center">
            <Link to="/courses" className="bg-accent-500 hover:bg-accent-600 text-white px-6 py-3 rounded-lg font-medium transition-colors">
              Browse Courses
            </Link>
            <Link to="/register" className="bg-white/10 hover:bg-white/20 text-white px-6 py-3 rounded-lg font-medium transition-colors border border-white/20">
              Start Teaching
            </Link>
          </div>
        </div>
      </section>

      {/* Categories */}
      {categories && categories.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 py-12">
          <h2 className="text-2xl font-bold mb-6">Browse Categories</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {categories.map((cat) => (
              <Link key={cat.id} to={`/courses?category=${cat.slug}`}
                className="card p-4 text-center hover:shadow-md transition-shadow hover:border-primary-300">
                <div className="w-10 h-10 bg-primary-50 rounded-lg flex items-center justify-center mx-auto mb-2 text-primary-600 font-bold text-sm">
                  {cat.name[0]}
                </div>
                <p className="text-sm font-medium text-gray-700">{cat.name}</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Featured Courses */}
      <section className="max-w-7xl mx-auto px-4 py-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold">Featured Courses</h2>
          <Link to="/courses" className="text-sm text-primary-600 hover:underline">View all</Link>
        </div>
        {isLoading ? <Spinner /> : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featured?.map((course) => <CourseCard key={course.id} course={course} />)}
          </div>
        )}
      </section>
    </div>
  );
}

// ═══════════════════════════════════════════
// LOGIN PAGE
// ═══════════════════════════════════════════
export function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { isLoading, error } = useAppSelector((s) => s.auth);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = await dispatch(loginThunk({ username, password }));
    if (loginThunk.fulfilled.match(result)) {
      toast.success('Welcome back!');
      navigate('/dashboard');
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold">Welcome back</h1>
          <p className="text-gray-500 mt-1">Sign in to continue learning</p>
        </div>
        <form onSubmit={handleSubmit} className="card p-6 space-y-4">
          {error && <ErrorMessage message={error} />}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Username or Email</label>
            <input type="text" className="input-field" value={username} onChange={(e) => setUsername(e.target.value)} required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <input type="password" className="input-field" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </div>
          <button type="submit" disabled={isLoading} className="btn-primary w-full">
            {isLoading ? 'Signing in...' : 'Sign in'}
          </button>
          <p className="text-center text-sm text-gray-500">
            Don't have an account? <Link to="/register" className="text-primary-600 hover:underline">Sign up</Link>
          </p>
        </form>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════
// REGISTER PAGE
// ═══════════════════════════════════════════
export function RegisterPage() {
  const [form, setForm] = useState({ username: '', email: '', password: '', firstName: '', lastName: '', role: 'student' as const });
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { isLoading, error } = useAppSelector((s) => s.auth);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = await dispatch(registerThunk(form));
    if (registerThunk.fulfilled.match(result)) {
      toast.success('Account created!');
      navigate('/dashboard');
    }
  };

  const update = (key: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold">Create your account</h1>
          <p className="text-gray-500 mt-1">Start your learning journey</p>
        </div>
        <form onSubmit={handleSubmit} className="card p-6 space-y-4">
          {error && <ErrorMessage message={error} />}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">First Name</label>
              <input type="text" className="input-field" value={form.firstName} onChange={update('firstName')} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Last Name</label>
              <input type="text" className="input-field" value={form.lastName} onChange={update('lastName')} />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Username</label>
            <input type="text" className="input-field" value={form.username} onChange={update('username')} required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input type="email" className="input-field" value={form.email} onChange={update('email')} required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <input type="password" className="input-field" value={form.password} onChange={update('password')} required minLength={6} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">I want to</label>
            <select className="input-field" value={form.role} onChange={update('role')}>
              <option value="student">Learn (Student)</option>
              <option value="instructor">Teach (Instructor)</option>
            </select>
          </div>
          <button type="submit" disabled={isLoading} className="btn-primary w-full">
            {isLoading ? 'Creating account...' : 'Create account'}
          </button>
          <p className="text-center text-sm text-gray-500">
            Already have an account? <Link to="/login" className="text-primary-600 hover:underline">Sign in</Link>
          </p>
        </form>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════
// COURSES LIST PAGE
// ═══════════════════════════════════════════
export function CoursesPage() {
  const [params, setParams] = useState<Record<string, string>>({});
  const { data, isLoading, error } = useGetCoursesQuery(params);
  const courses = (data as any)?.courses || [];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">All Courses</h1>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-6">
        {['all', 'beginner', 'intermediate', 'advanced'].map((level) => (
          <button key={level} onClick={() => setParams((p) => ({ ...p, level: level === 'all' ? '' : level }))}
            className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-colors ${params.level === level || (level === 'all' && !params.level) ? 'bg-primary-600 text-white border-primary-600' : 'bg-white text-gray-600 border-gray-300 hover:border-primary-300'}`}>
            {level.charAt(0).toUpperCase() + level.slice(1)}
          </button>
        ))}
      </div>

      {isLoading ? <Spinner /> : error ? <ErrorMessage /> : courses.length === 0 ? (
        <EmptyState title="No courses found" description="Try adjusting your filters" />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {courses.map((course: Course) => <CourseCard key={course.id} course={course} />)}
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════
// COURSE DETAIL PAGE
// ═══════════════════════════════════════════
export function CourseDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { data: course, isLoading, error } = useGetCourseBySlugQuery(slug!);
  const { isAuthenticated } = useAppSelector((s) => s.auth);
  const { data: enrollmentCheck } = useCheckEnrollmentQuery(course?.id || 0, { skip: !isAuthenticated || !course });
  const [enroll, { isLoading: enrolling }] = useEnrollInCourseMutation();

  const handleEnroll = async () => {
    if (!course) return;
    try {
      await enroll(course.id).unwrap();
      toast.success('Enrolled successfully!');
    } catch (err: any) {
      toast.error(err?.data?.error || 'Failed to enroll');
    }
  };

  if (isLoading) return <Spinner size="lg" />;
  if (error || !course) return <ErrorMessage message="Course not found" />;

  return (
    <div>
      {/* Hero */}
      <section className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4">
          <div className="max-w-3xl">
            {course.category && <span className="text-primary-300 text-sm mb-2 block">{course.category.name}</span>}
            <h1 className="text-3xl font-bold mb-3">{course.title}</h1>
            <p className="text-gray-300 mb-4">{course.shortDescription || course.description?.slice(0, 200)}</p>
            <div className="flex flex-wrap items-center gap-4 text-sm">
              <span className="flex items-center gap-1">
                <span className="text-accent-400 font-bold">{Number(course.rating).toFixed(1)}</span>
                <span className="text-gray-400">({course.totalReviews} reviews)</span>
              </span>
              <span className="text-gray-400">{course.totalEnrollments} students</span>
              <span className="text-gray-400">{course.totalLessons} lessons</span>
              <span className="text-gray-400">{Math.round(course.totalDuration / 60)} min</span>
            </div>
            {course.instructor && (
              <p className="text-sm text-gray-400 mt-3">
                Created by <span className="text-primary-300">{course.instructor.firstName} {course.instructor.lastName}</span>
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left — Curriculum */}
        <div className="lg:col-span-2 space-y-6">
          {/* What you'll learn */}
          {course.whatYouLearn && course.whatYouLearn.length > 0 && (
            <div className="card p-6">
              <h2 className="text-lg font-bold mb-4">What you'll learn</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {course.whatYouLearn.map((item, i) => (
                  <div key={i} className="flex items-start gap-2 text-sm text-gray-700">
                    <svg className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                    {item}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Curriculum */}
          {course.sections && course.sections.length > 0 && (
            <div className="card p-6">
              <h2 className="text-lg font-bold mb-4">Course Curriculum</h2>
              <div className="space-y-3">
                {course.sections.map((section) => (
                  <details key={section.id} className="border border-gray-200 rounded-lg">
                    <summary className="px-4 py-3 cursor-pointer font-medium text-sm flex items-center justify-between hover:bg-gray-50">
                      {section.title}
                      <span className="text-xs text-gray-400">{section.lessons?.length || 0} lessons</span>
                    </summary>
                    <div className="border-t border-gray-100">
                      {section.lessons?.map((lesson) => (
                        <div key={lesson.id} className="px-4 py-2.5 text-sm flex items-center justify-between hover:bg-gray-50">
                          <div className="flex items-center gap-2">
                            {lesson.type === 'video' ? (
                              <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" /></svg>
                            ) : (
                              <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                            )}
                            <span className="text-gray-700">{lesson.title}</span>
                            {lesson.isFreePreview && <span className="badge bg-green-100 text-green-700">Preview</span>}
                          </div>
                          {lesson.videoDuration && (
                            <span className="text-xs text-gray-400">{Math.floor(lesson.videoDuration / 60)}:{String(lesson.videoDuration % 60).padStart(2, '0')}</span>
                          )}
                        </div>
                      ))}
                    </div>
                  </details>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right — Sidebar (Price + Enroll) */}
        <div className="lg:col-span-1">
          <div className="card p-6 sticky top-24">
            <div className="mb-4">
              {course.discountPrice && Number(course.discountPrice) < Number(course.price) ? (
                <div className="flex items-center gap-2">
                  <span className="text-3xl font-bold">&#8377;{Number(course.discountPrice).toLocaleString()}</span>
                  <span className="text-lg text-gray-400 line-through">&#8377;{Number(course.price).toLocaleString()}</span>
                </div>
              ) : Number(course.price) === 0 ? (
                <span className="text-3xl font-bold text-green-600">Free</span>
              ) : (
                <span className="text-3xl font-bold">&#8377;{Number(course.price).toLocaleString()}</span>
              )}
            </div>

            {enrollmentCheck?.enrolled ? (
              <Link to={`/learn/${course.slug}`} className="btn-primary w-full text-center block">
                Continue Learning
              </Link>
            ) : (
              <button onClick={handleEnroll} disabled={enrolling || !isAuthenticated} className="btn-primary w-full">
                {!isAuthenticated ? 'Login to Enroll' : enrolling ? 'Enrolling...' : 'Enroll Now'}
              </button>
            )}

            <div className="mt-4 space-y-2 text-sm text-gray-600">
              <p>{course.totalLessons} lessons</p>
              <p>{Math.round(course.totalDuration / 60)} minutes of content</p>
              <p>Level: {course.level}</p>
              <p>Language: {course.language}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════
// DASHBOARD PAGE
// ═══════════════════════════════════════════
export function DashboardPage() {
  const { user } = useAppSelector((s) => s.auth);
  const { data, isLoading } = useGetMyEnrollmentsQuery({});
  const enrollments = (data as any)?.enrollments || [];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-2">Welcome back, {user?.firstName || user?.username}!</h1>
      <p className="text-gray-500 mb-8">Continue where you left off</p>

      <h2 className="text-lg font-semibold mb-4">My Courses</h2>
      {isLoading ? <Spinner /> : enrollments.length === 0 ? (
        <EmptyState title="No enrollments yet" description="Browse courses to get started" />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {enrollments.map((enrollment: any) => (
            <div key={enrollment.id} className="card overflow-hidden">
              {enrollment.course?.thumbnail && (
                <img src={enrollment.course.thumbnail} className="w-full aspect-video object-cover" alt="" />
              )}
              <div className="p-4">
                <h3 className="font-semibold text-sm mb-2">{enrollment.course?.title}</h3>
                <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
                  <div className="bg-primary-600 h-2 rounded-full" style={{ width: `${enrollment.progressPercent}%` }} />
                </div>
                <div className="flex items-center justify-between text-xs text-gray-500">
                  <span>{Number(enrollment.progressPercent).toFixed(0)}% complete</span>
                  <span className={`badge ${enrollment.status === 'completed' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'}`}>
                    {enrollment.status}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
