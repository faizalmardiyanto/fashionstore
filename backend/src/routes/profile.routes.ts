import { Router } from 'express';
import * as profileController from '../controllers/profile.controller';
import { authenticate, requireRole } from '../middlewares/auth';
import { validateBody } from '../middlewares/validate';

const router = Router();

router.use(authenticate);

router.get('/', profileController.getProfile);
router.patch('/', validateBody(profileController.updateProfileSchema), profileController.updateProfile);
router.patch('/password', validateBody(profileController.changePasswordSchema), profileController.changePassword);

router.get('/addresses', requireRole('CUSTOMER'), profileController.listAddresses);
router.post('/addresses', requireRole('CUSTOMER'), validateBody(profileController.addressSchema), profileController.createAddress);
router.patch('/addresses/:id', requireRole('CUSTOMER'), validateBody(profileController.updateAddressSchema), profileController.updateAddress);
router.delete('/addresses/:id', requireRole('CUSTOMER'), profileController.deleteAddress);

export default router;
