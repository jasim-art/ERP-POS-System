import { Router } from 'express';
import { z } from 'zod';
import {
  listCustomers,
  getCustomer,
  createCustomer,
  updateCustomer,
  deleteCustomer,
} from '../controllers/customerController.js';
import { authRequired, roleRequired } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = Router();

const customerSchema = z.object({
  name: z.string().min(1),
  phone: z.string().min(3),
  email: z.string().email().optional().or(z.literal('')),
  address: z.string().optional().default(''),
});

router.use(authRequired);
router.get('/', listCustomers);
router.get('/:id', getCustomer);
router.post('/', validate(customerSchema), createCustomer);
router.put('/:id', validate(customerSchema.partial()), updateCustomer);
router.delete('/:id', roleRequired('admin', 'manager'), deleteCustomer);

export default router;
