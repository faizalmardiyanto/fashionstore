import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import * as authController from '../controllers/auth.controller';
import { authenticate } from '../middlewares/auth';
import { validateBody } from '../middlewares/validate';

const router = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 50,
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => process.env.NODE_ENV === 'test',
});

router.post('/register', authLimiter, validateBody(authController.registerSchema), authController.register);
router.post('/login', authLimiter, validateBody(authController.loginSchema), authController.login);
router.post('/logout', authenticate, authController.logout);
router.post('/forgot-password', authLimiter, validateBody(authController.forgotPasswordSchema), authController.forgotPassword);
router.post('/reset-password', authLimiter, validateBody(authController.resetPasswordSchema), authController.resetPassword);

export default router;
