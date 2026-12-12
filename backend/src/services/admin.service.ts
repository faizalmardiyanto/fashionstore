import { OrderStatus, Prisma, ReviewStatus } from '@prisma/client';
import { prisma } from '../db/prisma';
import { AppError } from '../utils/AppError';
import { restoreOrderStock } from './order.service';

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export async function getDashboardStats() {
  const [
    revenueAgg,
    totalOrders,
    totalCustomers,
    totalProducts,
    recentOrders,
    variantsForLowStock,
    paidOrders,
  ] = await Promise.all([
    prisma.order.aggregate({
      where: { status: { in: ['PAID', 'PROCESSING', 'SHIPPED', 'DELIVERED'] } },
      _sum: { totalAmount: true },
    }),
    prisma.order.count(),
    prisma.user.count({ where: { role: 'CUSTOMER' } }),
    prisma.product.count({ where: { isActive: true } }),
    prisma.order.findMany({
      take: 8,
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { name: true, email: true } },
        payment: { select: { status: true, paymentMethod: true } },
      },
    }),
    prisma.productVariant.findMany({
      where: { isActive: true, product: { isActive: true } },
      select: { stock: true, lowStockThreshold: true },
    }),
    prisma.order.findMany({
      where: { status: { in: ['PAID', 'PROCESSING', 'SHIPPED', 'DELIVERED'] } },
      select: { createdAt: true, totalAmount: true },
      orderBy: { createdAt: 'asc' },
    }),
  ]);

  const lowStockCount = variantsForLowStock.filter(
    (v) => v.stock <= v.lowStockThreshold
  ).length;

  const salesByDate = new Map<string, { date: string; revenue: number; orders: number }>();
  for (const o of paidOrders) {
    const day = o.createdAt.toISOString().slice(0, 10);
    const existing = salesByDate.get(day) ?? { date: day, revenue: 0, orders: 0 };
    existing.revenue += o.totalAmount;
    existing.orders += 1;
    salesByDate.set(day, existing);
  }

  return {
    kpis: {
      totalRevenue: revenueAgg._sum.totalAmount ?? 0,
      totalOrders,
      totalCustomers,
      totalProducts,
      lowStockCount,
    },
    recentOrders,
    salesSeries: Array.from(salesByDate.values()).slice(-14),
  };
}

// --- Categories, Sizes, Colors ---
export async function listCategories() {
  return prisma.category.findMany({
    orderBy: { name: 'asc' },
    include: { _count: { select: { products: true } } },
  });
}

export async function createCategory(input: {
  name: string;
  description?: string;
  isActive?: boolean;
}) {
  const slug = slugify(input.name);
  return prisma.category.create({
    data: {
      name: input.name.trim(),
      slug,
      description: input.description?.trim() || null,
      isActive: input.isActive ?? true,
    },
  });
}

export async function updateCategory(
  id: string,
  input: Partial<{ name: string; description: string; isActive: boolean }>
) {
  return prisma.category.update({
    where: { id },
    data: {
      ...(input.name !== undefined
        ? { name: input.name.trim(), slug: slugify(input.name) }
        : {}),
      ...(input.description !== undefined
        ? { description: input.description.trim() || null }
        : {}),
      ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
    },
  });
}

export async function deleteCategory(id: string) {
  const count = await prisma.product.count({ where: { categoryId: id } });
  if (count > 0) {
    throw new AppError(
      'Kategori masih memiliki produk. Nonaktifkan kategori atau pindahkan produk terlebih dahulu.',
      400,
      'CATEGORY_IN_USE'
    );
  }
  await prisma.category.delete({ where: { id } });
}

export async function listSizes() {
  return prisma.size.findMany({ orderBy: { sortOrder: 'asc' } });
}

export async function createSize(input: { name: string; sortOrder?: number }) {
  return prisma.size.create({
    data: { name: input.name.trim(), sortOrder: input.sortOrder ?? 10 },
  });
}

export async function deleteSize(id: string) {
  const count = await prisma.productVariant.count({ where: { sizeId: id } });
  if (count > 0) {
    throw new AppError('Ukuran sedang digunakan pada varian produk', 400, 'SIZE_IN_USE');
  }
  await prisma.size.delete({ where: { id } });
}

export async function listColors() {
  return prisma.color.findMany({ orderBy: { name: 'asc' } });
}

