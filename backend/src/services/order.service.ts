import crypto from 'crypto';
import { OrderStatus, PaymentStatus, Prisma } from '@prisma/client';
import { prisma } from '../db/prisma';
import { AppError } from '../utils/AppError';
import { env } from '../config/env';

export interface ShippingMethodOption {
  code: 'REGULER' | 'EXPRESS' | 'SAMEDAY';
  name: string;
  estimatedDays: string;
  cost: number;
}

export const SHIPPING_METHODS: ShippingMethodOption[] = [
  { code: 'REGULER', name: 'Reguler', estimatedDays: '2–4 hari kerja', cost: 15000 },
  { code: 'EXPRESS', name: 'Express', estimatedDays: '1–2 hari kerja', cost: 30000 },
  { code: 'SAMEDAY', name: 'Same-Day', estimatedDays: 'Hari yang sama', cost: 45000 },
];

export const PAYMENT_METHODS = [
  { code: 'VIRTUAL_ACCOUNT', label: 'Virtual Account (BCA / Mandiri / BNI Sandbox)' },
  { code: 'QRIS_SANDBOX', label: 'QRIS / E-Wallet Sandbox' },
  { code: 'CREDIT_CARD_SANDBOX', label: 'Kartu Kredit / Debit Sandbox' },
];

function generateOrderNumber(): string {
  const now = new Date();
  const datePart = now.toISOString().slice(0, 10).replace(/-/g, '');
  const rand = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `FS-${datePart}-${rand}`;
}

