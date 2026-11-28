import { Router } from 'express';
import { z } from 'zod';
import {
  listCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from '../controllers/categoryController.js';
import { authRequired, roleRequired } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = Router();

const categorySchema = z.object({
  name: z.object({
    en: z.string().min(1),
    ar: z.string().min(1),
  }),
  slug: z.string().optional(),
});

router.use(authRequired);
router.get('/', listCategories);
router.post('/', roleRequired('admin', 'manager'), validate(categorySchema), createCategory);
router.put('/:id', roleRequired('admin', 'manager'), validate(categorySchema.partial()), updateCategory);
router.delete('/:id', roleRequired('admin', 'manager'), deleteCategory);

export default router;
