import mongoose from 'mongoose';

const settingsSchema = new mongoose.Schema(
  {
    shopName: {
      en: { type: String, default: 'Marina Shoes', trim: true },
      ar: { type: String, default: 'مارينا للأحذية', trim: true },
    },
    currency: {
      type: String,
      enum: ['SAR', 'AED', 'EGP', 'USD'],
      default: 'SAR',
    },
    taxRate: { type: Number, default: 15, min: 0, max: 100 },
    logo: { type: String, default: '' },
    defaultLanguage: {
      type: String,
      enum: ['en', 'ar'],
      default: 'en',
    },
    phone: { type: String, default: '+966 50 000 0000' },
    address: {
      en: { type: String, default: 'Marina Boulevard, Shop 12' },
      ar: { type: String, default: 'بوليفارد مارينا، متجر ١٢' },
    },
  },
  { timestamps: true }
);

export const Settings = mongoose.model('Settings', settingsSchema);
