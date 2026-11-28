import { Router } from 'express';
import {
  listProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  exportProductsCsv,
  importProductsCsv,
} from '../controllers/productController.js';
import { authRequired, roleRequired } from '../middleware/auth.js';
import { uploadImage, uploadCsv } from '../config/multer.js';

const router = Router();

router.use(authRequired);
router.get('/', listProducts);
router.get('/export', exportProductsCsv);
router.post('/import', roleRequired('admin', 'manager'), uploadCsv.single('file'), importProductsCsv);
router.get('/:id', getProduct);
router.post('/', roleRequired('admin', 'manager'), uploadImage.array('images', 5), createProduct);
router.put('/:id', roleRequired('admin', 'manager'), uploadImage.array('images', 5), updateProduct);
router.delete('/:id', roleRequired('admin', 'manager'), deleteProduct);

export default router;
