import { Product } from '../models/Product.js';
import { Category } from '../models/Category.js';
import { tServer } from '../utils/i18nMessages.js';
import { parseProductsCsv, productsToCsv } from '../utils/csvHelper.js';

function parseProductPayload(body, files) {
  const payload = { ...body };
  if (typeof payload.name === 'string') payload.name = JSON.parse(payload.name);
  if (typeof payload.description === 'string') payload.description = JSON.parse(payload.description);
  if (typeof payload.variants === 'string') payload.variants = JSON.parse(payload.variants);
  if (typeof payload.existingImages === 'string') {
    payload.existingImages = JSON.parse(payload.existingImages);
  }
  if (payload.price !== undefined) payload.price = Number(payload.price);
  if (payload.cost !== undefined) payload.cost = Number(payload.cost);
  if (payload.isActive !== undefined && typeof payload.isActive === 'string') {
    payload.isActive = payload.isActive === 'true';
  }

  const uploadedUrls = (files || []).map((f) => `/uploads/${f.filename}`);
  if (Array.isArray(payload.existingImages) || uploadedUrls.length > 0) {
    payload.images = [...(payload.existingImages || []), ...uploadedUrls];
  }
  delete payload.existingImages;
  return payload;
}

export async function listProducts(req, res, next) {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 12));
    const search = String(req.query.search || '').trim();
    const category = req.query.category;
    const activeOnly = req.query.activeOnly === 'true';

    const filter = {};
    if (category) filter.category = category;
    if (activeOnly) filter.isActive = true;
    if (search) {
      const regex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [
        { 'name.en': regex },
        { 'name.ar': regex },
        { brand: regex },
        { sku: regex },
        { barcode: regex },
      ];
    }

    const [items, total] = await Promise.all([
      Product.find(filter)
        .populate('category')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      Product.countDocuments(filter),
    ]);

    res.json({
      data: items,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function getProduct(req, res, next) {
  try {
    const product = await Product.findById(req.params.id).populate('category');
    if (!product) {
      return res.status(404).json({ message: tServer(req.lang, 'PRODUCT_NOT_FOUND') });
    }
    res.json({ data: product });
  } catch (err) {
    next(err);
  }
}

export async function createProduct(req, res, next) {
  try {
    const payload = parseProductPayload(req.body, req.files);
    const skuUpper = String(payload.sku || '').toUpperCase().trim();
    const existing = await Product.findOne({ sku: skuUpper });
    if (existing) {
      return res.status(409).json({ message: tServer(req.lang, 'SKU_EXISTS') });
    }

    const product = await Product.create({ ...payload, sku: skuUpper });
    const populated = await product.populate('category');
    res.status(201).json({ data: populated });
  } catch (err) {
    next(err);
  }
}

export async function updateProduct(req, res, next) {
  try {
    const payload = parseProductPayload(req.body, req.files);
    if (payload.sku) payload.sku = String(payload.sku).toUpperCase().trim();

    const product = await Product.findByIdAndUpdate(req.params.id, payload, {
      new: true,
      runValidators: true,
    }).populate('category');

    if (!product) {
      return res.status(404).json({ message: tServer(req.lang, 'PRODUCT_NOT_FOUND') });
    }
    res.json({ data: product });
  } catch (err) {
    next(err);
  }
}

export async function deleteProduct(req, res, next) {
  try {
    const deleted = await Product.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: tServer(req.lang, 'PRODUCT_NOT_FOUND') });
    }
    res.json({ message: tServer(req.lang, 'DELETED_SUCCESS') });
  } catch (err) {
    next(err);
  }
}

export async function exportProductsCsv(_req, res, next) {
  try {
    const products = await Product.find().populate('category').sort({ createdAt: -1 });
    const csv = productsToCsv(products);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="marina-shoes-products.csv"');
    res.send('\uFEFF' + csv);
  } catch (err) {
    next(err);
  }
}

export async function importProductsCsv(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({ message: tServer(req.lang, 'NO_FILE_UPLOADED') });
    }

    const rows = parseProductsCsv(req.file.buffer);
    const categories = await Category.find();
    const categoryBySlug = new Map(categories.map((c) => [c.slug, c._id]));
    const fallbackCategory = categories[0]?._id;

    let createdCount = 0;
    let updatedCount = 0;

    for (const row of rows) {
      if (!row.sku || !row.name_en) continue;
      const sku = String(row.sku).toUpperCase().trim();
      const catId = categoryBySlug.get(String(row.category_slug || '').toLowerCase()) || fallbackCategory;
      if (!catId) continue;

      const variants = String(row.variants || '')
        .split('|')
        .filter(Boolean)
        .map((chunk) => {
          const [size = '42', color = 'Black', stock = '0'] = chunk.split(':');
          return { size: size.trim(), color: color.trim(), stock: Math.max(0, Number(stock) || 0) };
        });

      const docData = {
        name: { en: row.name_en, ar: row.name_ar || row.name_en },
        description: { en: row.description_en || '', ar: row.description_ar || '' },
        brand: row.brand || 'Marina Shoes',
        category: catId,
        sku,
        barcode: row.barcode || '',
        price: Number(row.price) || 0,
        cost: Number(row.cost) || 0,
        variants,
        isActive: row.isActive !== 'false',
      };

      const existing = await Product.findOne({ sku });
      if (existing) {
        await Product.findByIdAndUpdate(existing._id, docData);
        updatedCount += 1;
      } else {
        await Product.create(docData);
        createdCount += 1;
      }
    }

    res.json({
      message: tServer(req.lang, 'IMPORT_SUCCESS'),
      createdCount,
      updatedCount,
    });
  } catch (err) {
    next(err);
  }
}
