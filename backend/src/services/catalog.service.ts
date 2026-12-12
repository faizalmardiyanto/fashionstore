import { Prisma } from '@prisma/client';
import { prisma } from '../db/prisma';
import { AppError } from '../utils/AppError';

interface ProductSummaryRow {
  id: string;
  name: string;
  slug: string;
  description: string;
  basePrice: number;
  isFeatured: boolean;
  createdAt: Date;
  category: { id: string; name: string; slug: string };
  primaryImage: string | null;
  images: Array<{ id: string; imageUrl: string; isPrimary: boolean }>;
  totalStock: number;
  averageRating: number;
  reviewCount: number;
  soldCount: number;
}

async function enrichProducts(
  products: Array<{
    id: string;
    name: string;
    slug: string;
    description: string;
    basePrice: number;
    isFeatured: boolean;
    createdAt: Date;
    category: { id: string; name: string; slug: string };
    images: Array<{ id: string; imageUrl: string; isPrimary: boolean; sortOrder: number }>;
    variants: Array<{ stock: number; isActive: boolean }>;
  }>
): Promise<ProductSummaryRow[]> {
  if (products.length === 0) return [];
  const productIds = products.map((p) => p.id);

  const [reviewStats, soldStats] = await Promise.all([
    prisma.review.groupBy({
      by: ['productId'],
      where: { productId: { in: productIds }, status: 'PUBLISHED' },
      _avg: { rating: true },
      _count: { id: true },
    }),
    prisma.orderItem.groupBy({
      by: ['productId'],
      where: {
        productId: { in: productIds },
        order: { status: { not: 'CANCELLED' } },
      },
      _sum: { quantity: true },
    }),
  ]);

  const reviewMap = new Map(
    reviewStats.map((r) => [
      r.productId,
      {
        avg: Number((r._avg.rating ?? 0).toFixed(1)),
        count: r._count.id,
      },
    ])
  );
  const soldMap = new Map(
    soldStats.map((s) => [s.productId, s._sum.quantity ?? 0])
  );

  return products.map((p) => {
    const sortedImgs = [...p.images].sort((a, b) => a.sortOrder - b.sortOrder);
    const primary = sortedImgs.find((i) => i.isPrimary) ?? sortedImgs[0];
    const totalStock = p.variants
      .filter((v) => v.isActive)
      .reduce((acc, v) => acc + v.stock, 0);
    const rev = reviewMap.get(p.id);
    return {
      id: p.id,
      name: p.name,
      slug: p.slug,
      description: p.description,
      basePrice: p.basePrice,
      isFeatured: p.isFeatured,
      createdAt: p.createdAt,
      category: p.category,
      primaryImage: primary?.imageUrl ?? null,
      images: sortedImgs.map((i) => ({
        id: i.id,
        imageUrl: i.imageUrl,
        isPrimary: i.isPrimary,
      })),
      totalStock,
      averageRating: rev?.avg ?? 0,
      reviewCount: rev?.count ?? 0,
      soldCount: soldMap.get(p.id) ?? 0,
    };
  });
}

const baseProductInclude = {
  category: { select: { id: true, name: true, slug: true } },
  images: { orderBy: { sortOrder: 'asc' as const } },
  variants: {
    where: { isActive: true },
    select: { stock: true, isActive: true },
  },
};

export async function getHomepageData() {
  const [banners, categories, featuredRaw, newArrivalsRaw, allActiveRaw] =
    await Promise.all([
      prisma.promotionalBanner.findMany({
        where: { isActive: true },
        orderBy: { sortOrder: 'asc' },
      }),
      prisma.category.findMany({
        where: { isActive: true },
        orderBy: { name: 'asc' },
        include: {
          _count: { select: { products: { where: { isActive: true } } } },
        },
      }),
      prisma.product.findMany({
        where: { isActive: true, isFeatured: true },
        take: 4,
        orderBy: { createdAt: 'desc' },
        include: baseProductInclude,
      }),
      prisma.product.findMany({
        where: { isActive: true },
        take: 4,
        orderBy: { createdAt: 'desc' },
        include: baseProductInclude,
      }),
      prisma.product.findMany({
        where: { isActive: true },
        include: baseProductInclude,
      }),
    ]);

  const [featuredProducts, newArrivals, allEnriched] = await Promise.all([
    enrichProducts(featuredRaw),
    enrichProducts(newArrivalsRaw),
    enrichProducts(allActiveRaw),
  ]);

  const bestSellers = [...allEnriched]
    .sort((a, b) => b.soldCount - a.soldCount || b.averageRating - a.averageRating)
    .slice(0, 4);

  return {
    banners,
    categories: categories.map((c) => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
      description: c.description,
      productCount: c._count.products,
    })),
    featuredProducts,
    newArrivals,
    bestSellers,
  };
}

export async function listCategories() {
  return prisma.category.findMany({
    where: { isActive: true },
    orderBy: { name: 'asc' },
  });
}

