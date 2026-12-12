import { NextFunction, Request, Response } from 'express';
import { z } from 'zod';
import * as authService from '../services/auth.service';
import { sendSuccess } from '../utils/response';

export const registerSchema = z.object({
  name: z.string().min(2, 'Nama minimal 2 karakter').max(100),
  email: z.string().email('Format email tidak valid'),
  password: z
    .string()
    .min(8, 'Kata sandi minimal 8 karakter')
    .regex(/^(?=.*[A-Za-z])(?=.*\d).+$/, 'Kata sandi harus mengandung huruf dan angka'),
  phone: z.string().min(8).max(20).optional(),
});

export const loginSchema = z.object({
  email: z.string().email('Format email tidak valid'),
  password: z.string().min(1, 'Kata sandi wajib diisi'),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email('Format email tidak valid'),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(10, 'Token tidak valid'),
  newPassword: z
    .string()
    .min(8, 'Kata sandi baru minimal 8 karakter')
    .regex(/^(?=.*[A-Za-z])(?=.*\d).+$/, 'Kata sandi harus mengandung huruf dan angka'),
});

export async function register(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await authService.registerCustomer(req.body);
    return sendSuccess(res, result, 'Registrasi berhasil', 201);
  } catch (err) {
    next(err);
  }
}

export async function login(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await authService.loginUser(req.body);
    return sendSuccess(res, result, 'Login berhasil');
  } catch (err) {
    next(err);
  }
}

export async function logout(_req: Request, res: Response) {
  return sendSuccess(res, null, 'Logout berhasil');
}

export async function forgotPassword(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const result = await authService.requestPasswordReset(req.body.email);
    return sendSuccess(
      res,
      result,
      'Jika email terdaftar, instruksi reset password telah dikirim'
    );
  } catch (err) {
    next(err);
  }
}

export async function resetPassword(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    await authService.resetPasswordWithToken(req.body);
    return sendSuccess(res, null, 'Kata sandi berhasil diperbarui');
  } catch (err) {
    next(err);
  }
}
