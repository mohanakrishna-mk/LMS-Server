import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '@shared/database/connection';

interface ProgressAttributes {
  id: number;
  userId: number;
  lessonId: number;
  courseId: number;
  enrollmentId: number;
  isCompleted: boolean;
  completedAt?: Date;
  watchedSeconds?: number;     // video progress tracking
  lastPosition?: number;       // resume point for video
  score?: number;              // quiz/assignment score
  attempts?: number;           // quiz attempts
}

interface ProgressCreationAttributes extends Optional<ProgressAttributes,
  'id' | 'isCompleted' | 'watchedSeconds' | 'lastPosition' | 'attempts'
> {}

class Progress extends Model<ProgressAttributes, ProgressCreationAttributes> implements ProgressAttributes {
  declare id: number;
  declare userId: number;
  declare lessonId: number;
  declare courseId: number;
  declare enrollmentId: number;
  declare isCompleted: boolean;
  declare completedAt?: Date;
  declare watchedSeconds?: number;
  declare lastPosition?: number;
  declare score?: number;
  declare attempts?: number;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

Progress.init(
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    userId: { type: DataTypes.INTEGER, allowNull: false, field: 'user_id' },
    lessonId: { type: DataTypes.INTEGER, allowNull: false, field: 'lesson_id' },
    courseId: { type: DataTypes.INTEGER, allowNull: false, field: 'course_id' },
    enrollmentId: { type: DataTypes.INTEGER, allowNull: false, field: 'enrollment_id' },
    isCompleted: { type: DataTypes.BOOLEAN, defaultValue: false, field: 'is_completed' },
    completedAt: { type: DataTypes.DATE, field: 'completed_at' },
    watchedSeconds: { type: DataTypes.INTEGER, defaultValue: 0, field: 'watched_seconds' },
    lastPosition: { type: DataTypes.INTEGER, defaultValue: 0, field: 'last_position' },
    score: { type: DataTypes.DECIMAL(5, 2) },
    attempts: { type: DataTypes.INTEGER, defaultValue: 0 },
  },
  {
    sequelize,
    tableName: 'progress',
    indexes: [
      { unique: true, fields: ['user_id', 'lesson_id'] }, // one progress record per user per lesson
    ],
  }
);

export default Progress;
