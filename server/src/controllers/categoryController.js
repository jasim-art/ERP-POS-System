import { Category } from '../models/Category.js';
import { tServer } from '../utils/i18nMessages.js';

export async function listCategories(_req, res, next) {
  try {
    const categories = await Category.find().sort({ 'name.en': 1 });
    res.json({ data: categories });
  } catch (err) {
    next(err);
  }
}

export async function createCategory(req, res, next) {
  try {
    const { name, slug } = req.validatedBody;
    const normalizedSlug = (slug || name.en)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

    const existing = await Category.findOne({ slug: normalizedSlug });
    if (existing) {
      return res.status(409).json({ message: tServer(req.lang, 'CATEGORY_EXISTS') });
    }

    const category = await Category.create({ name, slug: normalizedSlug });
    res.status(201).json({ data: category });
  } catch (err) {
    next(err);
  }
}

export async function updateCategory(req, res, next) {
  try {
    const category = await Category.findByIdAndUpdate(
      req.params.id,
      req.validatedBody,
      { new: true, runValidators: true }
    );
    if (!category) {
      return res.status(404).json({ message: tServer(req.lang, 'CATEGORY_NOT_FOUND') });
    }
    res.json({ data: category });
  } catch (err) {
    next(err);
  }
}

export async function deleteCategory(req, res, next) {
  try {
    const deleted = await Category.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: tServer(req.lang, 'CATEGORY_NOT_FOUND') });
    }
    res.json({ message: tServer(req.lang, 'DELETED_SUCCESS') });
  } catch (err) {
    next(err);
  }
}
