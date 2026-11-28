import { Router } from 'express';
import { getSettings, updateSettings } from '../controllers/settingsController.js';
import { authRequired, roleRequired } from '../middleware/auth.js';
import { uploadImage } from '../config/multer.js';

const router = Router();

router.get('/', getSettings);
router.put('/', authRequired, roleRequired('admin'), uploadImage.single('logo'), updateSettings);

export default router;
