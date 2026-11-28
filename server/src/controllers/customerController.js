import { Customer } from '../models/Customer.js';
import { Order } from '../models/Order.js';
import { tServer } from '../utils/i18nMessages.js';

export async function listCustomers(req, res, next) {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
    const search = String(req.query.search || '').trim();

    const filter = {};
    if (search) {
      const regex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ name: regex }, { phone: regex }, { email: regex }];
    }

    const [items, total] = await Promise.all([
      Customer.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      Customer.countDocuments(filter),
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

export async function getCustomer(req, res, next) {
  try {
    const customer = await Customer.findById(req.params.id);
    if (!customer) {
      return res.status(404).json({ message: tServer(req.lang, 'CUSTOMER_NOT_FOUND') });
    }
    const orders = await Order.find({ customer: customer._id })
      .sort({ createdAt: -1 })
      .limit(50);

    res.json({ data: customer, orders });
  } catch (err) {
    next(err);
  }
}

export async function createCustomer(req, res, next) {
  try {
    const customer = await Customer.create(req.validatedBody);
    res.status(201).json({ data: customer });
  } catch (err) {
    next(err);
  }
}

export async function updateCustomer(req, res, next) {
  try {
    const customer = await Customer.findByIdAndUpdate(
      req.params.id,
      req.validatedBody,
      { new: true, runValidators: true }
    );
    if (!customer) {
      return res.status(404).json({ message: tServer(req.lang, 'CUSTOMER_NOT_FOUND') });
    }
    res.json({ data: customer });
  } catch (err) {
    next(err);
  }
}

export async function deleteCustomer(req, res, next) {
  try {
    const deleted = await Customer.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: tServer(req.lang, 'CUSTOMER_NOT_FOUND') });
    }
    res.json({ message: tServer(req.lang, 'DELETED_SUCCESS') });
  } catch (err) {
    next(err);
  }
}