export async function createColor(input: { name: string; hexCode: string }) {
  return prisma.color.create({
    data: { name: input.name.trim(), hexCode: input.hexCode.trim() },
  });
}

export async function deleteColor(id: string) {
  const count = await prisma.productVariant.count({ where: { colorId: id } });
  if (count > 0) {
    throw new AppError('Warna sedang digunakan pada varian produk', 400, 'COLOR_IN_USE');
  }
  await prisma.color.delete({ where: { id } });
}

// --- Products & Variants ---
export async function listAdminProducts() {
  return prisma.product.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      category: true,
      images: { orderBy: { sortOrder: 'asc' } },
      variants: {
        include: { size: true, color: true },
        orderBy: [{ size: { sortOrder: 'asc' } }, { color: { name: 'asc' } }],
      },
    },
  });
}

export async function createProduct(
  adminUserId: string,
  input: {
    categoryId: string;
    name: string;
    description: string;
    basePrice: number;
    isFeatured?: boolean;
    isActive?: boolean;
    imageUrls?: string[];
    variants?: Array<{
      sizeId: string;
      colorId: string;
      sku: string;
      stock: number;
      priceOverride?: number | null;
      lowStockThreshold?: number;
    }>;
  }
) {
  const baseSlug = slugify(input.name);
  const existingSlug = await prisma.product.findUnique({ where: { slug: baseSlug } });
  const slug = existingSlug ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

  return prisma.$transaction(async (tx) => {
    const product = await tx.product.create({
      data: {
        categoryId: input.categoryId,
        name: input.name.trim(),
        slug,
        description: input.description.trim(),
        basePrice: input.basePrice,
        isFeatured: input.isFeatured ?? false,
        isActive: input.isActive ?? true,
        images: input.imageUrls?.length
          ? {
              create: input.imageUrls.map((url, idx) => ({
                imageUrl: url,
                isPrimary: idx === 0,
                sortOrder: idx,
              })),
            }
          : undefined,
      },
    });

    if (input.variants?.length) {
      for (const v of input.variants) {
        const variant = await tx.productVariant.create({
          data: {
            productId: product.id,
            sizeId: v.sizeId,
            colorId: v.colorId,
            sku: v.sku.trim().toUpperCase(),
            stock: v.stock,
            priceOverride: v.priceOverride ?? null,
            lowStockThreshold: v.lowStockThreshold ?? 5,
            isActive: true,
          },
        });
        await tx.stockHistory.create({
          data: {
            variantId: variant.id,
            changedByUserId: adminUserId,
            mutationType: 'INITIAL',
            quantityChange: v.stock,
            stockBefore: 0,
            stockAfter: v.stock,
            reason: 'Stok awal pembuatan produk',
          },
        });
      }
    }

    return tx.product.findUnique({
      where: { id: product.id },
      include: {
        category: true,
        images: true,
        variants: { include: { size: true, color: true } },
      },
    });
  });
}

export async function updateProduct(
  id: string,
  input: Partial<{
    categoryId: string;
    name: string;
    description: string;
    basePrice: number;
    isFeatured: boolean;
    isActive: boolean;
  }>
) {
  return prisma.product.update({
    where: { id },
    data: {
      ...(input.categoryId !== undefined ? { categoryId: input.categoryId } : {}),
      ...(input.name !== undefined ? { name: input.name.trim() } : {}),
      ...(input.description !== undefined ? { description: input.description.trim() } : {}),
      ...(input.basePrice !== undefined ? { basePrice: input.basePrice } : {}),
      ...(input.isFeatured !== undefined ? { isFeatured: input.isFeatured } : {}),
      ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
    },
    include: {
      category: true,
      images: true,
      variants: { include: { size: true, color: true } },
    },
  });
}

export async function deleteProduct(id: string) {
  const orderedCount = await prisma.orderItem.count({ where: { productId: id } });
  if (orderedCount > 0) {
    // Preserve order history integrity by soft-deactivating instead of hard deleting
    return prisma.product.update({
      where: { id },
      data: { isActive: false },
    });
  }
  await prisma.product.delete({ where: { id } });
  return null;
}

export async function addProductImage(
  productId: string,
  imageUrl: string,
  isPrimary = false
) {
  return prisma.$transaction(async (tx) => {
    const existingCount = await tx.productImage.count({ where: { productId } });
    const primary = isPrimary || existingCount === 0;
    if (primary) {
      await tx.productImage.updateMany({
        where: { productId, isPrimary: true },
        data: { isPrimary: false },
      });
    }
    return tx.productImage.create({
      data: {
        productId,
        imageUrl,
        isPrimary: primary,
        sortOrder: existingCount,
      },
    });
  });
}

