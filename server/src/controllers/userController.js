import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { tServer } from '../utils/i18nMessages.js';

export async function listUsers(_req, res, next) {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    res.json({ data: users.map((u) => u.toSafeJSON()) });
  } catch (err) {
    next(err);
  }
}

export async function createUser(req, res, next) {
  try {
    const { name, email, password, role, preferredLanguage, isActive } = req.validatedBody;
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(409).json({ message: tServer(req.lang, 'USER_EXISTS') });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email: email.toLowerCase(),
      passwordHash,
      role,
      preferredLanguage: preferredLanguage || 'en',
      isActive: isActive !== false,
    });

    res.status(201).json({ data: user.toSafeJSON() });
  } catch (err) {
    next(err);
  }
}

export async function updateUser(req, res, next) {
  try {
    const updates = { ...req.validatedBody };
    if (updates.password) {
      updates.passwordHash = await bcrypt.hash(updates.password, 10);
      delete updates.password;
    }
    if (updates.email) updates.email = updates.email.toLowerCase();

    const user = await User.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });
    if (!user) {
      return res.status(404).json({ message: tServer(req.lang, 'USER_NOT_FOUND') });
    }

    res.json({ data: user.toSafeJSON() });
  } catch (err) {
    next(err);
  }
}

export async function deleteUser(req, res, next) {
  try {
    const deleted = await User.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: tServer(req.lang, 'USER_NOT_FOUND') });
    }
    res.json({ message: tServer(req.lang, 'DELETED_SUCCESS') });
  } catch (err) {
    next(err);
  }
}
