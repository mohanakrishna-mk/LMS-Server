// ─── User ───
export interface User {
  id: number;
  username: string;
  email: string;
  firstName?: string;
  lastName?: string;
  role: 'student' | 'instructor' | 'admin';
  avatar?: string;
  bio?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

// ─── Auth ───
export interface AuthResponse extends User {
  accessToken: string;
  refreshToken: string;
}

export interface LoginPayload {
  username: string;
  password: string;
}

export interface RegisterPayload {
  username: string;
  email: string;
  password: string;
  firstName?: string;
  lastName?: string;
  role?: 'student' | 'instructor';
}

// ─── Category ───
export interface Category {
  id: number;
  name: string;
  slug: string;
  description?: string;
  icon?: string;
  parentId?: number;
  sortOrder: number;
  subcategories?: Category[];
}

// ─── Course ───
export interface Course {
  id: number;
  title: string;
  slug: string;
  description?: string;
  shortDescription?: string;
  thumbnail?: string;
  previewVideoUrl?: string;
  instructorId: number;
  categoryId?: number;
  level: 'beginner' | 'intermediate' | 'advanced' | 'all-levels';
  language: string;
  price: number;
  discountPrice?: number;
  tags?: string[];
  requirements?: string[];
  whatYouLearn?: string[];
  totalDuration: number;
  totalLessons: number;
  totalSections: number;
  rating: number;
  totalReviews: number;
  totalEnrollments: number;
  status: 'draft' | 'under-review' | 'published' | 'archived';
  publishedAt?: string;
  isFeatured: boolean;
  createdAt: string;
  updatedAt: string;
  // Eager loaded
  category?: Category;
  instructor?: User;
  sections?: Section[];
  reviews?: Review[];
}

// ─── Section & Lesson ───
export interface Section {
  id: number;
  courseId: number;
  title: string;
  description?: string;
  sortOrder: number;
  lessons?: Lesson[];
}

export interface Lesson {
  id: number;
  sectionId: number;
  courseId: number;
  title: string;
  slug: string;
  content?: string;
  videoUrl?: string;
  videoDuration?: number;
  documentUrl?: string;
  type: 'video' | 'text' | 'quiz' | 'assignment';
  sortOrder: number;
  isFreePreview: boolean;
  isPublished: boolean;
}

// ─── Enrollment ───
export interface Enrollment {
  id: number;
  userId: number;
  courseId: number;
  status: 'active' | 'completed' | 'dropped' | 'expired';
  enrolledAt: string;
  completedAt?: string;
  progressPercent: number;
  lastAccessedAt?: string;
  pricePaid: number;
  course?: Course;
}

// ─── Progress ───
export interface Progress {
  id: number;
  userId: number;
  lessonId: number;
  courseId: number;
  enrollmentId: number;
  isCompleted: boolean;
  completedAt?: string;
  watchedSeconds?: number;
  lastPosition?: number;
  score?: number;
  attempts?: number;
  lesson?: Lesson;
}

// ─── Review ───
export interface Review {
  id: number;
  userId: number;
  courseId: number;
  rating: number;
  title?: string;
  comment?: string;
  isVerified: boolean;
  helpfulCount: number;
  createdAt: string;
  reviewer?: User;
}

// ─── Notification ───
export interface Notification {
  id: number;
  userId: number;
  type: 'enrollment' | 'progress' | 'review' | 'announcement' | 'certificate' | 'system';
  title: string;
  message: string;
  data?: Record<string, any>;
  isRead: boolean;
  readAt?: string;
  createdAt: string;
}

// ─── Paginated Response ───
export interface PaginatedResponse<T> {
  [key: string]: T[] | number | boolean;
  total: number;
  skip: number;
  limit: number;
  totalPages: number;
  currentPage: number;
  hasMore: boolean;
}

// ─── API Error ───
export interface ApiErrorResponse {
  error: string;
  statusCode: number;
  stack?: string;
}