export async function getFilterOptions() {
  const [sizes, colors, categories, priceAgg] = await Promise.all([
    prisma.size.findMany({ orderBy: { sortOrder: 'asc' } }),
    prisma.color.findMany({ orderBy: { name: 'asc' } }),
    prisma.category.findMany({ where: { isActive: true }, orderBy: { name: 'asc' } }),
    prisma.product.aggregate({
      where: { isActive: true },
      _min: { basePrice: true },
      _max: { basePrice: true },
    }),
  ]);

  return {
    sizes,
    colors,
    categories,
    priceRange: {
      min: priceAgg._min.basePrice ?? 0,
      max: priceAgg._max.basePrice ?? 1000000,
    },
  };
}

export interface ProductFilterQuery {
  search?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  sizeId?: string;
  colorId?: string;
  sort?: 'newest' | 'price_asc' | 'price_desc' | 'rating_desc' | 'best_selling';
  page: number;
  limit: number;
}

export async function listProducts(query: ProductFilterQuery) {
  const where: Prisma.ProductWhereInput = {
    isActive: true,
  };

  if (query.search) {
    const term = query.search.trim();
    where.OR = [
      { name: { contains: term, mode: 'insensitive' } },
      { description: { contains: term, mode: 'insensitive' } },
    ];
  }

  if (query.category) {
    where.category = {
      OR: [{ slug: query.category }, { id: query.category }],
    };
  }

  if (query.minPrice !== undefined || query.maxPrice !== undefined) {
    where.basePrice = {};
    if (query.minPrice !== undefined) where.basePrice.gte = query.minPrice;
    if (query.maxPrice !== undefined) where.basePrice.lte = query.maxPrice;
  }

  if (query.sizeId || query.colorId) {
    where.variants = {
      some: {
        isActive: true,
        ...(query.sizeId ? { sizeId: query.sizeId } : {}),
        ...(query.colorId ? { colorId: query.colorId } : {}),
      },
    };
  }

  const rawProducts = await prisma.product.findMany({
    where,
    include: baseProductInclude,
  });

  let enriched = await enrichProducts(rawProducts);

  switch (query.sort) {
    case 'price_asc':
      enriched.sort((a, b) => a.basePrice - b.basePrice);
      break;
    case 'price_desc':
      enriched.sort((a, b) => b.basePrice - a.basePrice);
      break;
    case 'rating_desc':
      enriched.sort((a, b) => b.averageRating - a.averageRating || b.reviewCount - a.reviewCount);
      break;
    case 'best_selling':
      enriched.sort((a, b) => b.soldCount - a.soldCount || b.averageRating - a.averageRating);
      break;
    case 'newest':
    default:
      enriched.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
      break;
  }

  const total = enriched.length;
  const totalPages = Math.max(1, Math.ceil(total / query.limit));
  const start = (query.page - 1) * query.limit;
  const items = enriched.slice(start, start + query.limit);

  return {
    items,
    meta: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages,
    },
  };
}

export async function getProductBySlug(slug: string) {
  const product = await prisma.product.findFirst({
    where: { slug, isActive: true },
    include: {
      category: { select: { id: true, name: true, slug: true } },
      images: { orderBy: { sortOrder: 'asc' } },
      variants: {
        where: { isActive: true },
        include: {
          size: true,
          color: true,
        },
        orderBy: [{ size: { sortOrder: 'asc' } }, { color: { name: 'asc' } }],
      },
      reviews: {
        where: { status: 'PUBLISHED' },
        orderBy: { createdAt: 'desc' },
        include: {
          user: { select: { id: true, name: true } },
        },
      },
    },
  });

  if (!product) {
    throw new AppError('Produk tidak ditemukan', 404, 'PRODUCT_NOT_FOUND');
  }

  const relatedRaw = await prisma.product.findMany({
    where: {
      isActive: true,
      categoryId: product.categoryId,
      id: { not: product.id },
    },
    take: 4,
    orderBy: { createdAt: 'desc' },
    include: baseProductInclude,
  });

  const relatedProducts = await enrichProducts(relatedRaw);

  const reviewCount = product.reviews.length;
  const averageRating =
    reviewCount > 0
      ? Number(
          (
            product.reviews.reduce((sum, r) => sum + r.rating, 0) / reviewCount
          ).toFixed(1)
        )
      : 0;

  return {
    id: product.id,
    name: product.name,
    slug: product.slug,
    description: product.description,
    basePrice: product.basePrice,
    isFeatured: product.isFeatured,
    category: product.category,
    images: product.images,
    variants: product.variants.map((v) => ({
      id: v.id,
      sku: v.sku,
      size: v.size,
      color: v.color,
      stock: v.stock,
      effectivePrice: v.priceOverride ?? product.basePrice,
    })),
    averageRating,
    reviewCount,
    reviews: product.reviews.map((r) => ({
      id: r.id,
      rating: r.rating,
      comment: r.comment,
      createdAt: r.createdAt,
      customerName: r.user.name,
    })),
    relatedProducts,
  };
}
