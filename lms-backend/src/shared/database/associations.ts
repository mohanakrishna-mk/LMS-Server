import User from '@features/user/user.model';
import Course from '@features/course/course.model';
import Category from '@features/category/category.model';
import Section from '@features/lesson/section.model';
import Lesson from '@features/lesson/lesson.model';
import Enrollment from '@features/enrollment/enrollment.model';
import Progress from '@features/progress/progress.model';
import Review from '@features/review/review.model';
import Notification from '@features/notification/notification.model';

export function setupAssociations() {
  // ─── Category ↔ Course ───
  Category.hasMany(Course, { foreignKey: 'category_id', as: 'courses' });
  Course.belongsTo(Category, { foreignKey: 'category_id', as: 'category' });

  // ─── Instructor (User) ↔ Course ───
  User.hasMany(Course, { foreignKey: 'instructor_id', as: 'taughtCourses' });
  Course.belongsTo(User, { foreignKey: 'instructor_id', as: 'instructor' });

  // ─── Course ↔ Section ───
  Course.hasMany(Section, { foreignKey: 'course_id', as: 'sections', onDelete: 'CASCADE' });
  Section.belongsTo(Course, { foreignKey: 'course_id', as: 'course' });

  // ─── Section ↔ Lesson ───
  Section.hasMany(Lesson, { foreignKey: 'section_id', as: 'lessons', onDelete: 'CASCADE' });
  Lesson.belongsTo(Section, { foreignKey: 'section_id', as: 'section' });

  // ─── Course ↔ Lesson (direct for fast lookups) ───
  Course.hasMany(Lesson, { foreignKey: 'course_id', as: 'lessons' });
  Lesson.belongsTo(Course, { foreignKey: 'course_id' });

  // ─── Enrollment: User ↔ Course ───
  User.hasMany(Enrollment, { foreignKey: 'user_id', as: 'enrollments' });
  Enrollment.belongsTo(User, { foreignKey: 'user_id', as: 'student' });
  Course.hasMany(Enrollment, { foreignKey: 'course_id', as: 'enrollments' });
  Enrollment.belongsTo(Course, { foreignKey: 'course_id', as: 'course' });

  // ─── Progress: User ↔ Lesson ───
  User.hasMany(Progress, { foreignKey: 'user_id', as: 'progress' });
  Progress.belongsTo(User, { foreignKey: 'user_id' });
  Lesson.hasMany(Progress, { foreignKey: 'lesson_id', as: 'progress' });
  Progress.belongsTo(Lesson, { foreignKey: 'lesson_id', as: 'lesson' });
  Course.hasMany(Progress, { foreignKey: 'course_id', as: 'progress' });
  Progress.belongsTo(Course, { foreignKey: 'course_id' });
  Enrollment.hasMany(Progress, { foreignKey: 'enrollment_id', as: 'progress' });
  Progress.belongsTo(Enrollment, { foreignKey: 'enrollment_id' });

  // ─── Review: User ↔ Course ───
  User.hasMany(Review, { foreignKey: 'user_id', as: 'reviews' });
  Review.belongsTo(User, { foreignKey: 'user_id', as: 'reviewer' });
  Course.hasMany(Review, { foreignKey: 'course_id', as: 'reviews' });
  Review.belongsTo(Course, { foreignKey: 'course_id', as: 'course' });

  // ─── Notification → User ───
  User.hasMany(Notification, { foreignKey: 'user_id', as: 'notifications' });
  Notification.belongsTo(User, { foreignKey: 'user_id' });
}

export { User, Course, Category, Section, Lesson, Enrollment, Progress, Review, Notification };
