import { NextFunction, Request, Response } from 'express';
import { z } from 'zod';
import * as cartService from '../services/cart.service';
import { sendSuccess } from '../utils/response';

export const addCartItemSchema = z.object({
  variantId: z.string().uuid('ID varian tidak valid'),
  quantity: z.number().int().min(1).max(99),
});

export const updateCartItemSchema = z.object({
  quantity: z.number().int().min(1).max(99),
});

export async function getCart(req: Request, res: Response, next: NextFunction) {
  try {
    const cart = await cartService.getCart(req.user!.userId);
    return sendSuccess(res, cart);
  } catch (err) {
    next(err);
  }
}

export async function addCartItem(req: Request, res: Response, next: NextFunction) {
  try {
    const cart = await cartService.addCartItem(req.user!.userId, req.body);
    return sendSuccess(res, cart, 'Produk ditambahkan ke keranjang', 201);
  } catch (err) {
    next(err);
  }
}

export async function updateCartItem(req: Request, res: Response, next: NextFunction) {
  try {
    const cart = await cartService.updateCartItemQuantity(
      req.user!.userId,
      String(req.params.itemId),
      req.body.quantity
    );
    return sendSuccess(res, cart, 'Keranjang diperbarui');
  } catch (err) {
    next(err);
  }
}

export async function removeCartItem(req: Request, res: Response, next: NextFunction) {
  try {
    const cart = await cartService.removeCartItem(
      req.user!.userId,
      String(req.params.itemId)
    );
    return sendSuccess(res, cart, 'Item dihapus dari keranjang');
  } catch (err) {
    next(err);
  }
}