export async function createVariant(
  adminUserId: string,
  productId: string,
  input: {
    sizeId: string;
    colorId: string;
    sku: string;
    stock: number;
    priceOverride?: number | null;
    lowStockThreshold?: number;
  }
) {
  return prisma.$transaction(async (tx) => {
    const variant = await tx.productVariant.create({
      data: {
        productId,
        sizeId: input.sizeId,
        colorId: input.colorId,
        sku: input.sku.trim().toUpperCase(),
        stock: input.stock,
        priceOverride: input.priceOverride ?? null,
        lowStockThreshold: input.lowStockThreshold ?? 5,
        isActive: true,
      },
      include: { size: true, color: true },
    });

    await tx.stockHistory.create({
      data: {
        variantId: variant.id,
        changedByUserId: adminUserId,
        mutationType: 'INITIAL',
        quantityChange: input.stock,
        stockBefore: 0,
        stockAfter: input.stock,
        reason: 'Penambahan varian produk baru',
      },
    });

    return variant;
  });
}

export async function updateVariant(
  variantId: string,
  input: Partial<{
    sku: string;
    priceOverride: number | null;
    lowStockThreshold: number;
    isActive: boolean;
  }>
) {
  return prisma.productVariant.update({
    where: { id: variantId },
    data: {
      ...(input.sku !== undefined ? { sku: input.sku.trim().toUpperCase() } : {}),
      ...(input.priceOverride !== undefined ? { priceOverride: input.priceOverride } : {}),
      ...(input.lowStockThreshold !== undefined
        ? { lowStockThreshold: input.lowStockThreshold }
        : {}),
      ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
    },
    include: { size: true, color: true },
  });
}

export async function deleteVariant(variantId: string) {
  const orderedCount = await prisma.orderItem.count({ where: { variantId } });
  if (orderedCount > 0) {
    return prisma.productVariant.update({
      where: { id: variantId },
      data: { isActive: false },
    });
  }
  await prisma.productVariant.delete({ where: { id: variantId } });
  return null;
}

// --- Inventory Management ---
export async function listInventory(lowStockOnly = false) {
  const variants = await prisma.productVariant.findMany({
    orderBy: [{ stock: 'asc' }, { product: { name: 'asc' } }],
    include: {
      product: { select: { id: true, name: true, slug: true, isActive: true } },
      size: true,
      color: true,
    },
  });

  const mapped = variants.map((v) => ({
    ...v,
    isLowStock: v.stock <= v.lowStockThreshold,
  }));

  return lowStockOnly ? mapped.filter((v) => v.isLowStock) : mapped;
}

export async function adjustStock(
  variantId: string,
  adminUserId: string,
  input: { quantityChange: number; reason: string; mutationType?: 'RESTOCK' | 'ADJUSTMENT' }
) {
  if (input.quantityChange === 0) {
    throw new AppError('Perubahan stok tidak boleh bernilai 0', 400, 'INVALID_QUANTITY');
  }

  return prisma.$transaction(async (tx) => {
    const variant = await tx.productVariant.findUnique({ where: { id: variantId } });
    if (!variant) {
      throw new AppError('Varian tidak ditemukan', 404, 'VARIANT_NOT_FOUND');
    }

    const stockAfter = variant.stock + input.quantityChange;
    if (stockAfter < 0) {
      throw new AppError(
        `Stok akhir tidak boleh negatif (stok saat ini: ${variant.stock})`,
        422,
        'NEGATIVE_STOCK'
      );
    }

    const updated = await tx.productVariant.update({
      where: { id: variantId },
      data: { stock: stockAfter },
      include: { product: true, size: true, color: true },
    });

    await tx.stockHistory.create({
      data: {
        variantId,
        changedByUserId: adminUserId,
        mutationType:
          input.mutationType ?? (input.quantityChange > 0 ? 'RESTOCK' : 'ADJUSTMENT'),
        quantityChange: input.quantityChange,
        stockBefore: variant.stock,
        stockAfter,
        reason: input.reason.trim(),
      },
    });

    return updated;
  });
}

