import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '@shared/database/connection';

interface LessonAttributes {
  id: number;
  sectionId: number;
  courseId: number;
  title: string;
  slug: string;
  content?: string;              // Rich text / markdown content
  videoUrl?: string;
  videoDuration?: number;        // seconds
  documentUrl?: string;
  type: 'video' | 'text' | 'quiz' | 'assignment';
  sortOrder: number;
  isFreePreview: boolean;
  isPublished: boolean;
}

interface LessonCreationAttributes extends Optional<LessonAttributes,
  'id' | 'type' | 'sortOrder' | 'isFreePreview' | 'isPublished'
> {}

class Lesson extends Model<LessonAttributes, LessonCreationAttributes> implements LessonAttributes {
  declare id: number;
  declare sectionId: number;
  declare courseId: number;
  declare title: string;
  declare slug: string;
  declare content?: string;
  declare videoUrl?: string;
  declare videoDuration?: number;
  declare documentUrl?: string;
  declare type: 'video' | 'text' | 'quiz' | 'assignment';
  declare sortOrder: number;
  declare isFreePreview: boolean;
  declare isPublished: boolean;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

Lesson.init(
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    sectionId: { type: DataTypes.INTEGER, allowNull: false, field: 'section_id' },
    courseId: { type: DataTypes.INTEGER, allowNull: false, field: 'course_id' },
    title: { type: DataTypes.STRING(200), allowNull: false },
    slug: { type: DataTypes.STRING(250), allowNull: false },
    content: { type: DataTypes.TEXT },
    videoUrl: { type: DataTypes.STRING(500), field: 'video_url' },
    videoDuration: { type: DataTypes.INTEGER, field: 'video_duration' },
    documentUrl: { type: DataTypes.STRING(500), field: 'document_url' },
    type: {
      type: DataTypes.ENUM('video', 'text', 'quiz', 'assignment'),
      defaultValue: 'video',
    },
    sortOrder: { type: DataTypes.INTEGER, defaultValue: 0, field: 'sort_order' },
    isFreePreview: { type: DataTypes.BOOLEAN, defaultValue: false, field: 'is_free_preview' },
    isPublished: { type: DataTypes.BOOLEAN, defaultValue: false, field: 'is_published' },
  },
  { sequelize, tableName: 'lessons' }
);

export default Lesson;
