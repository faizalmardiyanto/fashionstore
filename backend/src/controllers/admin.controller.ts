import { NextFunction, Request, Response } from 'express';
import { OrderStatus, ReviewStatus } from '@prisma/client';
import { z } from 'zod';
import * as adminService from '../services/admin.service';
import { sendSuccess } from '../utils/response';
import { AppError } from '../utils/AppError';

export const categorySchema = z.object({
  name: z.string().min(2).max(100),
  description: z.string().max(500).optional(),
  isActive: z.boolean().optional(),
});

export const sizeSchema = z.object({
  name: z.string().min(1).max(30),
  sortOrder: z.number().int().optional(),
});

export const colorSchema = z.object({
  name: z.string().min(2).max(50),
  hexCode: z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Format warna harus hex #RRGGBB'),
});

export const productSchema = z.object({
  categoryId: z.string().uuid(),
  name: z.string().min(2).max(160),
  description: z.string().min(10).max(3000),
  basePrice: z.number().int().min(1000),
  isFeatured: z.boolean().optional(),
  isActive: z.boolean().optional(),
  imageUrls: z.array(z.string()).optional(),
  variants: z
    .array(
      z.object({
        sizeId: z.string().uuid(),
        colorId: z.string().uuid(),
        sku: z.string().min(3).max(64),
        stock: z.number().int().min(0),
        priceOverride: z.number().int().min(1000).nullable().optional(),
        lowStockThreshold: z.number().int().min(0).optional(),
      })
    )
    .optional(),
});

export const updateProductSchema = z.object({
  categoryId: z.string().uuid().optional(),
  name: z.string().min(2).max(160).optional(),
  description: z.string().min(10).max(3000).optional(),
  basePrice: z.number().int().min(1000).optional(),
  isFeatured: z.boolean().optional(),
  isActive: z.boolean().optional(),
});

export const variantSchema = z.object({
  sizeId: z.string().uuid(),
  colorId: z.string().uuid(),
  sku: z.string().min(3).max(64),
  stock: z.number().int().min(0),
  priceOverride: z.number().int().min(1000).nullable().optional(),
  lowStockThreshold: z.number().int().min(0).optional(),
});

export const updateVariantSchema = z.object({
  sku: z.string().min(3).max(64).optional(),
  priceOverride: z.number().int().min(1000).nullable().optional(),
  lowStockThreshold: z.number().int().min(0).optional(),
  isActive: z.boolean().optional(),
});

export const stockAdjustSchema = z.object({
  quantityChange: z.number().int().refine((n) => n !== 0, 'Tidak boleh 0'),
  reason: z.string().min(3).max(255),
  mutationType: z.enum(['RESTOCK', 'ADJUSTMENT']).optional(),
});

