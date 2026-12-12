import { NextFunction, Request, Response } from 'express';
import { z } from 'zod';
import * as profileService from '../services/profile.service';
import { sendSuccess } from '../utils/response';

export const updateProfileSchema = z.object({
  name: z.string().min(2).max(100),
  phone: z.string().max(20).optional().nullable(),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z
    .string()
    .min(8, 'Kata sandi baru minimal 8 karakter')
    .regex(/^(?=.*[A-Za-z])(?=.*\d).+$/, 'Kata sandi harus mengandung huruf dan angka'),
});

export const addressSchema = z.object({
  label: z.string().min(2).max(50),
  recipientName: z.string().min(2).max(100),
  phone: z.string().min(8).max(20),
  streetAddress: z.string().min(5).max(255),
  city: z.string().min(2).max(100),
  province: z.string().min(2).max(100),
  postalCode: z.string().min(4).max(15),
  isDefault: z.boolean().optional(),
});

export const updateAddressSchema = addressSchema.partial();

export async function getProfile(req: Request, res: Response, next: NextFunction) {
  try {
    const user = await profileService.getProfile(req.user!.userId);
    return sendSuccess(res, user);
  } catch (err) {
    next(err);
  }
}

export async function updateProfile(req: Request, res: Response, next: NextFunction) {
  try {
    const user = await profileService.updateProfile(req.user!.userId, req.body);
    return sendSuccess(res, user, 'Profil berhasil diperbarui');
  } catch (err) {
    next(err);
  }
}

export async function changePassword(req: Request, res: Response, next: NextFunction) {
  try {
    await profileService.changePassword(req.user!.userId, req.body);
    return sendSuccess(res, null, 'Kata sandi berhasil diubah');
  } catch (err) {
    next(err);
  }
}

export async function listAddresses(req: Request, res: Response, next: NextFunction) {
  try {
    const addresses = await profileService.listAddresses(req.user!.userId);
    return sendSuccess(res, addresses);
  } catch (err) {
    next(err);
  }
}

export async function createAddress(req: Request, res: Response, next: NextFunction) {
  try {
    const address = await profileService.createAddress(req.user!.userId, req.body);
    return sendSuccess(res, address, 'Alamat berhasil ditambahkan', 201);
  } catch (err) {
    next(err);
  }
}

export async function updateAddress(req: Request, res: Response, next: NextFunction) {
  try {
    const address = await profileService.updateAddress(
      req.user!.userId,
      String(req.params.id),
      req.body
    );
    return sendSuccess(res, address, 'Alamat berhasil diperbarui');
  } catch (err) {
    next(err);
  }
}

export async function deleteAddress(req: Request, res: Response, next: NextFunction) {
  try {
    await profileService.deleteAddress(req.user!.userId, String(req.params.id));
    return sendSuccess(res, null, 'Alamat berhasil dihapus');
  } catch (err) {
    next(err);
  }
}
