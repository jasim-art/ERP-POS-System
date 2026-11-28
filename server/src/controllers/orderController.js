import { Order } from '../models/Order.js';
import { Product } from '../models/Product.js';
import { Settings } from '../models/Settings.js';
import { StockMovement } from '../models/StockMovement.js';
import { tServer } from '../utils/i18nMessages.js';
import { generateInvoicePdf } from '../utils/pdfInvoice.js';

async function generateOrderNumber() {
  const year = new Date().getFullYear();
  const count = await Order.countDocuments();
  return `MS-${year}-${String(count + 1).padStart(4, '0')}-${Math.floor(100 + Math.random() * 900)}`;
}

export async function listOrders(req, res, next) {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
    const search = String(req.query.search || '').trim();
    const status = req.query.status;
    const from = req.query.from;
    const to = req.query.to;

    const filter = {};
    if (status) filter.status = status;
    if (search) {
      const regex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.orderNumber = regex;
    }
    if (from || to) {
      filter.createdAt = {};
      if (from) filter.createdAt.$gte = new Date(from);
      if (to) {
        const end = new Date(to);
        end.setHours(23, 59, 59, 999);
        filter.createdAt.$lte = end;
      }
    }

    const [items, total] = await Promise.all([
      Order.find(filter)
        .populate('customer')
        .populate('createdBy', 'name email role')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      Order.countDocuments(filter),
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

export async function getOrder(req, res, next) {
  try {
    const order = await Order.findById(req.params.id)
      .populate('customer')
      .populate('createdBy', 'name email role');
    if (!order) {
      return res.status(404).json({ message: tServer(req.lang, 'ORDER_NOT_FOUND') });
    }
    res.json({ data: order });
  } catch (err) {
    next(err);
  }
}

export async function createOrder(req, res, next) {
  try {
    const { customerId, items, discount = 0, paymentMethod = 'cash', notes = '' } = req.validatedBody;
    if (!items || items.length === 0) {
      return res.status(400).json({ message: tServer(req.lang, 'EMPTY_ORDER') });
    }

    const settings = (await Settings.findOne()) || { taxRate: 15 };
    const resolvedItems = [];
    const stockUpdates = [];

    for (const reqItem of items) {
      const product = await Product.findById(reqItem.productId);
      if (!product) {
        return res.status(404).json({ message: tServer(req.lang, 'PRODUCT_NOT_FOUND') });
      }
      const variant = product.variants.find(
        (v) => v.size === reqItem.size && v.color.toLowerCase() === reqItem.color.toLowerCase()
      );
      if (!variant) {
        return res.status(400).json({ message: tServer(req.lang, 'VARIANT_NOT_FOUND') });
      }
      if (variant.stock < reqItem.qty) {
        return res.status(400).json({
          message: `${tServer(req.lang, 'INSUFFICIENT_STOCK')} (${product.name[req.lang] || product.name.en} - ${variant.size}/${variant.color})`,
        });
      }

      const unitPrice = reqItem.price !== undefined ? Number(reqItem.price) : product.price;
      resolvedItems.push({
        product: product._id,
        productName: { en: product.name.en, ar: product.name.ar },
        sku: product.sku,
        size: variant.size,
        color: variant.color,
        qty: reqItem.qty,
        price: unitPrice,
      });

      stockUpdates.push({ product, variant, qty: reqItem.qty });
    }

    const subtotal = resolvedItems.reduce((sum, i) => sum + i.qty * i.price, 0);
    const safeDiscount = Math.min(subtotal, Math.max(0, Number(discount) || 0));
    const taxable = Math.max(0, subtotal - safeDiscount);
    const taxRate = Number(settings.taxRate ?? 15);
    const tax = Number(((taxable * taxRate) / 100).toFixed(2));
    const total = Number((taxable + tax).toFixed(2));

    const orderNumber = await generateOrderNumber();

    // Deduct stock and log StockMovement records
    for (const { product, variant, qty } of stockUpdates) {
      const previousStock = variant.stock;
      variant.stock = previousStock - qty;
      await product.save();

      await StockMovement.create({
        product: product._id,
        variant: { size: variant.size, color: variant.color },
        type: 'out',
        qty,
        previousStock,
        newStock: variant.stock,
        reason: `POS Sale ${orderNumber}`,
        createdBy: req.user._id,
      });
    }

    const order = await Order.create({
      orderNumber,
      customer: customerId || null,
      items: resolvedItems,
      subtotal,
      discount: safeDiscount,
      tax,
      total,
      paymentMethod,
      status: 'completed',
      notes,
      createdBy: req.user._id,
    });

    const populated = await Order.findById(order._id)
      .populate('customer')
      .populate('createdBy', 'name email role');

    res.status(201).json({ data: populated });
  } catch (err) {
    next(err);
  }
}

export async function updateOrderStatus(req, res, next) {
  try {
    const { status } = req.validatedBody;
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: tServer(req.lang, 'ORDER_NOT_FOUND') });
    }

    const prevStatus = order.status;
    const restoring =
      (prevStatus === 'completed' || prevStatus === 'pending') &&
      (status === 'cancelled' || status === 'refunded');

    if (restoring) {
      for (const item of order.items) {
        const product = await Product.findById(item.product);
        if (!product) continue;
        const variant = product.variants.find(
          (v) => v.size === item.size && v.color.toLowerCase() === item.color.toLowerCase()
        );
        if (variant) {
          const previousStock = variant.stock;
          variant.stock += item.qty;
          await product.save();
          await StockMovement.create({
            product: product._id,
            variant: { size: variant.size, color: variant.color },
            type: 'in',
            qty: item.qty,
            previousStock,
            newStock: variant.stock,
            reason: `Order ${order.orderNumber} ${status}`,
            createdBy: req.user._id,
          });
        }
      }
    }

    order.status = status;
    await order.save();

    const populated = await Order.findById(order._id)
      .populate('customer')
      .populate('createdBy', 'name email role');
    res.json({ data: populated });
  } catch (err) {
    next(err);
  }
}

export async function downloadOrderInvoice(req, res, next) {
  try {
    const order = await Order.findById(req.params.id)
      .populate('customer')
      .populate('createdBy', 'name email');
    if (!order) {
      return res.status(404).json({ message: tServer(req.lang, 'ORDER_NOT_FOUND') });
    }
    const settings = await Settings.findOne();
    generateInvoicePdf(res, { order, settings });
  } catch (err) {
    next(err);
  }
}
