import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcrypt';
import { z } from 'zod';
import { User } from '../models';
import { AppError } from '../middleware/error.middleware';
import { signAccessToken, signRefreshToken } from '../utils/jwt';

// Validation Schemas
const signupSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
  phone: z.string().optional(),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const refreshSchema = z.object({
  refreshToken: z.string().min(1),
});

export const signup = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const validated = signupSchema.parse(req.body);

    const existingUser = await User.findOne({ where: { email: validated.email } });
    if (existingUser) {
      throw new AppError(409, 'User with this email already exists');
    }

    const passwordHash = await bcrypt.hash(validated.password, 10);

    const user = await User.create({
      name: validated.name,
      email: validated.email,
      passwordHash,
      phone: validated.phone,
    });

    const accessToken = signAccessToken(user.id);
    const refreshToken = signRefreshToken(user.id);

    // According to plan, we store refresh token hashed in db for security, or plain string.
    user.refreshToken = refreshToken; // Storing plain for now, as decided in plan options to keep simple, can upgrade to hash.
    await user.save();

    res.status(201).json({
      success: true,
      data: {
        user: { id: user.id, name: user.name, email: user.email },
        tokens: { accessToken, refreshToken },
      },
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const validated = loginSchema.parse(req.body);

    const user = await User.findOne({ where: { email: validated.email } });
    if (!user) {
      throw new AppError(401, 'Invalid credentials');
    }

    const isMatch = await bcrypt.compare(validated.password, user.passwordHash);
    if (!isMatch) {
      throw new AppError(401, 'Invalid credentials');
    }

    const accessToken = signAccessToken(user.id);
    const refreshToken = signRefreshToken(user.id);

    user.refreshToken = refreshToken;
    await user.save();

    res.status(200).json({
      success: true,
      data: {
        user: { id: user.id, name: user.name, email: user.email },
        tokens: { accessToken, refreshToken },
      },
    });
  } catch (error) {
    next(error);
  }
};

export const refresh = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { refreshToken } = refreshSchema.parse(req.body);

    const user = await User.findOne({ where: { refreshToken } });
    if (!user) {
      throw new AppError(401, 'Invalid or expired refresh token');
    }

    // Sign new tokens
    const newAccessToken = signAccessToken(user.id);
    const newRefreshToken = signRefreshToken(user.id);

    user.refreshToken = newRefreshToken;
    await user.save();

    res.status(200).json({
      success: true,
      data: {
        tokens: { accessToken: newAccessToken, refreshToken: newRefreshToken },
      },
    });
  } catch (error) {
    next(error);
  }
};

export const logout = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.userId; // Set by auth middleware
    if (!userId) throw new AppError(401, 'Unauthorized');

    await User.update({ refreshToken: null }, { where: { id: userId } });

    res.status(200).json({
      success: true,
      message: 'Logged out successfully',
    });
  } catch (error) {
    next(error);
  }
};

export const getMe = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.userId;
    if (!userId) throw new AppError(401, 'Unauthorized');

    const user = await User.findByPk(userId, { attributes: ['id', 'name', 'email', 'phone', 'createdAt'] });
    if (!user) {
      throw new AppError(404, 'User not found');
    }

    res.status(200).json({
      success: true,
      data: { user },
    });
  } catch (error) {
    next(error);
  }
};
