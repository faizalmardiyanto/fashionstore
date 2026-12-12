import { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { AppError } from '../utils/AppError';
import { sendError } from '../utils/response';
import { env } from '../config/env';

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
) {
  if (err instanceof AppError) {
    return sendError(res, err.message, err.statusCode, err.errorCode, err.details);
  }

  if (err instanceof ZodError) {
    return sendError(
      res,
      'Validasi input gagal',
      422,
      'VALIDATION_ERROR',
      err.errors.map((e) => ({
        path: e.path.join('.'),
        message: e.message,
      }))
    );
  }

  const prismaErr = err as { code?: string; meta?: { target?: string[] } };
  if (prismaErr?.code === 'P2002') {
    return sendError(
      res,
      'Data sudah terdaftar (duplikat)',
      409,
      'CONFLICT',
      prismaErr.meta?.target
    );
  }
  if (prismaErr?.code === 'P2025') {
    return sendError(res, 'Data tidak ditemukan', 404, 'NOT_FOUND');
  }

  if (env.nodeEnv !== 'production') {
    console.error('Unhandled error:', err);
  }

  return sendError(
    res,
    'Terjadi kesalahan internal pada server',
    500,
    'INTERNAL_SERVER_ERROR'
  );
}
