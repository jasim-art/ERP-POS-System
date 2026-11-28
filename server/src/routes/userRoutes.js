import { Router } from 'express';
import { z } from 'zod';
import {
  listUsers,
  createUser,
  updateUser,
  deleteUser,
} from '../controllers/userController.js';
import { authRequired, roleRequired } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = Router();

const createUserSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
  role: z.enum(['admin', 'manager', 'cashier']).default('cashier'),
  preferredLanguage: z.enum(['en', 'ar']).default('en'),
  isActive: z.boolean().optional().default(true),
});

const updateUserSchema = z.object({
  name: z.string().min(2).optional(),
  email: z.string().email().optional(),
  password: z.string().min(6).optional(),
  role: z.enum(['admin', 'manager', 'cashier']).optional(),
  preferredLanguage: z.enum(['en', 'ar']).optional(),
  isActive: z.boolean().optional(),
});

router.use(authRequired, roleRequired('admin'));
router.get('/', listUsers);
router.post('/', validate(createUserSchema), createUser);
router.put('/:id', validate(updateUserSchema), updateUser);
router.delete('/:id', deleteUser);

export default router;
