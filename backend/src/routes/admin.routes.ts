import { Router } from 'express';
import * as adminController from '../controllers/admin.controller';
import { authenticate, requireRole } from '../middlewares/auth';
import { validateBody } from '../middlewares/validate';
import { uploadProductImage } from '../middlewares/upload';

const router = Router();

router.use(authenticate, requireRole('ADMIN'));

router.get('/dashboard', adminController.getDashboard);

router.get('/categories', adminController.listCategories);
router.post('/categories', validateBody(adminController.categorySchema), adminController.createCategory);
router.patch('/categories/:id', validateBody(adminController.categorySchema.partial()), adminController.updateCategory);
router.delete('/categories/:id', adminController.deleteCategory);

router.get('/sizes', adminController.listSizes);
router.post('/sizes', validateBody(adminController.sizeSchema), adminController.createSize);
router.delete('/sizes/:id', adminController.deleteSize);

router.get('/colors', adminController.listColors);
router.post('/colors', validateBody(adminController.colorSchema), adminController.createColor);
router.delete('/colors/:id', adminController.deleteColor);

router.get('/products', adminController.listProducts);
router.post('/products', validateBody(adminController.productSchema), adminController.createProduct);
router.patch('/products/:id', validateBody(adminController.updateProductSchema), adminController.updateProduct);
router.delete('/products/:id', adminController.deleteProduct);
router.post('/products/:id/images', uploadProductImage.single('image'), adminController.uploadImage);
router.post('/products/:id/variants', validateBody(adminController.variantSchema), adminController.createVariant);

router.patch('/variants/:variantId', validateBody(adminController.updateVariantSchema), adminController.updateVariant);
router.delete('/variants/:variantId', adminController.deleteVariant);

router.get('/inventory', adminController.listInventory);
router.post('/inventory/:variantId/adjust', validateBody(adminController.stockAdjustSchema), adminController.adjustStock);
router.get('/inventory/history', adminController.listStockHistory);

router.get('/orders', adminController.listOrders);
router.get('/orders/:id', adminController.getOrderDetail);
router.post('/orders/:id/verify-payment', adminController.verifyPayment);
router.patch('/orders/:id/status', validateBody(adminController.updateOrderStatusSchema), adminController.updateOrderStatus);

router.get('/customers', adminController.listCustomers);
router.get('/customers/:id', adminController.getCustomerDetail);
router.patch('/customers/:id/status', validateBody(adminController.customerStatusSchema), adminController.updateCustomerStatus);

router.get('/reviews', adminController.listReviews);
router.patch('/reviews/:id/moderate', validateBody(adminController.moderateReviewSchema), adminController.moderateReview);

router.get('/reports/sales', adminController.getSalesReport);
router.get('/reports/export', adminController.exportSalesReport);

export default router;