export const updateOrderStatusSchema = z.object({
  status: z.enum(['PAID', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED']),
  courierName: z.string().max(100).optional(),
  trackingNumber: z.string().max(100).optional(),
  cancellationReason: z.string().max(255).optional(),
});

export const customerStatusSchema = z.object({
  isActive: z.boolean(),
});

export const moderateReviewSchema = z.object({
  status: z.enum(['PUBLISHED', 'HIDDEN']),
});

export async function getDashboard(_req: Request, res: Response, next: NextFunction) {
  try {
    const stats = await adminService.getDashboardStats();
    return sendSuccess(res, stats);
  } catch (err) {
    next(err);
  }
}

export async function listCategories(_req: Request, res: Response, next: NextFunction) {
  try {
    return sendSuccess(res, await adminService.listCategories());
  } catch (err) {
    next(err);
  }
}

export async function createCategory(req: Request, res: Response, next: NextFunction) {
  try {
    return sendSuccess(res, await adminService.createCategory(req.body), 'Kategori dibuat', 201);
  } catch (err) {
    next(err);
  }
}

export async function updateCategory(req: Request, res: Response, next: NextFunction) {
  try {
    return sendSuccess(
      res,
      await adminService.updateCategory(String(req.params.id), req.body),
      'Kategori diperbarui'
    );
  } catch (err) {
    next(err);
  }
}

export async function deleteCategory(req: Request, res: Response, next: NextFunction) {
  try {
    await adminService.deleteCategory(String(req.params.id));
    return sendSuccess(res, null, 'Kategori dihapus');
  } catch (err) {
    next(err);
  }
}

export async function listSizes(_req: Request, res: Response, next: NextFunction) {
  try {
    return sendSuccess(res, await adminService.listSizes());
  } catch (err) {
    next(err);
  }
}

export async function createSize(req: Request, res: Response, next: NextFunction) {
  try {
    return sendSuccess(res, await adminService.createSize(req.body), 'Ukuran ditambahkan', 201);
  } catch (err) {
    next(err);
  }
}

export async function deleteSize(req: Request, res: Response, next: NextFunction) {
  try {
    await adminService.deleteSize(String(req.params.id));
    return sendSuccess(res, null, 'Ukuran dihapus');
  } catch (err) {
    next(err);
  }
}

export async function listColors(_req: Request, res: Response, next: NextFunction) {
  try {
    return sendSuccess(res, await adminService.listColors());
  } catch (err) {
    next(err);
  }
}

export async function createColor(req: Request, res: Response, next: NextFunction) {
  try {
    return sendSuccess(res, await adminService.createColor(req.body), 'Warna ditambahkan', 201);
  } catch (err) {
    next(err);
  }
}

export async function deleteColor(req: Request, res: Response, next: NextFunction) {
  try {
    await adminService.deleteColor(String(req.params.id));
    return sendSuccess(res, null, 'Warna dihapus');
  } catch (err) {
    next(err);
  }
}

export async function listProducts(_req: Request, res: Response, next: NextFunction) {
  try {
    return sendSuccess(res, await adminService.listAdminProducts());
  } catch (err) {
    next(err);
  }
}

export async function createProduct(req: Request, res: Response, next: NextFunction) {
  try {
    const product = await adminService.createProduct(req.user!.userId, req.body);
    return sendSuccess(res, product, 'Produk berhasil dibuat', 201);
  } catch (err) {
    next(err);
  }
}

export async function updateProduct(req: Request, res: Response, next: NextFunction) {
  try {
    const product = await adminService.updateProduct(String(req.params.id), req.body);
    return sendSuccess(res, product, 'Produk diperbarui');
  } catch (err) {
    next(err);
  }
}

export async function deleteProduct(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await adminService.deleteProduct(String(req.params.id));
    return sendSuccess(
      res,
      result,
      result ? 'Produk dinonaktifkan karena memiliki riwayat pesanan' : 'Produk dihapus'
    );
  } catch (err) {
    next(err);
  }
}

export async function uploadImage(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.file) {
      throw new AppError('File gambar wajib diunggah', 400, 'FILE_REQUIRED');
    }
    const imageUrl = `/uploads/products/${req.file.filename}`;
    const isPrimary = req.body?.isPrimary === 'true' || req.body?.isPrimary === true;
    const img = await adminService.addProductImage(
      String(req.params.id),
      imageUrl,
      isPrimary
    );
    return sendSuccess(res, img, 'Gambar berhasil diunggah', 201);
  } catch (err) {
    next(err);
  }
}

export async function createVariant(req: Request, res: Response, next: NextFunction) {
  try {
    const variant = await adminService.createVariant(
      req.user!.userId,
      String(req.params.id),
      req.body
    );
    return sendSuccess(res, variant, 'Varian ditambahkan', 201);
  } catch (err) {
    next(err);
  }
}

export async function updateVariant(req: Request, res: Response, next: NextFunction) {
  try {
    const variant = await adminService.updateVariant(String(req.params.variantId), req.body);
    return sendSuccess(res, variant, 'Varian diperbarui');
  } catch (err) {
    next(err);
  }
}

export async function deleteVariant(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await adminService.deleteVariant(String(req.params.variantId));
    return sendSuccess(
      res,
      result,
      result ? 'Varian dinonaktifkan' : 'Varian dihapus'
    );
  } catch (err) {
    next(err);
  }
}

export async function listInventory(req: Request, res: Response, next: NextFunction) {
  try {
    const lowStockOnly = req.query.lowStockOnly === 'true';
    return sendSuccess(res, await adminService.listInventory(lowStockOnly));
  } catch (err) {
    next(err);
  }
}

export async function adjustStock(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await adminService.adjustStock(
      String(req.params.variantId),
      req.user!.userId,
      req.body
    );
    return sendSuccess(res, result, 'Stok berhasil disesuaikan');
  } catch (err) {
    next(err);
  }
}

