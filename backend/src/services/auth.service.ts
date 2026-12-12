import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../db/prisma';
import { env } from '../config/env';
import { AppError } from '../utils/AppError';

function signUserToken(userId: string, role: 'CUSTOMER' | 'ADMIN') {
  return jwt.sign({ userId, role }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn as jwt.SignOptions['expiresIn'],
  });
}

export async function registerCustomer(input: {
  name: string;
  email: string;
  password: string;
  phone?: string;
}) {
  const emailNormalized = input.email.trim().toLowerCase();
  const existing = await prisma.user.findUnique({
    where: { email: emailNormalized },
  });
  if (existing) {
    throw new AppError('Email sudah terdaftar', 409, 'EMAIL_EXISTS');
  }

  const passwordHash = await bcrypt.hash(input.password, 10);

  const user = await prisma.user.create({
    data: {
      name: input.name.trim(),
      email: emailNormalized,
      passwordHash,
      phone: input.phone?.trim() || null,
      role: 'CUSTOMER',
      cart: { create: {} },
    },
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

  const token = signUserToken(user.id, user.role);
  return { user, token };
}

export async function loginUser(input: { email: string; password: string }) {
  const emailNormalized = input.email.trim().toLowerCase();
  const user = await prisma.user.findUnique({
    where: { email: emailNormalized },
  });

  if (!user) {
    throw new AppError('Email atau kata sandi salah', 401, 'INVALID_CREDENTIALS');
  }
  if (!user.isActive) {
    throw new AppError(
      'Akun Anda telah dinonaktifkan. Hubungi admin.',
      403,
      'ACCOUNT_INACTIVE'
    );
  }

  const isValid = await bcrypt.compare(input.password, user.passwordHash);
  if (!isValid) {
    throw new AppError('Email atau kata sandi salah', 401, 'INVALID_CREDENTIALS');
  }

  const token = signUserToken(user.id, user.role);
  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      isActive: user.isActive,
    },
    token,
  };
}

export async function requestPasswordReset(email: string) {
  const emailNormalized = email.trim().toLowerCase();
  const user = await prisma.user.findUnique({
    where: { email: emailNormalized },
  });

  if (!user) {
    return {
      sent: true,
      resetTokenPreview: undefined as string | undefined,
    };
  }

  const rawToken = crypto.randomBytes(24).toString('hex');
  const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
  const expiresAt = new Date(Date.now() + 30 * 60 * 1000);

  await prisma.passwordResetToken.create({
    data: {
      userId: user.id,
      tokenHash,
      expiresAt,
    },
  });

  return {
    sent: true,
    resetTokenPreview: env.nodeEnv !== 'production' ? rawToken : undefined,
  };
}

export async function resetPasswordWithToken(input: {
  token: string;
  newPassword: string;
}) {
  const tokenHash = crypto
    .createHash('sha256')
    .update(input.token.trim())
    .digest('hex');

  const record = await prisma.passwordResetToken.findUnique({
    where: { tokenHash },
  });

  if (!record || record.usedAt || record.expiresAt < new Date()) {
    throw new AppError(
      'Token reset password tidak valid atau sudah kedaluwarsa',
      400,
      'INVALID_RESET_TOKEN'
    );
  }

  const passwordHash = await bcrypt.hash(input.newPassword, 10);

  await prisma.$transaction([
    prisma.user.update({
      where: { id: record.userId },
      data: { passwordHash },
    }),
    prisma.passwordResetToken.update({
      where: { id: record.id },
      data: { usedAt: new Date() },
    }),
  ]);
}
