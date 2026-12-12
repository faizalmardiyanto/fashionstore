import { Router } from 'express';
import * as reviewController from '../controllers/review.controller';
import { authenticate, requireRole } from '../middlewares/auth';
import { validateBody } from '../middlewares/validate';

const router = Router();

router.use(authenticate, requireRole('CUSTOMER'));

router.get('/me', reviewController.listMyReviews);
router.post('/', validateBody(reviewController.createReviewSchema), reviewController.createReview);

export default router;
