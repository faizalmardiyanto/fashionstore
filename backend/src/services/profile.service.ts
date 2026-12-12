import bcrypt from 'bcryptjs';
import { prisma } from '../db/prisma';
import { AppError } from '../utils/AppError';

export async function getProfile(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      role: true,
      isActive: true,
      createdAt: true,
    },
  });
  if (!user) {
    throw new AppError('Pengguna tidak ditemukan', 404, 'NOT_FOUND');
  }
  return user;
}

export async function updateProfile(
  userId: string,
  input: { name: string; phone?: string | null }
) {
  return prisma.user.update({
    where: { id: userId },
    data: {
      name: input.name.trim(),
      phone: input.phone?.trim() || null,
    },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      role: true,
      isActive: true,
    },
  });
}

export async function changePassword(
  userId: string,
  input: { currentPassword: string; newPassword: string }
) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    throw new AppError('Pengguna tidak ditemukan', 404, 'NOT_FOUND');
  }

  const valid = await bcrypt.compare(input.currentPassword, user.passwordHash);
  if (!valid) {
    throw new AppError('Kata sandi saat ini tidak sesuai', 400, 'INVALID_PASSWORD');
  }

  const passwordHash = await bcrypt.hash(input.newPassword, 10);
  await prisma.user.update({
    where: { id: userId },
    data: { passwordHash },
  });
}

export async function listAddresses(userId: string) {
  return prisma.address.findMany({
    where: { userId },
    orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }],
  });
}

export async function createAddress(
  userId: string,
  input: {
    label: string;
    recipientName: string;
    phone: string;
    streetAddress: string;
    city: string;
    province: string;
    postalCode: string;
    isDefault?: boolean;
  }
) {
  return prisma.$transaction(async (tx) => {
    const existingCount = await tx.address.count({ where: { userId } });
    const shouldBeDefault = Boolean(input.isDefault) || existingCount === 0;

    if (shouldBeDefault) {
      await tx.address.updateMany({
        where: { userId, isDefault: true },
        data: { isDefault: false },
      });
    }

    return tx.address.create({
      data: {
        userId,
        label: input.label.trim(),
        recipientName: input.recipientName.trim(),
        phone: input.phone.trim(),
        streetAddress: input.streetAddress.trim(),
        city: input.city.trim(),
        province: input.province.trim(),
        postalCode: input.postalCode.trim(),
        isDefault: shouldBeDefault,
      },
    });
  });
}

export async function updateAddress(
  userId: string,
  addressId: string,
  input: Partial<{
    label: string;
    recipientName: string;
    phone: string;
    streetAddress: string;
    city: string;
    province: string;
    postalCode: string;
    isDefault: boolean;
  }>
) {
  const existing = await prisma.address.findFirst({
    where: { id: addressId, userId },
  });
  if (!existing) {
    throw new AppError('Alamat tidak ditemukan', 404, 'NOT_FOUND');
  }

  return prisma.$transaction(async (tx) => {
    if (input.isDefault) {
      await tx.address.updateMany({
        where: { userId, isDefault: true },
        data: { isDefault: false },
      });
    }

    return tx.address.update({
      where: { id: addressId },
      data: {
        ...(input.label !== undefined ? { label: input.label.trim() } : {}),
        ...(input.recipientName !== undefined
          ? { recipientName: input.recipientName.trim() }
          : {}),
        ...(input.phone !== undefined ? { phone: input.phone.trim() } : {}),
        ...(input.streetAddress !== undefined
          ? { streetAddress: input.streetAddress.trim() }
          : {}),
        ...(input.city !== undefined ? { city: input.city.trim() } : {}),
        ...(input.province !== undefined ? { province: input.province.trim() } : {}),
        ...(input.postalCode !== undefined ? { postalCode: input.postalCode.trim() } : {}),
        ...(input.isDefault !== undefined ? { isDefault: input.isDefault } : {}),
      },
    });
  });
}

export async function deleteAddress(userId: string, addressId: string) {
  const existing = await prisma.address.findFirst({
    where: { id: addressId, userId },
  });
  if (!existing) {
    throw new AppError('Alamat tidak ditemukan', 404, 'NOT_FOUND');
  }

  await prisma.$transaction(async (tx) => {
    await tx.address.delete({ where: { id: addressId } });
    if (existing.isDefault) {
      const nextDefault = await tx.address.findFirst({
        where: { userId },
        orderBy: { createdAt: 'desc' },
      });
      if (nextDefault) {
        await tx.address.update({
          where: { id: nextDefault.id },
          data: { isDefault: true },
        });
      }
    }
  });
}
