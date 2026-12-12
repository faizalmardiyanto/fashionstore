import { NextFunction, Request, Response } from 'express';
import { z } from 'zod';
import * as orderService from '../services/order.service';
import { sendSuccess } from '../utils/response';

export const checkoutSchema = z
  .object({
    addressId: z.string().uuid().optional(),
    shippingAddress: z
      .object({
        recipientName: z.string().min(2),
        phone: z.string().min(8),
        streetAddress: z.string().min(5),
        city: z.string().min(2),
        province: z.string().min(2),
        postalCode: z.string().min(4),
      })
      .optional(),
    shippingMethod: z.enum(['REGULER', 'EXPRESS', 'SAMEDAY']),
    paymentMethod: z.enum(['VIRTUAL_ACCOUNT', 'QRIS_SANDBOX', 'CREDIT_CARD_SANDBOX']),
  })
  .refine((d) => Boolean(d.addressId || d.shippingAddress), {
    message: 'Pilih alamat tersimpan atau isi alamat pengiriman baru',
  });

export const sandboxCallbackSchema = z.object({
  orderNumber: z.string().min(4),
  outcome: z.enum(['PAID', 'FAILED', 'EXPIRED']),
});

export const cancelOrderSchema = z.object({
  reason: z.string().max(255).optional(),
});

export async function getShippingMethods(_req: Request, res: Response) {
  return sendSuccess(res, {
    shippingMethods: orderService.SHIPPING_METHODS,
    paymentMethods: orderService.PAYMENT_METHODS,
  });
}

export async function checkout(req: Request, res: Response, next: NextFunction) {
  try {
    const order = await orderService.checkoutOrder(req.user!.userId, req.body);
    return sendSuccess(res, order, 'Pesanan berhasil dibuat', 201);
  } catch (err) {
    next(err);
  }
}

export async function sandboxCallback(req: Request, res: Response, next: NextFunction) {
  try {
    const sigHeader = req.headers['x-sandbox-signature'];
    const order = await orderService.processSandboxPaymentCallback({
      orderNumber: req.body.orderNumber,
      outcome: req.body.outcome,
      webhookSignature: typeof sigHeader === 'string' ? sigHeader : undefined,
      actorUserId: req.user?.userId,
    });
    return sendSuccess(res, order, 'Status pembayaran diperbarui');
  } catch (err) {
    next(err);
  }
}

export async function listOrders(req: Request, res: Response, next: NextFunction) {
  try {
    const orders = await orderService.listCustomerOrders(req.user!.userId);
    return sendSuccess(res, orders);
  } catch (err) {
    next(err);
  }
}

export async function getOrderDetail(req: Request, res: Response, next: NextFunction) {
  try {
    const order = await orderService.getCustomerOrderDetail(
      req.user!.userId,
      String(req.params.orderNumber)
    );
    return sendSuccess(res, order);
  } catch (err) {
    next(err);
  }
}

export async function cancelOrder(req: Request, res: Response, next: NextFunction) {
  try {
    const order = await orderService.cancelCustomerOrder(
      req.user!.userId,
      String(req.params.orderNumber),
      req.body?.reason
    );
    return sendSuccess(res, order, 'Pesanan berhasil dibatalkan');
  } catch (err) {
    next(err);
  }
}