export async function checkoutOrder(
  userId: string,
  input: {
    addressId?: string;
    shippingAddress?: {
      recipientName: string;
      phone: string;
      streetAddress: string;
      city: string;
      province: string;
      postalCode: string;
    };
    shippingMethod: 'REGULER' | 'EXPRESS' | 'SAMEDAY';
    paymentMethod: 'VIRTUAL_ACCOUNT' | 'QRIS_SANDBOX' | 'CREDIT_CARD_SANDBOX';
  }
) {
  const shippingOption = SHIPPING_METHODS.find((m) => m.code === input.shippingMethod);
  if (!shippingOption) {
    throw new AppError('Metode pengiriman tidak valid', 400, 'INVALID_SHIPPING_METHOD');
  }

  let recipient = '';
  let phone = '';
  let addressSnapshot = '';

  if (input.addressId) {
    const addr = await prisma.address.findFirst({
      where: { id: input.addressId, userId },
    });
    if (!addr) {
      throw new AppError('Alamat pengiriman tidak ditemukan', 404, 'ADDRESS_NOT_FOUND');
    }
    recipient = addr.recipientName;
    phone = addr.phone;
    addressSnapshot = `${addr.streetAddress}, ${addr.city}, ${addr.province} ${addr.postalCode}`;
  } else if (input.shippingAddress) {
    recipient = input.shippingAddress.recipientName.trim();
    phone = input.shippingAddress.phone.trim();
    addressSnapshot = `${input.shippingAddress.streetAddress.trim()}, ${input.shippingAddress.city.trim()}, ${input.shippingAddress.province.trim()} ${input.shippingAddress.postalCode.trim()}`;
  } else {
    throw new AppError('Alamat pengiriman wajib diisi', 400, 'ADDRESS_REQUIRED');
  }

  const order = await prisma.$transaction(async (tx) => {
    const cart = await tx.cart.findUnique({
      where: { userId },
      include: {
        items: {
          include: {
            variant: {
              include: {
                product: true,
                size: true,
                color: true,
              },
            },
          },
        },
      },
    });

    if (!cart || cart.items.length === 0) {
      throw new AppError('Keranjang belanja Anda kosong', 400, 'EMPTY_CART');
    }

    let subtotal = 0;
    const orderNumber = generateOrderNumber();
    const orderItemsData: Array<{
      productId: string;
      variantId: string;
      productNameSnapshot: string;
      skuSnapshot: string;
      sizeSnapshot: string;
      colorSnapshot: string;
      unitPrice: number;
      quantity: number;
      lineTotal: number;
    }> = [];

    for (const item of cart.items) {
      const v = item.variant;
      if (!v.isActive || !v.product.isActive) {
        throw new AppError(
          `Produk ${v.product.name} (${v.size.name}/${v.color.name}) sudah tidak tersedia`,
          409,
          'VARIANT_INACTIVE'
        );
      }

      // Atomic conditional stock decrement to eliminate overselling race conditions
      const decremented = await tx.productVariant.updateMany({
        where: {
          id: v.id,
          isActive: true,
          stock: { gte: item.quantity },
        },
        data: {
          stock: { decrement: item.quantity },
        },
      });

      if (decremented.count === 0) {
        throw new AppError(
          `Stok tidak mencukupi untuk ${v.product.name} (${v.size.name}, ${v.color.name})`,
          409,
          'INSUFFICIENT_STOCK'
        );
      }

      const unitPrice = v.priceOverride ?? v.product.basePrice;
      const lineTotal = unitPrice * item.quantity;
      subtotal += lineTotal;

      orderItemsData.push({
        productId: v.productId,
        variantId: v.id,
        productNameSnapshot: v.product.name,
        skuSnapshot: v.sku,
        sizeSnapshot: v.size.name,
        colorSnapshot: v.color.name,
        unitPrice,
        quantity: item.quantity,
        lineTotal,
      });

      await tx.stockHistory.create({
        data: {
          variantId: v.id,
          changedByUserId: userId,
          mutationType: 'ORDER_DEDUCTION',
          quantityChange: -item.quantity,
          stockBefore: v.stock,
          stockAfter: v.stock - item.quantity,
          reason: `Checkout pesanan ${orderNumber}`,
          referenceId: orderNumber,
        },
      });
    }

    const totalAmount = subtotal + shippingOption.cost;
    const gatewayTransactionId = `SBX-TX-${Date.now()}-${crypto
      .randomBytes(2)
      .toString('hex')
      .toUpperCase()}`;
    const paymentToken = crypto.randomBytes(16).toString('hex');

    const createdOrder = await tx.order.create({
      data: {
        orderNumber,
        userId,
        shippingRecipient: recipient,
        shippingPhone: phone,
        shippingAddressSnapshot: addressSnapshot,
        shippingMethod: shippingOption.code,
        shippingCost: shippingOption.cost,
        subtotal,
        totalAmount,
        status: 'PENDING_PAYMENT',
        items: { create: orderItemsData },
        payment: {
          create: {
            gatewayProvider: 'SANDBOX_SIMULATOR',
            paymentMethod: input.paymentMethod,
            gatewayTransactionId,
            paymentToken,
            paymentUrl: `/payment/${orderNumber}`,
            amount: totalAmount,
            status: 'PENDING',
          },
        },
      },
      include: {
        items: true,
        payment: true,
      },
    });

    await tx.cartItem.deleteMany({ where: { cartId: cart.id } });

    return createdOrder;
  });

  return order;
}

export async function processSandboxPaymentCallback(input: {
  orderNumber: string;
  outcome: 'PAID' | 'FAILED' | 'EXPIRED';
  webhookSignature?: string;
  actorUserId?: string;
}) {
  const order = await prisma.order.findUnique({
    where: { orderNumber: input.orderNumber },
    include: { payment: true, items: true },
  });

  if (!order || !order.payment) {
    throw new AppError('Pesanan atau transaksi pembayaran tidak ditemukan', 404, 'NOT_FOUND');
  }

  // Allow either valid webhook secret OR authenticated owner of the order (for sandbox simulator UI)
  const hasValidWebhook =
    input.webhookSignature && input.webhookSignature === env.paymentWebhookSecret;
  const isOwner = input.actorUserId && input.actorUserId === order.userId;

  if (!hasValidWebhook && !isOwner) {
    throw new AppError('Tanda tangan webhook tidak valid', 403, 'INVALID_SIGNATURE');
  }

  if (order.payment.status === 'PAID') {
    return order;
  }

  if (order.status === 'CANCELLED') {
    throw new AppError('Pesanan sudah dibatalkan', 400, 'ORDER_CANCELLED');
  }

  return prisma.$transaction(async (tx) => {
    const newPaymentStatus: PaymentStatus = input.outcome;
    const newOrderStatus: OrderStatus =
      input.outcome === 'PAID'
        ? 'PAID'
        : input.outcome === 'EXPIRED'
        ? 'CANCELLED'
        : order.status;

    await tx.payment.update({
      where: { id: order.payment!.id },
      data: {
        status: newPaymentStatus,
        paidAt: input.outcome === 'PAID' ? new Date() : null,
        rawCallbackPayload: {
          outcome: input.outcome,
          processedAt: new Date().toISOString(),
        } as Prisma.InputJsonValue,
      },
    });

    if (input.outcome === 'EXPIRED' && order.status === 'PENDING_PAYMENT') {
      await restoreOrderStock(tx, order.items, order.orderNumber, null, 'Pembayaran sandbox kedaluwarsa');
    }

    return tx.order.update({
      where: { id: order.id },
      data: {
        status: newOrderStatus,
        ...(input.outcome === 'EXPIRED'
          ? { cancellationReason: 'Pembayaran kedaluwarsa' }
          : {}),
      },
      include: { items: true, payment: true },
    });
  });
}

