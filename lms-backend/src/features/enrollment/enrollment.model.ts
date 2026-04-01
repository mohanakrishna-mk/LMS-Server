import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '@shared/database/connection';

interface EnrollmentAttributes {
  id: number;
  userId: number;
  courseId: number;
  status: 'active' | 'completed' | 'dropped' | 'expired';
  enrolledAt: Date;
  completedAt?: Date;
  progressPercent: number;
  lastAccessedAt?: Date;
  certificateUrl?: string;
  pricePaid: number;
}

interface EnrollmentCreationAttributes extends Optional<EnrollmentAttributes,
  'id' | 'status' | 'enrolledAt' | 'progressPercent' | 'pricePaid'
> {}

class Enrollment extends Model<EnrollmentAttributes, EnrollmentCreationAttributes> implements EnrollmentAttributes {
  declare id: number;
  declare userId: number;
  declare courseId: number;
  declare status: 'active' | 'completed' | 'dropped' | 'expired';
  declare enrolledAt: Date;
  declare completedAt?: Date;
  declare progressPercent: number;
  declare lastAccessedAt?: Date;
  declare certificateUrl?: string;
  declare pricePaid: number;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

Enrollment.init(
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    userId: { type: DataTypes.INTEGER, allowNull: false, field: 'user_id' },
    courseId: { type: DataTypes.INTEGER, allowNull: false, field: 'course_id' },
    status: {
      type: DataTypes.ENUM('active', 'completed', 'dropped', 'expired'),
      defaultValue: 'active',
    },
    enrolledAt: { type: DataTypes.DATE, defaultValue: DataTypes.NOW, field: 'enrolled_at' },
    completedAt: { type: DataTypes.DATE, field: 'completed_at' },
    progressPercent: { type: DataTypes.DECIMAL(5, 2), defaultValue: 0, field: 'progress_percent' },
    lastAccessedAt: { type: DataTypes.DATE, field: 'last_accessed_at' },
    certificateUrl: { type: DataTypes.STRING(500), field: 'certificate_url' },
    pricePaid: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0, field: 'price_paid' },
  },
  {
    sequelize,
    tableName: 'enrollments',
    indexes: [
      { unique: true, fields: ['user_id', 'course_id'] }, // one enrollment per user per course
    ],
  }
);

export default Enrollment;
