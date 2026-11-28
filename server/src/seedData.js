import bcrypt from 'bcryptjs';
import { User } from './models/User.js';
import { Category } from './models/Category.js';
import { Product } from './models/Product.js';
import { Customer } from './models/Customer.js';
import { Order } from './models/Order.js';
import { StockMovement } from './models/StockMovement.js';
import { Settings } from './models/Settings.js';

export async function seedIfEmpty() {
  const existingUsers = await User.countDocuments();
  if (existingUsers > 0) return false;
  await runSeed(false);
  return true;
}

export async function runSeed(reset = true) {
  if (reset) {
    await Promise.all([
      User.deleteMany({}),
      Category.deleteMany({}),
      Product.deleteMany({}),
      Customer.deleteMany({}),
      Order.deleteMany({}),
      StockMovement.deleteMany({}),
      Settings.deleteMany({}),
    ]);
  }

  await Settings.create({
    shopName: { en: 'Marina Shoes', ar: 'مارينا للأحذية' },
    currency: 'SAR',
    taxRate: 15,
    defaultLanguage: 'en',
    phone: '+966 55 412 8890',
    address: {
      en: 'Marina Boulevard, Shop 12, Riyadh',
      ar: 'بوليفارد مارينا، متجر ١٢، الرياض',
    },
  });

  const passwordHash = await bcrypt.hash('ChangeMe123!', 10);
  const [admin, manager, cashier] = await User.insertMany([
    {
      name: 'Marina Admin',
      email: 'admin@marinashoes.com',
      passwordHash,
      role: 'admin',
      preferredLanguage: 'en',
      isActive: true,
    },
    {
      name: 'Sara Al-Mansour',
      email: 'manager@marinashoes.com',
      passwordHash,
      role: 'manager',
      preferredLanguage: 'ar',
      isActive: true,
    },
    {
      name: 'Omar Hassan',
      email: 'cashier@marinashoes.com',
      passwordHash,
      role: 'cashier',
      preferredLanguage: 'en',
      isActive: true,
    },
  ]);

  const categories = await Category.insertMany([
    { name: { en: 'Sneakers & Sports', ar: 'أحذية رياضية' }, slug: 'sneakers' },
    { name: { en: "Men's Formal", ar: 'أحذية رجالية رسمية' }, slug: 'mens-formal' },
    { name: { en: "Women's Collection", ar: 'تشكيلة نسائية' }, slug: 'womens' },
    { name: { en: "Kids' Shoes", ar: 'أحذية أطفال' }, slug: 'kids' },
    { name: { en: 'Boots & Casual', ar: 'أحذية كاجوال وبوت' }, slug: 'casual-boots' },
  ]);

  const catMap = Object.fromEntries(categories.map((c) => [c.slug, c._id]));

  const products = await Product.insertMany([
    {
      name: { en: 'Nike Air Max', ar: 'نايك إير ماكس' },
      description: {
        en: 'Breathable mesh running shoe with responsive air cushioning.',
        ar: 'حذاء جري شبكي مسامي بوسادة هوائية مريحة.',
      },
      brand: 'Nike',
      category: catMap.sneakers,
      sku: 'MS-NIKE-001',
      barcode: '628100000101',
      price: 480,
      cost: 290,
      images: [],
      variants: [
        { size: '41', color: 'Black', stock: 14 },
        { size: '42', color: 'Black', stock: 3 },
        { size: '43', color: 'White', stock: 9 },
        { size: '44', color: 'Navy', stock: 7 },
      ],
      isActive: true,
    },
    {
      name: { en: 'Adidas Ultraboost', ar: 'أديداس ألترا بوست' },
      description: {
        en: 'High-energy return knit sneakers built for all-day comfort.',
        ar: 'حذاء رياضي محبوك عالي الأداء لراحة طوال اليوم.',
      },
      brand: 'Adidas',
      category: catMap.sneakers,
      sku: 'MS-ADID-002',
      barcode: '628100000102',
      price: 560,
      cost: 340,
      images: [],
      variants: [
        { size: '40', color: 'White', stock: 10 },
        { size: '42', color: 'Core Black', stock: 12 },
        { size: '43', color: 'Grey', stock: 2 },
      ],
      isActive: true,
    },
    {
      name: { en: 'Classic Leather Loafer', ar: 'حذاء لوفر جلد كلاسيكي' },
      description: {
        en: 'Handcrafted full-grain Italian leather slip-on loafer.',
        ar: 'حذاء رسمي بدون أربطة مصنوع يدوياً من الجلد الطبيعي الفاخر.',
      },
      brand: 'Marina Heritage',
      category: catMap['mens-formal'],
      sku: 'MS-FORM-003',
      barcode: '628100000103',
      price: 420,
      cost: 220,
      images: [],
      variants: [
        { size: '41', color: 'Brown', stock: 8 },
        { size: '42', color: 'Black', stock: 15 },
        { size: '43', color: 'Brown', stock: 4 },
      ],
      isActive: true,
    },
    {
      name: { en: "Women's Heels", ar: 'حذاء نسائي بكعب أنيق' },
      description: {
        en: 'Pointed-toe satin evening heels with cushioned insole.',
        ar: 'حذاء سهرة نسائي بكعب متوسط ونعل داخلي مبطن لراحة إضافية.',
      },
      brand: 'Marina Couture',
      category: catMap.womens,
      sku: 'MS-WOMN-004',
      barcode: '628100000104',
      price: 390,
      cost: 195,
      images: [],
      variants: [
        { size: '37', color: 'Beige', stock: 11 },
        { size: '38', color: 'Black', stock: 4 },
        { size: '39', color: 'Burgundy', stock: 7 },
      ],
      isActive: true,
    },
    {
      name: { en: 'Kids Sneakers', ar: 'حذاء رياضي للأطفال' },
      description: {
        en: 'Lightweight Velcro-strap sneakers for active kids.',
        ar: 'حذاء أطفال خفيف الوزن بشريط لاصق لسهولة الارتداء.',
      },
      brand: 'Puma Kids',
      category: catMap.kids,
      sku: 'MS-KIDS-005',
      barcode: '628100000105',
      price: 210,
      cost: 105,
      images: [],
      variants: [
        { size: '30', color: 'Blue', stock: 18 },
        { size: '32', color: 'Pink', stock: 12 },
        { size: '34', color: 'White', stock: 5 },
      ],
      isActive: true,
    },
    {
      name: { en: 'Desert Suede Boot', ar: 'بوت شمواه صحراوي' },
      description: {
        en: 'Soft suede chukka boot with durable crepe rubber sole.',
        ar: 'حذاء بوت من الشمواه الناعم بنعل مطاطي متين.',
      },
      brand: 'Clarks',
      category: catMap['casual-boots'],
      sku: 'MS-BOOT-006',
      barcode: '628100000106',
      price: 510,
      cost: 280,
      images: [],
      variants: [
        { size: '41', color: 'Sand', stock: 6 },
        { size: '42', color: 'Espresso', stock: 2 },
        { size: '44', color: 'Sand', stock: 9 },
      ],
      isActive: true,
    },
  ]);

  const customers = await Customer.insertMany([
    {
      name: 'Khalid Al-Otaibi',
      phone: '+966 50 112 3344',
      email: 'khalid@example.com',
      address: 'Al Olaya District, Riyadh',
    },
    {
      name: 'Noura Al-Qahtani',
      phone: '+966 55 987 6543',
      email: 'noura@example.com',
      address: 'Al Rawdah, Jeddah',
    },
    {
      name: 'Faisal Mohammed',
      phone: '+966 54 321 7788',
      email: 'faisal@example.com',
      address: 'Corniche Road, Khobar',
    },
  ]);

  const daysAgo = (d) => {
    const dt = new Date();
    dt.setDate(dt.getDate() - d);
    return dt;
  };

  const sampleOrders = [
    {
      orderNumber: 'MS-2026-0001',
      customer: customers[0]._id,
      items: [
        {
          product: products[0]._id,
          productName: products[0].name,
          sku: products[0].sku,
          size: '41',
          color: 'Black',
          qty: 2,
          price: 480,
        },
      ],
      subtotal: 960,
      discount: 60,
      tax: 135,
      total: 1035,
      paymentMethod: 'card',
      status: 'completed',
      createdBy: cashier._id,
      createdAt: daysAgo(5),
      updatedAt: daysAgo(5),
    },
    {
      orderNumber: 'MS-2026-0002',
      customer: customers[1]._id,
      items: [
        {
          product: products[3]._id,
          productName: products[3].name,
          sku: products[3].sku,
          size: '38',
          color: 'Black',
          qty: 1,
          price: 390,
        },
        {
          product: products[4]._id,
          productName: products[4].name,
          sku: products[4].sku,
          size: '32',
          color: 'Pink',
          qty: 2,
          price: 210,
        },
      ],
      subtotal: 810,
      discount: 0,
      tax: 121.5,
      total: 931.5,
      paymentMethod: 'cash',
      status: 'completed',
      createdBy: manager._id,
      createdAt: daysAgo(3),
      updatedAt: daysAgo(3),
    },
    {
      orderNumber: 'MS-2026-0003',
      customer: customers[2]._id,
      items: [
        {
          product: products[1]._id,
          productName: products[1].name,
          sku: products[1].sku,
          size: '42',
          color: 'Core Black',
          qty: 1,
          price: 560,
        },
      ],
      subtotal: 560,
      discount: 0,
      tax: 84,
      total: 644,
      paymentMethod: 'transfer',
      status: 'completed',
      createdBy: admin._id,
      createdAt: daysAgo(1),
      updatedAt: daysAgo(1),
    },
    {
      orderNumber: 'MS-2026-0004',
      customer: customers[0]._id,
      items: [
        {
          product: products[2]._id,
          productName: products[2].name,
          sku: products[2].sku,
          size: '42',
          color: 'Black',
          qty: 1,
          price: 420,
        },
        {
          product: products[5]._id,
          productName: products[5].name,
          sku: products[5].sku,
          size: '41',
          color: 'Sand',
          qty: 1,
          price: 510,
        },
      ],
      subtotal: 930,
      discount: 30,
      tax: 135,
      total: 1035,
      paymentMethod: 'card',
      status: 'completed',
      createdBy: cashier._id,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ];

  await Order.insertMany(sampleOrders);

  await StockMovement.insertMany([
    {
      product: products[0]._id,
      variant: { size: '41', color: 'Black' },
      type: 'in',
      qty: 16,
      previousStock: 0,
      newStock: 16,
      reason: 'Initial opening stock',
      createdBy: admin._id,
    },
    {
      product: products[0]._id,
      variant: { size: '41', color: 'Black' },
      type: 'out',
      qty: 2,
      previousStock: 16,
      newStock: 14,
      reason: 'POS Sale MS-2026-0001',
      createdBy: cashier._id,
    },
    {
      product: products[1]._id,
      variant: { size: '43', color: 'Grey' },
      type: 'adjust',
      qty: 2,
      previousStock: 4,
      newStock: 2,
      reason: 'Shelf inventory audit',
      createdBy: manager._id,
    },
  ]);

  console.log('[Seed] Marina Shoes sample data seeded successfully.');
}
