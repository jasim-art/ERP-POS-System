import { Router } from 'express';
import { z } from 'zod';
import {
  listOrders,
  getOrder,
  createOrder,
  updateOrderStatus,
  downloadOrderInvoice,
} from '../controllers/orderController.js';
import { authRequired, roleRequired } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = Router();

const createOrderSchema = z.object({
  customerId: z.string().nullable().optional(),
  items: z.array(
    z.object({
      productId: z.string().min(1),
      size: z.string().min(1),
      color: z.string().min(1),
      qty: z.number().int().positive(),
      price: z.number().nonnegative().optional(),
    })
  ).min(1),
  discount: z.number().nonnegative().optional().default(0),
  paymentMethod: z.enum(['cash', 'card', 'transfer']).default('cash'),
  notes: z.string().optional().default(''),
});

const statusSchema = z.object({
  status: z.enum(['completed', 'pending', 'cancelled', 'refunded']),
});

router.use(authRequired);
router.get('/', listOrders);
router.get('/:id', getOrder);
router.get('/:id/invoice', downloadOrderInvoice);
router.post('/', validate(createOrderSchema), createOrder);
router.patch('/:id/status', roleRequired('admin', 'manager'), validate(statusSchema), updateOrderStatus);

export default router;
