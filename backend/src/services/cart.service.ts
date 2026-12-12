import { prisma } from '../db/prisma';
import { AppError } from '../utils/AppError';

async function getOrCreateCart(userId: string) {
  let cart = await prisma.cart.findUnique({ where: { userId } });
  if (!cart) {
    cart = await prisma.cart.create({ data: { userId } });
  }
  return cart;
}

export async function getCart(userId: string) {
  const cart = await getOrCreateCart(userId);
  const items = await prisma.cartItem.findMany({
    where: { cartId: cart.id },
    orderBy: { createdAt: 'asc' },
    include: {
      variant: {
        include: {
          size: true,
          color: true,
          product: {
            include: {
              images: { orderBy: { sortOrder: 'asc' } },
            },
          },
        },
      },
    },
  });

  let subtotal = 0;
  let hasStockIssue = false;

  const formattedItems = items.map((item) => {
    const v = item.variant;
    const p = v.product;
    const unitPrice = v.priceOverride ?? p.basePrice;
    const lineTotal = unitPrice * item.quantity;
    const isAvailable = p.isActive && v.isActive && v.stock >= item.quantity;
    if (!isAvailable) {
      hasStockIssue = true;
    }
    subtotal += lineTotal;

    const primaryImg =
      p.images.find((img) => img.isPrimary)?.imageUrl ??
      p.images[0]?.imageUrl ??
      null;

    return {
      id: item.id,
      variantId: v.id,
      sku: v.sku,
      productId: p.id,
      productName: p.name,
      productSlug: p.slug,
      imageUrl: primaryImg,
      size: v.size.name,
      color: v.color.name,
      colorHex: v.color.hexCode,
      unitPrice,
      quantity: item.quantity,
      availableStock: v.stock,
      isAvailable,
      lineTotal,
    };
  });

  return {
    id: cart.id,
    items: formattedItems,
    totalItems: formattedItems.reduce((acc, i) => acc + i.quantity, 0),
    subtotal,
    hasStockIssue,
  };
}

export async function addCartItem(
  userId: string,
  input: { variantId: string; quantity: number }
) {
  const variant = await prisma.productVariant.findUnique({
    where: { id: input.variantId },
    include: { product: { select: { isActive: true, name: true } } },
  });

  if (!variant || !variant.isActive || !variant.product.isActive) {
    throw new AppError('Varian produk tidak ditemukan atau nonaktif', 404, 'VARIANT_NOT_FOUND');
  }

  if (variant.stock <= 0) {
    throw new AppError('Stok varian produk sedang habis', 409, 'OUT_OF_STOCK');
  }

  const cart = await getOrCreateCart(userId);
  const existing = await prisma.cartItem.findUnique({
    where: { cartId_variantId: { cartId: cart.id, variantId: variant.id } },
  });

  const desiredQty = (existing?.quantity ?? 0) + input.quantity;
  if (desiredQty > variant.stock) {
    throw new AppError(
      `Stok tidak mencukupi. Maksimal tersedia: ${variant.stock} unit`,
      409,
      'INSUFFICIENT_STOCK'
    );
  }

  if (existing) {
    await prisma.cartItem.update({
      where: { id: existing.id },
      data: { quantity: desiredQty },
    });
  } else {
    await prisma.cartItem.create({
      data: {
        cartId: cart.id,
        variantId: variant.id,
        quantity: input.quantity,
      },
    });
  }

  return getCart(userId);
}

export async function updateCartItemQuantity(
  userId: string,
  itemId: string,
  quantity: number
) {
  const cart = await getOrCreateCart(userId);
  const item = await prisma.cartItem.findFirst({
    where: { id: itemId, cartId: cart.id },
    include: { variant: true },
  });

  if (!item) {
    throw new AppError('Item keranjang tidak ditemukan', 404, 'CART_ITEM_NOT_FOUND');
  }

  if (quantity > item.variant.stock) {
    throw new AppError(
      `Stok tidak mencukupi. Maksimal tersedia: ${item.variant.stock} unit`,
      409,
      'INSUFFICIENT_STOCK'
    );
  }

  await prisma.cartItem.update({
    where: { id: item.id },
    data: { quantity },
  });

  return getCart(userId);
}

export async function removeCartItem(userId: string, itemId: string) {
  const cart = await getOrCreateCart(userId);
  const item = await prisma.cartItem.findFirst({
    where: { id: itemId, cartId: cart.id },
  });

  if (!item) {
    throw new AppError('Item keranjang tidak ditemukan', 404, 'CART_ITEM_NOT_FOUND');
  }

  await prisma.cartItem.delete({ where: { id: item.id } });
  return getCart(userId);
}
