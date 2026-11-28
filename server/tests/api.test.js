import test from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { createApp } from '../src/app.js';
import { runSeed } from '../src/seedData.js';

let mongod;
let app;
let adminToken;
let cashierToken;

test.before(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
  await runSeed(true);
  app = createApp();
});

test.after(async () => {
  await mongoose.disconnect();
  if (mongod) await mongod.stop();
});

test('GET /api/health returns ok', async () => {
  const res = await request(app).get('/api/health');
  assert.equal(res.status, 200);
  assert.equal(res.body.status, 'ok');
});

test('POST /api/auth/login rejects wrong password in Arabic when Accept-Language: ar', async () => {
  const res = await request(app)
    .post('/api/auth/login')
    .set('Accept-Language', 'ar')
    .send({ email: 'admin@marinashoes.com', password: 'wrong' });
  assert.equal(res.status, 401);
  assert.match(res.body.message, /غير صحيحة/);
});

test('POST /api/auth/login authenticates seeded admin and cashier', async () => {
  const adminRes = await request(app)
    .post('/api/auth/login')
    .send({ email: 'admin@marinashoes.com', password: 'ChangeMe123!' });
  assert.equal(adminRes.status, 200);
  assert.ok(adminRes.body.token);
  assert.equal(adminRes.body.user.role, 'admin');
  adminToken = adminRes.body.token;

  const cashierRes = await request(app)
    .post('/api/auth/login')
    .send({ email: 'cashier@marinashoes.com', password: 'ChangeMe123!' });
  assert.equal(cashierRes.status, 200);
  cashierToken = cashierRes.body.token;
});

test('Role-based access denies cashier on /api/users and allows admin', async () => {
  const denied = await request(app)
    .get('/api/users')
    .set('Authorization', `Bearer ${cashierToken}`);
  assert.equal(denied.status, 403);

  const allowed = await request(app)
    .get('/api/users')
    .set('Authorization', `Bearer ${adminToken}`);
  assert.equal(allowed.status, 200);
  assert.ok(allowed.body.data.length >= 3);
});

test('Products list, POS order creation reduces stock, and PDF invoice streams', async () => {
  const prodRes = await request(app)
    .get('/api/products?search=Nike')
    .set('Authorization', `Bearer ${adminToken}`);
  assert.equal(prodRes.status, 200);
  const nike = prodRes.body.data[0];
  assert.ok(nike);
  const initialVariant = nike.variants.find((v) => v.size === '41' && v.color === 'Black');
  const stockBefore = initialVariant.stock;

  const orderRes = await request(app)
    .post('/api/orders')
    .set('Authorization', `Bearer ${cashierToken}`)
    .send({
      items: [{ productId: nike._id, size: '41', color: 'Black', qty: 2 }],
      discount: 10,
      paymentMethod: 'cash',
    });
  assert.equal(orderRes.status, 201);
  const order = orderRes.body.data;
  assert.ok(order.orderNumber.startsWith('MS-'));

  const updatedProd = await request(app)
    .get(`/api/products/${nike._id}`)
    .set('Authorization', `Bearer ${adminToken}`);
  const afterVariant = updatedProd.body.data.variants.find(
    (v) => v.size === '41' && v.color === 'Black'
  );
  assert.equal(afterVariant.stock, stockBefore - 2);

  const pdfRes = await request(app)
    .get(`/api/orders/${order._id}/invoice`)
    .set('Authorization', `Bearer ${adminToken}`);
  assert.equal(pdfRes.status, 200);
  assert.equal(pdfRes.headers['content-type'], 'application/pdf');
});

test('Reports endpoints return sales, top products, and low stock', async () => {
  const [sales, top, low] = await Promise.all([
    request(app).get('/api/reports/sales').set('Authorization', `Bearer ${adminToken}`),
    request(app).get('/api/reports/top-products').set('Authorization', `Bearer ${adminToken}`),
    request(app).get('/api/reports/low-stock').set('Authorization', `Bearer ${adminToken}`),
  ]);
  assert.equal(sales.status, 200);
  assert.ok(sales.body.data.periodRevenue > 0);
  assert.equal(top.status, 200);
  assert.ok(Array.isArray(top.body.data));
  assert.equal(low.status, 200);
  assert.ok(low.body.data.length > 0);
});
