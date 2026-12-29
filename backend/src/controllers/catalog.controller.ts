import { NextFunction, Request, Response } from 'express';
import { z } from 'zod';
import * as catalogService from '../services/catalog.service';
import { sendSuccess } from '../utils/response';

const productQuerySchema = z.object({
  search: z.string().optional(),
  category: z.string().optional(),
  minPrice: z.coerce.number().int().nonnegative().optional(),
  maxPrice: z.coerce.number().int().nonnegative().optional(),
  sizeId: z.string().optional(),
  colorId: z.string().optional(),
  sort: z
    .enum(['newest', 'price_asc', 'price_desc', 'rating_desc', 'best_selling'])
    .optional()
    .default('newest'),
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(48).optional().default(12),
});

export async function getHomepage(_req: Request, res: Response, next: NextFunction) {
  try {
    const data = await catalogService.getHomepageData();
    return sendSuccess(res, data);
  } catch (err) {
    next(err);
  }
}

export async function getCategories(_req: Request, res: Response, next: NextFunction) {
  try {
    const data = await catalogService.listCategories();
    return sendSuccess(res, data);
  } catch (err) {
    next(err);
  }
}

export async function getFilterOptions(_req: Request, res: Response, next: NextFunction) {
  try {
    const data = await catalogService.getFilterOptions();
    return sendSuccess(res, data);
  } catch (err) {
    next(err);
  }
}

export async function listProducts(req: Request, res: Response, next: NextFunction) {
  try {
    const parsed = productQuerySchema.parse(req.query);
    const { items, meta } = await catalogService.listProducts({
      ...parsed,
      page: parsed.page ?? 1,
      limit: parsed.limit ?? 12,
    });
    return sendSuccess(res, items, 'Berhasil', 200, meta);
  } catch (err) {
    next(err);
  }
}

export async function getProductBySlug(req: Request, res: Response, next: NextFunction) {
  try {
    const product = await catalogService.getProductBySlug(String(req.params.slug));
    return sendSuccess(res, product);
  } catch (err) {
    next(err);
  }
}
