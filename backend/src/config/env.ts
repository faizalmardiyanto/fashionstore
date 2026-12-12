import dotenv from 'dotenv';

dotenv.config();

export const env = {
  port: Number(process.env.PORT || 4000),
  nodeEnv: process.env.NODE_ENV || 'development',
  databaseUrl:
    process.env.DATABASE_URL ||
    'postgresql://postgres:postgres@127.0.0.1:5432/fashionstore?schema=public',
  jwtSecret: process.env.JWT_SECRET || 'fashionstore-dev-secret-change-in-prod-32chars',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  useEmbeddedPostgres: process.env.USE_EMBEDDED_POSTGRES === 'true',
  paymentWebhookSecret:
    process.env.PAYMENT_WEBHOOK_SECRET || 'fashionstore-sandbox-webhook-secret',
};
