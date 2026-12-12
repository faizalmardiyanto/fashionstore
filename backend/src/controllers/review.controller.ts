import { NextFunction, Request, Response } from 'express';
import { z } from 'zod';
import * as reviewService from '../services/review.service';
import { sendSuccess } from '../utils/response';

export const createReviewSchema = z.object({
  orderItemId: z.string().uuid('ID item pesanan tidak valid'),
  rating: z.number().int().min(1).max(5),
  comment: z.string().min(5, 'Ulasan minimal 5 karakter').max(1000),
});

export async function listMyReviews(req: Request, res: Response, next: NextFunction) {
  try {
    const reviews = await reviewService.listMyReviews(req.user!.userId);
    return sendSuccess(res, reviews);
  } catch (err) {
    next(err);
  }
}

export async function createReview(req: Request, res: Response, next: NextFunction) {
  try {
    const review = await reviewService.createReview(req.user!.userId, req.body);
    return sendSuccess(res, review, 'Terima kasih atas ulasan Anda', 201);
  } catch (err) {
    next(err);
  }
}
