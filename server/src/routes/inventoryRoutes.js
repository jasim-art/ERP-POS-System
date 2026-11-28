import { Router } from 'express';
import { z } from 'zod';
import {
  listInventory,
  adjustInventory,
  listStockMovements,
} from '../controllers/inventoryController.js';
import { authRequired, roleRequired } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = Router();

const adjustSchema = z.object({
  productId: z.string().min(1),
  size: z.string().min(1),
  color: z.string().min(1),
  type: z.enum(['in', 'out', 'adjust']),
  qty: z.number().int().nonnegative(),
  reason: z.string().optional().default(''),
});

router.use(authRequired);
router.get('/', listInventory);
router.get('/movements', listStockMovements);
router.post('/adjust', roleRequired('admin', 'manager'), validate(adjustSchema), adjustInventory);

export default router;
