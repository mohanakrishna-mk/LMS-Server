import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '@shared/database/connection';

interface CourseAttributes {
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
  totalDuration: number;       // total seconds across all lessons
  totalLessons: number;
  totalSections: number;
  rating: number;
  totalReviews: number;
  totalEnrollments: number;
  status: 'draft' | 'under-review' | 'published' | 'archived';
  publishedAt?: Date;
  isFeatured: boolean;
}

interface CourseCreationAttributes extends Optional<CourseAttributes,
  'id' | 'level' | 'language' | 'price' | 'totalDuration' | 'totalLessons' |
  'totalSections' | 'rating' | 'totalReviews' | 'totalEnrollments' | 'status' | 'isFeatured'
> {}

class Course extends Model<CourseAttributes, CourseCreationAttributes> implements CourseAttributes {
  declare id: number;
  declare title: string;
  declare slug: string;
  declare description?: string;
  declare shortDescription?: string;
  declare thumbnail?: string;
  declare previewVideoUrl?: string;
  declare instructorId: number;
  declare categoryId?: number;
  declare level: 'beginner' | 'intermediate' | 'advanced' | 'all-levels';
  declare language: string;
  declare price: number;
  declare discountPrice?: number;
  declare tags?: string[];
  declare requirements?: string[];
  declare whatYouLearn?: string[];
  declare totalDuration: number;
  declare totalLessons: number;
  declare totalSections: number;
  declare rating: number;
  declare totalReviews: number;
  declare totalEnrollments: number;
  declare status: 'draft' | 'under-review' | 'published' | 'archived';
  declare publishedAt?: Date;
  declare isFeatured: boolean;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

Course.init(
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    title: { type: DataTypes.STRING(200), allowNull: false },
    slug: { type: DataTypes.STRING(250), allowNull: false, unique: true },
    description: { type: DataTypes.TEXT },
    shortDescription: { type: DataTypes.STRING(500), field: 'short_description' },
    thumbnail: { type: DataTypes.STRING(500) },
    previewVideoUrl: { type: DataTypes.STRING(500), field: 'preview_video_url' },
    instructorId: { type: DataTypes.INTEGER, allowNull: false, field: 'instructor_id' },
    categoryId: { type: DataTypes.INTEGER, field: 'category_id' },
    level: {
      type: DataTypes.ENUM('beginner', 'intermediate', 'advanced', 'all-levels'),
      defaultValue: 'all-levels',
    },
    language: { type: DataTypes.STRING(30), defaultValue: 'English' },
    price: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0, validate: { min: 0 } },
    discountPrice: { type: DataTypes.DECIMAL(10, 2), field: 'discount_price', validate: { min: 0 } },
    tags: { type: DataTypes.ARRAY(DataTypes.STRING) },
    requirements: { type: DataTypes.ARRAY(DataTypes.TEXT) },
    whatYouLearn: { type: DataTypes.ARRAY(DataTypes.TEXT), field: 'what_you_learn' },
    totalDuration: { type: DataTypes.INTEGER, defaultValue: 0, field: 'total_duration' },
    totalLessons: { type: DataTypes.INTEGER, defaultValue: 0, field: 'total_lessons' },
    totalSections: { type: DataTypes.INTEGER, defaultValue: 0, field: 'total_sections' },
    rating: { type: DataTypes.DECIMAL(3, 2), defaultValue: 0 },
    totalReviews: { type: DataTypes.INTEGER, defaultValue: 0, field: 'total_reviews' },
    totalEnrollments: { type: DataTypes.INTEGER, defaultValue: 0, field: 'total_enrollments' },
    status: {
      type: DataTypes.ENUM('draft', 'under-review', 'published', 'archived'),
      defaultValue: 'draft',
    },
    publishedAt: { type: DataTypes.DATE, field: 'published_at' },
    isFeatured: { type: DataTypes.BOOLEAN, defaultValue: false, field: 'is_featured' },
  },
  { sequelize, tableName: 'courses' }
);

export default Course;