export async function listStockHistory(variantId?: string) {
  return prisma.stockHistory.findMany({
    where: variantId ? { variantId } : undefined,
    orderBy: { createdAt: 'desc' },
    take: 100,
    include: {
      variant: {
        select: {
          sku: true,
          product: { select: { name: true } },
          size: { select: { name: true } },
          color: { select: { name: true } },
        },
      },
      changedByUser: { select: { name: true, email: true } },
    },
  });
}

// --- Admin Orders ---
export async function listAdminOrders(query: {
  status?: OrderStatus;
  search?: string;
}) {
  const where: Prisma.OrderWhereInput = {};
  if (query.status) where.status = query.status;
  if (query.search) {
    const term = query.search.trim();
    where.OR = [
      { orderNumber: { contains: term, mode: 'insensitive' } },
      { shippingRecipient: { contains: term, mode: 'insensitive' } },
      { user: { name: { contains: term, mode: 'insensitive' } } },
    ];
  }

  return prisma.order.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    include: {
      user: { select: { id: true, name: true, email: true } },
      payment: true,
      items: true,
    },
  });
}

export async function getAdminOrderDetail(id: string) {
  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      user: { select: { id: true, name: true, email: true, phone: true } },
      items: true,
      payment: true,
    },
  });
  if (!order) {
    throw new AppError('Pesanan tidak ditemukan', 404, 'ORDER_NOT_FOUND');
  }
  return order;
}

export async function verifyAdminPayment(orderId: string) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { payment: true },
  });
  if (!order || !order.payment) {
    throw new AppError('Pesanan atau data pembayaran tidak ditemukan', 404, 'NOT_FOUND');
  }
  if (order.status === 'CANCELLED') {
    throw new AppError('Pesanan sudah dibatalkan', 400, 'ORDER_CANCELLED');
  }

  return prisma.$transaction(async (tx) => {
    await tx.payment.update({
      where: { id: order.payment!.id },
      data: { status: 'PAID', paidAt: new Date() },
    });

    return tx.order.update({
      where: { id: order.id },
      data: { status: order.status === 'PENDING_PAYMENT' ? 'PAID' : order.status },
      include: { items: true, payment: true },
    });
  });
}

const ALLOWED_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  PENDING_PAYMENT: ['PAID', 'CANCELLED'],
  PAID: ['PROCESSING', 'CANCELLED'],
  PROCESSING: ['SHIPPED', 'CANCELLED'],
  SHIPPED: ['DELIVERED'],
  DELIVERED: [],
  CANCELLED: [],
};

export async function updateAdminOrderStatus(
  orderId: string,
  adminUserId: string,
  input: {
    status: OrderStatus;
    courierName?: string;
    trackingNumber?: string;
    cancellationReason?: string;
  }
) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { items: true, payment: true },
  });

  if (!order) {
    throw new AppError('Pesanan tidak ditemukan', 404, 'ORDER_NOT_FOUND');
  }

  const allowed = ALLOWED_TRANSITIONS[order.status];
  if (!allowed.includes(input.status)) {
    throw new AppError(
      `Transisi status dari ${order.status} ke ${input.status} tidak diizinkan`,
      400,
      'INVALID_STATUS_TRANSITION'
    );
  }

  if (input.status === 'SHIPPED' && (!input.courierName?.trim() || !input.trackingNumber?.trim())) {
    throw new AppError(
      'Nama kurir dan nomor resi wajib diisi saat status diubah menjadi SHIPPED',
      422,
      'TRACKING_REQUIRED'
    );
  }

  return prisma.$transaction(async (tx) => {
    if (input.status === 'CANCELLED') {
      await restoreOrderStock(
        tx,
        order.items,
        order.orderNumber,
        adminUserId,
        `Pembatalan oleh admin: ${input.cancellationReason || 'Dibatalkan admin'}`
      );
      if (order.payment && order.payment.status === 'PAID') {
        await tx.payment.update({
          where: { id: order.payment.id },
          data: { status: 'REFUNDED' },
        });
      }
    }

    if (input.status === 'PAID' && order.payment && order.payment.status !== 'PAID') {
      await tx.payment.update({
        where: { id: order.payment.id },
        data: { status: 'PAID', paidAt: new Date() },
      });
    }

    return tx.order.update({
      where: { id: order.id },
      data: {
        status: input.status,
        ...(input.courierName ? { courierName: input.courierName.trim() } : {}),
        ...(input.trackingNumber ? { trackingNumber: input.trackingNumber.trim() } : {}),
        ...(input.status === 'CANCELLED'
          ? {
              cancellationReason:
                input.cancellationReason?.trim() || 'Dibatalkan oleh admin',
            }
          : {}),
      },
      include: { items: true, payment: true },
    });
  });
}

