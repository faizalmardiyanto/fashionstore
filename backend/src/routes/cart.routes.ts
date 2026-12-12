import { Router } from 'express';
import * as cartController from '../controllers/cart.controller';
import { authenticate, requireRole } from '../middlewares/auth';
import { validateBody } from '../middlewares/validate';

const router = Router();

router.use(authenticate, requireRole('CUSTOMER'));

router.get('/', cartController.getCart);
router.post('/items', validateBody(cartController.addCartItemSchema), cartController.addCartItem);
router.patch('/items/:itemId', validateBody(cartController.updateCartItemSchema), cartController.updateCartItem);
router.delete('/items/:itemId', cartController.removeCartItem);

export default router;