export async function restoreOrderStock(
  tx: Prisma.TransactionClient,
  items: Array<{ variantId: string; quantity: number }>,
  orderNumber: string,
  actorUserId: string | null,
  reason: string
) {
  for (const item of items) {
    const variant = await tx.productVariant.findUnique({
      where: { id: item.variantId },
    });
    if (!variant) continue;

    await tx.productVariant.update({
      where: { id: variant.id },
      data: { stock: { increment: item.quantity } },
    });

    await tx.stockHistory.create({
      data: {
        variantId: variant.id,
        changedByUserId: actorUserId,
        mutationType: 'ORDER_CANCEL_RESTORE',
        quantityChange: item.quantity,
        stockBefore: variant.stock,
        stockAfter: variant.stock + item.quantity,
        reason,
        referenceId: orderNumber,
      },
    });
  }
}

export async function listCustomerOrders(userId: string) {
  return prisma.order.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    include: {
      items: {
        include: {
          review: { select: { id: true, rating: true } },
        },
      },
      payment: {
        select: {
          id: true,
          paymentMethod: true,
          status: true,
          paidAt: true,
          paymentUrl: true,
        },
      },
    },
  });
}

export async function getCustomerOrderDetail(userId: string, orderNumber: string) {
  const order = await prisma.order.findFirst({
    where: { orderNumber, userId },
    include: {
      items: {
        include: {
          product: {
            select: {
              slug: true,
              images: { orderBy: { sortOrder: 'asc' }, take: 1 },
            },
          },
          review: { select: { id: true, rating: true, comment: true, createdAt: true } },
        },
      },
      payment: true,
    },
  });

  if (!order) {
    throw new AppError('Pesanan tidak ditemukan', 404, 'ORDER_NOT_FOUND');
  }
  return order;
}

export async function cancelCustomerOrder(
  userId: string,
  orderNumber: string,
  reason?: string
) {
  const order = await prisma.order.findFirst({
    where: { orderNumber, userId },
    include: { items: true, payment: true },
  });

  if (!order) {
    throw new AppError('Pesanan tidak ditemukan', 404, 'ORDER_NOT_FOUND');
  }

  // Business Rule: Customer can only cancel while PENDING_PAYMENT or PAID (before PROCESSING)
  if (order.status !== 'PENDING_PAYMENT' && order.status !== 'PAID') {
    throw new AppError(
      'Pesanan yang sudah diproses atau dikirim tidak dapat dibatalkan secara mandiri',
      400,
      'CANCELLATION_NOT_ALLOWED'
    );
  }

  return prisma.$transaction(async (tx) => {
    await restoreOrderStock(
      tx,
      order.items,
      order.orderNumber,
      userId,
      `Pembatalan pesanan oleh pelanggan: ${reason || 'Dibatalkan pelanggan'}`
    );

    if (order.payment && order.payment.status === 'PAID') {
      await tx.payment.update({
        where: { id: order.payment.id },
        data: { status: 'REFUNDED' },
      });
    }

    return tx.order.update({
      where: { id: order.id },
      data: {
        status: 'CANCELLED',
        cancellationReason: reason?.trim() || 'Dibatalkan oleh pelanggan',
      },
      include: { items: true, payment: true },
    });
  });
}
