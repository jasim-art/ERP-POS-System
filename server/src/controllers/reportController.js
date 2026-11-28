import { Order } from '../models/Order.js';
import { Product } from '../models/Product.js';
import { Customer } from '../models/Customer.js';
import { LOW_STOCK_THRESHOLD } from '../../../shared/constants.js';

export async function getSalesReport(req, res, next) {
  try {
    const now = new Date();
    const defaultFrom = new Date(now);
    defaultFrom.setDate(defaultFrom.getDate() - 30);

    const fromDate = req.query.from ? new Date(req.query.from) : defaultFrom;
    const toDate = req.query.to ? new Date(req.query.to) : now;
    toDate.setHours(23, 59, 59, 999);

    const startOfToday = new Date(now);
    startOfToday.setHours(0, 0, 0, 0);

    const [periodOrders, todayOrders, totalCustomers, totalProducts] = await Promise.all([
      Order.find({
        status: 'completed',
        createdAt: { $gte: fromDate, $lte: toDate },
      }).sort({ createdAt: 1 }),
      Order.find({
        status: 'completed',
        createdAt: { $gte: startOfToday },
      }),
      Customer.countDocuments(),
      Product.countDocuments({ isActive: true }),
    ]);

    const todaySales = todayOrders.reduce((s, o) => s + o.total, 0);
    const periodRevenue = periodOrders.reduce((s, o) => s + o.total, 0);
    const totalOrders = periodOrders.length;

    const dailyMap = new Map();
    for (const order of periodOrders) {
      const dateKey = new Date(order.createdAt).toISOString().slice(0, 10);
      const curr = dailyMap.get(dateKey) || { date: dateKey, sales: 0, orders: 0 };
      curr.sales = Number((curr.sales + order.total).toFixed(2));
      curr.orders += 1;
      dailyMap.set(dateKey, curr);
    }

    const paymentBreakdown = { cash: 0, card: 0, transfer: 0 };
    for (const order of periodOrders) {
      paymentBreakdown[order.paymentMethod] =
        (paymentBreakdown[order.paymentMethod] || 0) + order.total;
    }

    res.json({
      data: {
        todaySales: Number(todaySales.toFixed(2)),
        todayOrdersCount: todayOrders.length,
        periodRevenue: Number(periodRevenue.toFixed(2)),
        totalOrders,
        totalCustomers,
        totalProducts,
        dailySeries: Array.from(dailyMap.values()),
        paymentBreakdown,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function getTopProducts(_req, res, next) {
  try {
    const orders = await Order.find({ status: 'completed' });
    const productStats = new Map();

    for (const order of orders) {
      for (const item of order.items) {
        const key = String(item.product);
        const existing = productStats.get(key) || {
          productId: key,
          name: item.productName,
          sku: item.sku,
          unitsSold: 0,
          revenue: 0,
        };
        existing.unitsSold += item.qty;
        existing.revenue = Number((existing.revenue + item.qty * item.price).toFixed(2));
        productStats.set(key, existing);
      }
    }

    const top = Array.from(productStats.values())
      .sort((a, b) => b.unitsSold - a.unitsSold)
      .slice(0, 10);

    res.json({ data: top });
  } catch (err) {
    next(err);
  }
}

export async function getLowStockReport(req, res, next) {
  try {
    const threshold = Number(req.query.threshold) || LOW_STOCK_THRESHOLD;
    const products = await Product.find({ isActive: true }).populate('category');
    const alerts = [];

    for (const product of products) {
      for (const variant of product.variants || []) {
        if (variant.stock <= threshold) {
          alerts.push({
            productId: product._id,
            name: product.name,
            sku: product.sku,
            brand: product.brand,
            size: variant.size,
            color: variant.color,
            stock: variant.stock,
          });
        }
      }
    }

    alerts.sort((a, b) => a.stock - b.stock);
    res.json({ data: alerts, threshold });
  } catch (err) {
    next(err);
  }
}
