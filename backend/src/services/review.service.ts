import { prisma } from '../db/prisma';
import { AppError } from '../utils/AppError';

export async function listMyReviews(userId: string) {
  return prisma.review.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    include: {
      product: {
        select: {
          id: true,
          name: true,
          slug: true,
          images: { orderBy: { sortOrder: 'asc' }, take: 1 },
        },
      },
      orderItem: {
        select: {
          sizeSnapshot: true,
          colorSnapshot: true,
          order: { select: { orderNumber: true } },
        },
      },
    },
  });
}

export async function createReview(
  userId: string,
  input: { orderItemId: string; rating: number; comment: string }
) {
  const orderItem = await prisma.orderItem.findUnique({
    where: { id: input.orderItemId },
    include: {
      order: true,
      review: true,
    },
  });

  if (!orderItem || orderItem.order.userId !== userId) {
    throw new AppError('Item pesanan tidak ditemukan', 404, 'ORDER_ITEM_NOT_FOUND');
  }

  if (orderItem.order.status !== 'DELIVERED') {
    throw new AppError(
      'Ulasan hanya dapat dikirim untuk pesanan yang telah berstatus DELIVERED',
      403,
      'REVIEW_NOT_ALLOWED'
    );
  }

  if (orderItem.review) {
    throw new AppError(
      'Anda sudah memberikan ulasan untuk item pesanan ini',
      409,
      'REVIEW_ALREADY_EXISTS'
    );
  }

  return prisma.review.create({
    data: {
      userId,
      productId: orderItem.productId,
      orderItemId: orderItem.id,
      rating: input.rating,
      comment: input.comment.trim(),
      status: 'PUBLISHED',
    },
  });
}
