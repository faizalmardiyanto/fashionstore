import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { Role } from '@prisma/client';
import { env } from '../config/env';
import { AppError } from '../utils/AppError';
import { prisma } from '../db/prisma';

export interface AuthPayload {
  userId: string;
  role: Role;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthPayload;
    }
  }
}

export async function authenticate(
  req: Request,
  _res: Response,
  next: NextFunction
) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError('Token autentikasi tidak ditemukan', 401, 'UNAUTHORIZED');
    }

    const token = authHeader.slice(7);
    const decoded = jwt.verify(token, env.jwtSecret) as AuthPayload;

    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: { id: true, role: true, isActive: true },
    });

    if (!user) {
      throw new AppError('Pengguna tidak ditemukan', 401, 'UNAUTHORIZED');
    }
    if (!user.isActive) {
      throw new AppError('Akun Anda telah dinonaktifkan oleh admin', 403, 'ACCOUNT_INACTIVE');
    }

    req.user = { userId: user.id, role: user.role };
    next();
  } catch (err) {
    if (err instanceof AppError) {
      return next(err);
    }
    return next(new AppError('Sesi tidak valid atau telah berakhir', 401, 'INVALID_TOKEN'));
  }
}

export function requireRole(...roles: Role[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new AppError('Autentikasi diperlukan', 401, 'UNAUTHORIZED'));
    }
    if (!roles.includes(req.user.role)) {
      return next(new AppError('Anda tidak memiliki izin akses untuk fitur ini', 403, 'FORBIDDEN'));
    }
    next();
  };
}
