import { Settings } from '../models/Settings.js';

export async function getSettings(_req, res, next) {
  try {
    let settings = await Settings.findOne();
    if (!settings) {
      settings = await Settings.create({});
    }
    res.json({ data: settings });
  } catch (err) {
    next(err);
  }
}

export async function updateSettings(req, res, next) {
  try {
    let settings = await Settings.findOne();
    if (!settings) {
      settings = new Settings();
    }

    const payload = { ...req.body };
    if (typeof payload.shopName === 'string') payload.shopName = JSON.parse(payload.shopName);
    if (typeof payload.address === 'string') payload.address = JSON.parse(payload.address);
    if (payload.taxRate !== undefined) payload.taxRate = Number(payload.taxRate);
    if (req.file) {
      payload.logo = `/uploads/${req.file.filename}`;
    }

    Object.assign(settings, payload);
    await settings.save();
    res.json({ data: settings });
  } catch (err) {
    next(err);
  }
}
