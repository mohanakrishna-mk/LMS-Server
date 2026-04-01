import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '@shared/database/connection';

interface NotificationAttributes {
  id: number;
  userId: number;
  type: 'enrollment' | 'progress' | 'review' | 'announcement' | 'certificate' | 'system';
  title: string;
  message: string;
  data?: Record<string, any>;     // JSON payload (courseId, lessonId, etc.)
  isRead: boolean;
  readAt?: Date;
}

interface NotificationCreationAttributes extends Optional<NotificationAttributes, 'id' | 'isRead'> {}

class Notification extends Model<NotificationAttributes, NotificationCreationAttributes> implements NotificationAttributes {
  declare id: number;
  declare userId: number;
  declare type: 'enrollment' | 'progress' | 'review' | 'announcement' | 'certificate' | 'system';
  declare title: string;
  declare message: string;
  declare data?: Record<string, any>;
  declare isRead: boolean;
  declare readAt?: Date;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

Notification.init(
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    userId: { type: DataTypes.INTEGER, allowNull: false, field: 'user_id' },
    type: {
      type: DataTypes.ENUM('enrollment', 'progress', 'review', 'announcement', 'certificate', 'system'),
      allowNull: false,
    },
    title: { type: DataTypes.STRING(200), allowNull: false },
    message: { type: DataTypes.TEXT, allowNull: false },
    data: { type: DataTypes.JSONB },
    isRead: { type: DataTypes.BOOLEAN, defaultValue: false, field: 'is_read' },
    readAt: { type: DataTypes.DATE, field: 'read_at' },
  },
  {
    sequelize,
    tableName: 'notifications',
    indexes: [
      { fields: ['user_id', 'is_read'] }, // fast query for unread notifications
    ],
  }
);

export default Notification;