// --- Customers ---
export async function listCustomers(search?: string) {
  const where: Prisma.UserWhereInput = { role: 'CUSTOMER' };
  if (search) {
    const term = search.trim();
    where.OR = [
      { name: { contains: term, mode: 'insensitive' } },
      { email: { contains: term, mode: 'insensitive' } },
    ];
  }

  return prisma.user.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      isActive: true,
      createdAt: true,
      _count: { select: { orders: true } },
    },
  });
}

export async function getCustomerDetail(id: string) {
  const customer = await prisma.user.findFirst({
    where: { id, role: 'CUSTOMER' },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      isActive: true,
      createdAt: true,
      addresses: true,
      orders: {
        orderBy: { createdAt: 'desc' },
        include: { payment: { select: { status: true, paymentMethod: true } } },
      },
    },
  });
  if (!customer) {
    throw new AppError('Pelanggan tidak ditemukan', 404, 'CUSTOMER_NOT_FOUND');
  }
  return customer;
}

export async function updateCustomerStatus(id: string, isActive: boolean) {
  const customer = await prisma.user.findFirst({ where: { id, role: 'CUSTOMER' } });
  if (!customer) {
    throw new AppError('Pelanggan tidak ditemukan', 404, 'CUSTOMER_NOT_FOUND');
  }
  return prisma.user.update({
    where: { id },
    data: { isActive },
    select: { id: true, name: true, email: true, isActive: true },
  });
}

// --- Reviews Moderation ---
export async function listAdminReviews(status?: ReviewStatus) {
  return prisma.review.findMany({
    where: status ? { status } : undefined,
    orderBy: { createdAt: 'desc' },
    include: {
      user: { select: { name: true, email: true } },
      product: { select: { name: true, slug: true } },
    },
  });
}

export async function moderateReview(id: string, status: ReviewStatus) {
  return prisma.review.update({
    where: { id },
    data: { status },
  });
}

// --- Reports ---
export async function getSalesReport(startDate?: string, endDate?: string) {
  const dateFilter: Prisma.DateTimeFilter = {};
  if (startDate) dateFilter.gte = new Date(`${startDate}T00:00:00.000Z`);
  if (endDate) dateFilter.lte = new Date(`${endDate}T23:59:59.999Z`);

  const whereOrder: Prisma.OrderWhereInput =
    startDate || endDate ? { createdAt: dateFilter } : {};

  const orders = await prisma.order.findMany({
    where: whereOrder,
    include: { items: true },
    orderBy: { createdAt: 'desc' },
  });

  const validOrders = orders.filter((o) =>
    ['PAID', 'PROCESSING', 'SHIPPED', 'DELIVERED'].includes(o.status)
  );
  const totalRevenue = validOrders.reduce((acc, o) => acc + o.totalAmount, 0);
  const averageOrderValue =
    validOrders.length > 0 ? Math.round(totalRevenue / validOrders.length) : 0;

  const statusBreakdown: Record<string, number> = {};
  for (const o of orders) {
    statusBreakdown[o.status] = (statusBreakdown[o.status] ?? 0) + 1;
  }

  const productPerfMap = new Map<
    string,
    { productId: string; productName: string; unitsSold: number; revenue: number }
  >();

  for (const o of validOrders) {
    for (const item of o.items) {
      const curr = productPerfMap.get(item.productId) ?? {
        productId: item.productId,
        productName: item.productNameSnapshot,
        unitsSold: 0,
        revenue: 0,
      };
      curr.unitsSold += item.quantity;
      curr.revenue += item.lineTotal;
      productPerfMap.set(item.productId, curr);
    }
  }

  const topProducts = Array.from(productPerfMap.values()).sort(
    (a, b) => b.revenue - a.revenue
  );

  return {
    summary: {
      totalOrders: orders.length,
      paidOrdersCount: validOrders.length,
      totalRevenue,
      averageOrderValue,
    },
    statusBreakdown,
    topProducts,
    orders: orders.map((o) => ({
      orderNumber: o.orderNumber,
      createdAt: o.createdAt,
      recipient: o.shippingRecipient,
      status: o.status,
      subtotal: o.subtotal,
      shippingCost: o.shippingCost,
      totalAmount: o.totalAmount,
    })),
  };
}
