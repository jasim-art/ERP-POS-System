export const ROLES = Object.freeze({
  ADMIN: 'admin',
  MANAGER: 'manager',
  CASHIER: 'cashier',
});

export const ORDER_STATUSES = Object.freeze([
  'completed',
  'pending',
  'cancelled',
  'refunded',
]);

export const PAYMENT_METHODS = Object.freeze([
  'cash',
  'card',
  'transfer',
]);

export const CURRENCIES = Object.freeze([
  { code: 'SAR', symbolEn: 'SAR', symbolAr: 'ر.س', nameEn: 'Saudi Riyal', nameAr: 'ريال سعودي' },
  { code: 'AED', symbolEn: 'AED', symbolAr: 'د.إ', nameEn: 'UAE Dirham', nameAr: 'درهم إماراتي' },
  { code: 'EGP', symbolEn: 'EGP', symbolAr: 'ج.م', nameEn: 'Egyptian Pound', nameAr: 'جنيه مصري' },
  { code: 'USD', symbolEn: '$', symbolAr: '$', nameEn: 'US Dollar', nameAr: 'دولار أمريكي' },
]);

export const LANGUAGES = Object.freeze(['en', 'ar']);

export const LOW_STOCK_THRESHOLD = 5;
