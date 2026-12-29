import path from 'path';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config/env';
import authRoutes from './routes/auth.routes';
import profileRoutes from './routes/profile.routes';
import catalogRoutes from './routes/catalog.routes';
import cartRoutes from './routes/cart.routes';
import orderRoutes from './routes/order.routes';
import reviewRoutes from './routes/review.routes';
import adminRoutes from './routes/admin.routes';
import { errorHandler } from './middlewares/errorHandler';
import { sendError, sendSuccess } from './utils/response';

export function createApp() {
  const app = express();

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
  );
  app.use(
    cors({
      origin: process.env.VERCEL && !process.env.CORS_ORIGIN ? true : env.corsOrigin,
      credentials: true,
    })
  );
  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true }));

  const uploadsRoot = process.env.VERCEL
    ? path.join('/tmp', 'uploads')
    : path.resolve(process.cwd(), 'uploads');
  app.use('/uploads', express.static(uploadsRoot));

  app.get('/api/v1/health', (_req, res) => {
    return sendSuccess(res, { status: 'ok', service: 'fashionstore-api' });
  });

  app.use('/api/v1/auth', authRoutes);
  app.use('/api/v1/profile', profileRoutes);
  app.use('/api/v1', catalogRoutes);
  app.use('/api/v1/cart', cartRoutes);
  app.use('/api/v1', orderRoutes);
  app.use('/api/v1/reviews', reviewRoutes);
  app.use('/api/v1/admin', adminRoutes);

  app.use((_req, res) => {
    return sendError(res, 'Endpoint tidak ditemukan', 404, 'ROUTE_NOT_FOUND');
  });

  app.use(errorHandler);
  return app;
}
