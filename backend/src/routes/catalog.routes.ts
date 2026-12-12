import { Router } from 'express';
import * as catalogController from '../controllers/catalog.controller';

const router = Router();

router.get('/homepage', catalogController.getHomepage);
router.get('/categories', catalogController.getCategories);
router.get('/filters/options', catalogController.getFilterOptions);
router.get('/products', catalogController.listProducts);
router.get('/products/:slug', catalogController.getProductBySlug);

export default router;
