import { Router } from 'express';
import * as orderController from '../controllers/order.controller';
import { authenticate, requireRole } from '../middlewares/auth';
import { validateBody } from '../middlewares/validate';

const router = Router();

router.get('/shipping-methods', authenticate, orderController.getShippingMethods);
router.post('/checkout', authenticate, requireRole('CUSTOMER'), validateBody(orderController.checkoutSchema), orderController.checkout);
router.post('/payments/sandbox/callback', authenticate, validateBody(orderController.sandboxCallbackSchema), orderController.sandboxCallback);

router.get('/orders', authenticate, requireRole('CUSTOMER'), orderController.listOrders);
router.get('/orders/:orderNumber', authenticate, requireRole('CUSTOMER'), orderController.getOrderDetail);
router.post('/orders/:orderNumber/cancel', authenticate, requireRole('CUSTOMER'), validateBody(orderController.cancelOrderSchema), orderController.cancelOrder);

export default router;
