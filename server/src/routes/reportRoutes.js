import { Router } from 'express';
import {
  getSalesReport,
  getTopProducts,
  getLowStockReport,
} from '../controllers/reportController.js';
import { authRequired } from '../middleware/auth.js';

const router = Router();

router.use(authRequired);
router.get('/sales', getSalesReport);
router.get('/top-products', getTopProducts);
router.get('/low-stock', getLowStockReport);

export default router;
