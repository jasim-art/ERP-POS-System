import { Product } from '../models/Product.js';
import { StockMovement } from '../models/StockMovement.js';
import { tServer } from '../utils/i18nMessages.js';
import { LOW_STOCK_THRESHOLD } from '../../../shared/constants.js';

export async function listInventory(req, res, next) {
  try {
    const search = String(req.query.search || '').trim().toLowerCase();
    const lowStockOnly = req.query.lowStockOnly === 'true';
    const threshold = Number(req.query.threshold) || LOW_STOCK_THRESHOLD;

    const products = await Product.find({ isActive: true }).populate('category').sort({ 'name.en': 1 });

    const rows = [];
    for (const product of products) {
      for (const variant of product.variants || []) {
        const isLow = variant.stock <= threshold;
        if (lowStockOnly && !isLow) continue;

        const matchText = [
          product.name.en,
          product.name.ar,
          product.brand,
          product.sku,
          variant.size,
          variant.color,
        ]
          .join(' ')
          .toLowerCase();

        if (search && !matchText.includes(search)) continue;

        rows.push({
          productId: product._id,
          variantId: variant._id,
          sku: product.sku,
          name: product.name,
          brand: product.brand,
          category: product.category,
          price: product.price,
          image: product.images?.[0] || '',
          size: variant.size,
          color: variant.color,
          stock: variant.stock,
          isLowStock: isLow,
        });
      }
    }

    res.json({ data: rows, threshold });
  } catch (err) {
    next(err);
  }
}

export async function adjustInventory(req, res, next) {
  try {
    const { productId, size, color, type, qty, reason = '' } = req.validatedBody;
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: tServer(req.lang, 'PRODUCT_NOT_FOUND') });
    }

    let variant = product.variants.find(
      (v) => v.size === size && v.color.toLowerCase() === color.toLowerCase()
    );

    if (!variant) {
      return res.status(404).json({ message: tServer(req.lang, 'VARIANT_NOT_FOUND') });
    }

    const previousStock = variant.stock;
    let newStock = previousStock;

    if (type === 'in') {
      newStock = previousStock + Math.abs(qty);
    } else if (type === 'out') {
      if (previousStock < Math.abs(qty)) {
        return res.status(400).json({ message: tServer(req.lang, 'INSUFFICIENT_STOCK') });
      }
      newStock = previousStock - Math.abs(qty);
    } else if (type === 'adjust') {
      newStock = Math.max(0, qty);
    }

    variant.stock = newStock;
    await product.save();

    const movement = await StockMovement.create({
      product: product._id,
      variant: { size: variant.size, color: variant.color },
      type,
      qty: Math.abs(qty),
      previousStock,
      newStock,
      reason: reason || `Manual ${type}`,
      createdBy: req.user._id,
    });

    res.json({ data: { product, movement } });
  } catch (err) {
    next(err);
  }
}

export async function listStockMovements(req, res, next) {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 25));

    const [items, total] = await Promise.all([
      StockMovement.find()
        .populate('product', 'name sku brand')
        .populate('createdBy', 'name email')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      StockMovement.countDocuments(),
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
