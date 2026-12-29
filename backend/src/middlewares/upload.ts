import fs from 'fs';
import path from 'path';
import multer from 'multer';
import { AppError } from '../utils/AppError';

const uploadDir = process.env.VERCEL
  ? path.join('/tmp', 'uploads', 'products')
  : path.resolve(process.cwd(), 'uploads', 'products');
fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadDir);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const safeName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
    cb(null, safeName);
  },
});

const allowedMimes = new Set(['image/jpeg', 'image/png', 'image/webp']);

export const uploadProductImage = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!allowedMimes.has(file.mimetype)) {
      return cb(
        new AppError(
          'Format gambar harus JPG, PNG, atau WebP',
          400,
          'INVALID_FILE_TYPE'
        )
      );
    }
    cb(null, true);
  },
});
