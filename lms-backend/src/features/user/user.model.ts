import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '@shared/database/connection';
import bcrypt from 'bcryptjs';

interface UserAttributes {
  id: number;
  username: string;
  email: string;
  password: string;
  firstName?: string;
  lastName?: string;
  role: 'student' | 'instructor' | 'admin';
  avatar?: string;
  bio?: string;
  isActive: boolean;
}

interface UserCreationAttributes extends Optional<UserAttributes, 'id' | 'role' | 'isActive'> {}

class User extends Model<UserAttributes, UserCreationAttributes> implements UserAttributes {
  declare id: number;
  declare username: string;
  declare email: string;
  declare password: string;
  declare firstName?: string;
  declare lastName?: string;
  declare role: 'student' | 'instructor' | 'admin';
  declare avatar?: string;
  declare bio?: string;
  declare isActive: boolean;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;

  async comparePassword(candidate: string): Promise<boolean> {
    return bcrypt.compare(candidate, this.password);
  }

  toJSON(): Omit<UserAttributes, 'password'> & { createdAt: Date; updatedAt: Date } {
    const values = { ...this.get() } as any;
    delete values.password;
    return values;
  }
}

User.init(
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    username: { type: DataTypes.STRING(50), allowNull: false, unique: true },
    email: { type: DataTypes.STRING(100), allowNull: false, unique: true, validate: { isEmail: true } },
    password: { type: DataTypes.STRING, allowNull: false },
    firstName: { type: DataTypes.STRING(50), field: 'first_name' },
    lastName: { type: DataTypes.STRING(50), field: 'last_name' },
    role: { type: DataTypes.ENUM('student', 'instructor', 'admin'), defaultValue: 'student' },
    avatar: { type: DataTypes.STRING(500) },
    bio: { type: DataTypes.TEXT },
    isActive: { type: DataTypes.BOOLEAN, defaultValue: true, field: 'is_active' },
  },
  {
    sequelize,
    tableName: 'users',
    hooks: {
      beforeCreate: async (user) => {
        if (user.password) user.password = await bcrypt.hash(user.password, 12);
      },
      beforeUpdate: async (user) => {
        if (user.changed('password')) user.password = await bcrypt.hash(user.password, 12);
      },
    },
  }
);

export default User;
