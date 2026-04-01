import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '@shared/database/connection';

interface ReviewAttributes {
  id: number;
  userId: number;
  courseId: number;
  rating: number;
  title?: string;
  comment?: string;
  isVerified: boolean;   // verified = user actually enrolled
  helpfulCount: number;
}

interface ReviewCreationAttributes extends Optional<ReviewAttributes, 'id' | 'isVerified' | 'helpfulCount'> {}

class Review extends Model<ReviewAttributes, ReviewCreationAttributes> implements ReviewAttributes {
  declare id: number;
  declare userId: number;
  declare courseId: number;
  declare rating: number;
  declare title?: string;
  declare comment?: string;
  declare isVerified: boolean;
  declare helpfulCount: number;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

Review.init(
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    userId: { type: DataTypes.INTEGER, allowNull: false, field: 'user_id' },
    courseId: { type: DataTypes.INTEGER, allowNull: false, field: 'course_id' },
    rating: { type: DataTypes.INTEGER, allowNull: false, validate: { min: 1, max: 5 } },
    title: { type: DataTypes.STRING(200) },
    comment: { type: DataTypes.TEXT },
    isVerified: { type: DataTypes.BOOLEAN, defaultValue: false, field: 'is_verified' },
    helpfulCount: { type: DataTypes.INTEGER, defaultValue: 0, field: 'helpful_count' },
  },
  {
    sequelize,
    tableName: 'reviews',
    indexes: [
      { unique: true, fields: ['user_id', 'course_id'] }, // one review per user per course
    ],
  }
);

export default Review;