export async function listStockHistory(req: Request, res: Response, next: NextFunction) {
  try {
    const variantId =
      typeof req.query.variantId === 'string' ? req.query.variantId : undefined;
    return sendSuccess(res, await adminService.listStockHistory(variantId));
  } catch (err) {
    next(err);
  }
}

export async function listOrders(req: Request, res: Response, next: NextFunction) {
  try {
    const status =
      typeof req.query.status === 'string' && req.query.status
        ? (req.query.status as OrderStatus)
        : undefined;
    const search =
      typeof req.query.search === 'string' ? req.query.search : undefined;
    return sendSuccess(res, await adminService.listAdminOrders({ status, search }));
  } catch (err) {
    next(err);
  }
}

export async function getOrderDetail(req: Request, res: Response, next: NextFunction) {
  try {
    return sendSuccess(res, await adminService.getAdminOrderDetail(String(req.params.id)));
  } catch (err) {
    next(err);
  }
}

export async function verifyPayment(req: Request, res: Response, next: NextFunction) {
  try {
    const order = await adminService.verifyAdminPayment(String(req.params.id));
    return sendSuccess(res, order, 'Pembayaran berhasil diverifikasi');
  } catch (err) {
    next(err);
  }
}

export async function updateOrderStatus(req: Request, res: Response, next: NextFunction) {
  try {
    const order = await adminService.updateAdminOrderStatus(
      String(req.params.id),
      req.user!.userId,
      req.body
    );
    return sendSuccess(res, order, 'Status pesanan diperbarui');
  } catch (err) {
    next(err);
  }
}

export async function listCustomers(req: Request, res: Response, next: NextFunction) {
  try {
    const search = typeof req.query.search === 'string' ? req.query.search : undefined;
    return sendSuccess(res, await adminService.listCustomers(search));
  } catch (err) {
    next(err);
  }
}

export async function getCustomerDetail(req: Request, res: Response, next: NextFunction) {
  try {
    return sendSuccess(res, await adminService.getCustomerDetail(String(req.params.id)));
  } catch (err) {
    next(err);
  }
}

export async function updateCustomerStatus(req: Request, res: Response, next: NextFunction) {
  try {
    const updated = await adminService.updateCustomerStatus(
      String(req.params.id),
      req.body.isActive
    );
    return sendSuccess(res, updated, 'Status akun pelanggan diperbarui');
  } catch (err) {
    next(err);
  }
}

export async function listReviews(req: Request, res: Response, next: NextFunction) {
  try {
    const status =
      typeof req.query.status === 'string' && req.query.status
        ? (req.query.status as ReviewStatus)
        : undefined;
    return sendSuccess(res, await adminService.listAdminReviews(status));
  } catch (err) {
    next(err);
  }
}

export async function moderateReview(req: Request, res: Response, next: NextFunction) {
  try {
    const updated = await adminService.moderateReview(
      String(req.params.id),
      req.body.status
    );
    return sendSuccess(res, updated, 'Status ulasan diperbarui');
  } catch (err) {
    next(err);
  }
}

export async function getSalesReport(req: Request, res: Response, next: NextFunction) {
  try {
    const startDate =
      typeof req.query.startDate === 'string' ? req.query.startDate : undefined;
    const endDate =
      typeof req.query.endDate === 'string' ? req.query.endDate : undefined;
    return sendSuccess(res, await adminService.getSalesReport(startDate, endDate));
  } catch (err) {
    next(err);
  }
}

export async function exportSalesReport(req: Request, res: Response, next: NextFunction) {
  try {
    const startDate =
      typeof req.query.startDate === 'string' ? req.query.startDate : undefined;
    const endDate =
      typeof req.query.endDate === 'string' ? req.query.endDate : undefined;
    const report = await adminService.getSalesReport(startDate, endDate);

    const header = 'Order Number,Tanggal,Penerima,Status,Subtotal (IDR),Ongkos Kirim (IDR),Total (IDR)\n';
    const rows = report.orders
      .map(
        (o) =>
          `"${o.orderNumber}","${o.createdAt.toISOString()}","${o.recipient.replace(/"/g, '""')}","${o.status}",${o.subtotal},${o.shippingCost},${o.totalAmount}`
      )
      .join('\n');

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader(
      'Content-Disposition',
      'attachment; filename="fashionstore-sales-report.csv"'
    );
    return res.status(200).send(`\uFEFF${header}${rows}`);
  } catch (err) {
    next(err);
  }
}
