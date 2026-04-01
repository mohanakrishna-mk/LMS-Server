import jwt from 'jsonwebtoken';
import { Op } from 'sequelize';
import User from '@features/user/user.model';
import { ApiError } from '@shared/utils/ApiError';
import { env } from '@shared/config/env';

class AuthService {
  private generateTokens(userId: number, role: string) {
    const accessToken = jwt.sign(
      { userId, role },
      env.jwt.secret,
      { expiresIn: env.jwt.expiresIn }
    );
    const refreshToken = jwt.sign(
      { userId },
      env.jwt.refreshSecret,
      { expiresIn: env.jwt.refreshExpiresIn }
    );
    return { accessToken, refreshToken };
  }

  async login(username: string, password: string) {
    const user = await User.findOne({
      where: {
        [Op.or]: [{ username }, { email: username }], // Allow login with email too
      },
    });
    if (!user || !(await user.comparePassword(password))) {
      throw ApiError.unauthorized('Invalid credentials');
    }
    if (!user.isActive) {
      throw ApiError.forbidden('Account is deactivated');
    }
    const tokens = this.generateTokens(user.id, user.role);
    return { ...user.toJSON(), ...tokens };
  }

  async register(data: {
    username: string;
    email: string;
    password: string;
    firstName?: string;
    lastName?: string;
    role?: 'student' | 'instructor';
  }) {
    const exists = await User.findOne({
      where: { [Op.or]: [{ username: data.username }, { email: data.email }] },
    });
    if (exists) throw ApiError.conflict('Username or email already exists');

    // Only allow student/instructor registration; admin is manual
    if (data.role && data.role !== 'student' && data.role !== 'instructor') {
      throw ApiError.badRequest('Invalid role for registration');
    }

    const user = await User.create(data);
    const tokens = this.generateTokens(user.id, user.role);
    return { ...user.toJSON(), ...tokens };
  }

  async getMe(userId: number) {
    const user = await User.findByPk(userId);
    if (!user) throw ApiError.notFound('User not found');
    return user;
  }

  async refreshToken(token: string) {
    try {
      const decoded = jwt.verify(token, env.jwt.refreshSecret) as { userId: number };
      const user = await User.findByPk(decoded.userId);
      if (!user) throw ApiError.notFound('User not found');
      if (!user.isActive) throw ApiError.forbidden('Account is deactivated');
      return this.generateTokens(user.id, user.role);
    } catch (err) {
      if (err instanceof ApiError) throw err;
      throw ApiError.unauthorized('Invalid refresh token');
    }
  }

  async updateProfile(userId: number, data: {
    firstName?: string;
    lastName?: string;
    bio?: string;
    avatar?: string;
  }) {
    const user = await User.findByPk(userId);
    if (!user) throw ApiError.notFound('User not found');
    return user.update(data);
  }

  async changePassword(userId: number, currentPassword: string, newPassword: string) {
    const user = await User.findByPk(userId);
    if (!user) throw ApiError.notFound('User not found');

    if (!(await user.comparePassword(currentPassword))) {
      throw ApiError.badRequest('Current password is incorrect');
    }

    user.password = newPassword; // Hook will hash it
    await user.save();
    return { message: 'Password changed successfully' };
  }
}

export default new AuthService();
