import { spawn } from 'child_process';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { startEmbeddedPostgres, EmbeddedPostgresHandle } from '../src/db/localPostgres';
import { prisma } from '../src/db/prisma';
import { runSeed } from '../prisma/seed';
import { createApp } from '../src/app';

const TEST_PORT = 5439;
process.env.NODE_ENV = 'test';
process.env.DATABASE_URL = `postgresql://postgres:postgres@127.0.0.1:${TEST_PORT}/fashionstore?schema=public`;

function runPrismaPush(): Promise<void> {
  return new Promise((resolve, reject) => {
    const child = spawn('npx', ['prisma', 'db', 'push', '--skip-generate'], {
      stdio: 'inherit',
      shell: true,
      env: { ...process.env, DATABASE_URL: process.env.DATABASE_URL },
    });
    child.on('exit', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`prisma db push exited with ${code}`));
    });
    child.on('error', reject);
  });
}

describe('FashionStore End-to-End Integration, Concurrency & Security Suite', () => {
  let pgHandle: EmbeddedPostgresHandle;
  const app = createApp();

  let customerToken = '';
  let adminToken = '';
  let secondCustomerToken = '';
  let addressId = '';
  let testVariantId = '';
  let lowStockVariantId = '';
  let createdOrderNumber = '';
  let deliveredOrderId = '';
  let deliveredOrderItemId = '';
  let createdReviewId = '';

  beforeAll(async () => {
    pgHandle = await startEmbeddedPostgres({ dataDir: 'memory://', port: TEST_PORT });
    await runPrismaPush();
    await runSeed();
  });

  afterAll(async () => {
    await prisma.$disconnect();
    await pgHandle.stop();
  });

  it('GET /api/v1/health returns ok', async () => {
    const res = await request(app).get('/api/v1/health');
    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe('ok');
  });

  it('Auth: registers new customer, blocks duplicate email & weak password, supports login & password reset', async () => {
    const weak = await request(app).post('/api/v1/auth/register').send({
      name: 'Budi',
      email: 'budi@example.com',
      password: '123',
    });
    expect(weak.status).toBe(422);

    const reg = await request(app).post('/api/v1/auth/register').send({
      name: 'Budi Santoso',
      email: 'budi@example.com',
      password: 'Password123',
      phone: '08123456789',
    });
    expect(reg.status).toBe(201);
    expect(reg.body.data.token).toBeTruthy();
    secondCustomerToken = reg.body.data.token;

    const dup = await request(app).post('/api/v1/auth/register').send({
      name: 'Budi 2',
      email: 'budi@example.com',
      password: 'Password123',
    });
    expect(dup.status).toBe(409);

    const forgot = await request(app)
      .post('/api/v1/auth/forgot-password')
      .send({ email: 'budi@example.com' });
    expect(forgot.status).toBe(200);
    const resetToken = forgot.body.data.resetTokenPreview;
    expect(resetToken).toBeTruthy();

    const reset = await request(app).post('/api/v1/auth/reset-password').send({
      token: resetToken,
      newPassword: 'NewPassword123',
    });
    expect(reset.status).toBe(200);

    // Reusing reset token must fail
    const reuse = await request(app).post('/api/v1/auth/reset-password').send({
      token: resetToken,
      newPassword: 'AnotherPassword123',
    });
    expect(reuse.status).toBe(400);

    const loginCust = await request(app).post('/api/v1/auth/login').send({
      email: 'rania@fashionstore.id',
      password: 'Customer123!',
    });
    expect(loginCust.status).toBe(200);
    customerToken = loginCust.body.data.token;

    const loginAdmin = await request(app).post('/api/v1/auth/login').send({
      email: 'admin@fashionstore.id',
      password: 'Admin123!',
    });
    expect(loginAdmin.status).toBe(200);
    adminToken = loginAdmin.body.data.token;
  });

  it('Security RBAC: rejects unauthenticated & customer requests to admin endpoints', async () => {
    const noAuth = await request(app).get('/api/v1/admin/dashboard');
    expect(noAuth.status).toBe(401);

    const custAuth = await request(app)
      .get('/api/v1/admin/dashboard')
      .set('Authorization', `Bearer ${customerToken}`);
    expect(custAuth.status).toBe(403);

    const adminAuth = await request(app)
      .get('/api/v1/admin/dashboard')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(adminAuth.status).toBe(200);
    expect(adminAuth.body.data.kpis.totalProducts).toBeGreaterThanOrEqual(10);
  });

  it('Catalog: homepage, search, filters, sorting, and product detail with variants', async () => {
    const home = await request(app).get('/api/v1/homepage');
    expect(home.status).toBe(200);
    expect(home.body.data.categories.length).toBe(5);
    expect(home.body.data.featuredProducts.length).toBeGreaterThan(0);

    const catalog = await request(app).get(
      '/api/v1/products?category=pakaian&sort=price_asc'
    );
    expect(catalog.status).toBe(200);
    expect(catalog.body.data.length).toBeGreaterThan(0);

    const detail = await request(app).get(
      '/api/v1/products/kemeja-linen-premium-relaxed'
    );
    expect(detail.status).toBe(200);
    expect(detail.body.data.variants.length).toBeGreaterThan(0);
    expect(detail.body.data.relatedProducts.length).toBeGreaterThan(0);

    const inStockVariant = detail.body.data.variants.find(
      (v: { stock: number }) => v.stock >= 10
    );
    testVariantId = inStockVariant.id;

    const lowVariant = detail.body.data.variants.find(
      (v: { stock: number }) => v.stock > 0 && v.stock <= 5
    );
    lowStockVariantId = lowVariant.id;
  });

  it('Cart & Checkout: stock validation, atomic order creation, payment sandbox & order cancellation', async () => {
    const addTooMuch = await request(app)
      .post('/api/v1/cart/items')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ variantId: testVariantId, quantity: 99 });
    expect(addTooMuch.status).toBe(409);

    const addOk = await request(app)
      .post('/api/v1/cart/items')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ variantId: testVariantId, quantity: 2 });
    expect(addOk.status).toBe(201);
    expect(addOk.body.data.totalItems).toBe(2);

    const addrRes = await request(app)
      .get('/api/v1/profile/addresses')
      .set('Authorization', `Bearer ${customerToken}`);
    expect(addrRes.status).toBe(200);
    addressId = addrRes.body.data[0].id;

    const variantBefore = await prisma.productVariant.findUnique({
      where: { id: testVariantId },
    });

    const checkout = await request(app)
      .post('/api/v1/checkout')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        addressId,
        shippingMethod: 'EXPRESS',
        paymentMethod: 'VIRTUAL_ACCOUNT',
      });
    expect(checkout.status).toBe(201);
    expect(checkout.body.data.shippingCost).toBe(30000);
    expect(checkout.body.data.status).toBe('PENDING_PAYMENT');
    createdOrderNumber = checkout.body.data.orderNumber;

    const variantAfter = await prisma.productVariant.findUnique({
      where: { id: testVariantId },
    });
    expect(variantAfter!.stock).toBe(variantBefore!.stock - 2);

    // Cancel order before processing -> stock must be restored
    const cancel = await request(app)
      .post(`/api/v1/orders/${createdOrderNumber}/cancel`)
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ reason: 'Salah pilih ukuran' });
    expect(cancel.status).toBe(200);
    expect(cancel.body.data.status).toBe('CANCELLED');

    const variantRestored = await prisma.productVariant.findUnique({
      where: { id: testVariantId },
    });
    expect(variantRestored!.stock).toBe(variantBefore!.stock);
  });

  it('Concurrency: prevents overselling when two customers checkout remaining stock simultaneously', async () => {
    const lowBefore = await prisma.productVariant.findUnique({
      where: { id: lowStockVariantId },
    });
    const exactRemaining = lowBefore!.stock;

    // Both customer 1 and customer 2 add the exact remaining stock to their carts
    await request(app)
      .post('/api/v1/cart/items')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ variantId: lowStockVariantId, quantity: exactRemaining });

    await request(app)
      .post('/api/v1/cart/items')
      .set('Authorization', `Bearer ${secondCustomerToken}`)
      .send({ variantId: lowStockVariantId, quantity: exactRemaining });

    const [res1, res2] = await Promise.all([
      request(app)
        .post('/api/v1/checkout')
        .set('Authorization', `Bearer ${customerToken}`)
        .send({
          addressId,
          shippingMethod: 'REGULER',
          paymentMethod: 'QRIS_SANDBOX',
        }),
      request(app)
        .post('/api/v1/checkout')
        .set('Authorization', `Bearer ${secondCustomerToken}`)
        .send({
          shippingAddress: {
            recipientName: 'Budi Santoso',
            phone: '08123456789',
            streetAddress: 'Jl. Sudirman No 10',
            city: 'Bandung',
            province: 'Jawa Barat',
            postalCode: '40111',
          },
          shippingMethod: 'REGULER',
          paymentMethod: 'VIRTUAL_ACCOUNT',
        }),
    ]);

    const statuses = [res1.status, res2.status].sort();
    expect(statuses).toEqual([201, 409]);

    const lowAfter = await prisma.productVariant.findUnique({
      where: { id: lowStockVariantId },
    });
    expect(lowAfter!.stock).toBe(0);

    const winner = res1.status === 201 ? res1.body.data : res2.body.data;
    const winnerToken = res1.status === 201 ? customerToken : secondCustomerToken;
    deliveredOrderId = winner.id;
    deliveredOrderItemId = winner.items[0].id;

    // Pay via sandbox callback
    const payRes = await request(app)
      .post('/api/v1/payments/sandbox/callback')
      .set('Authorization', `Bearer ${winnerToken}`)
      .send({ orderNumber: winner.orderNumber, outcome: 'PAID' });
    expect(payRes.status).toBe(200);
    expect(payRes.body.data.status).toBe('PAID');

    // Clear loser's cart
    const loserToken = res1.status === 201 ? secondCustomerToken : customerToken;
    const loserCart = await request(app)
      .get('/api/v1/cart')
      .set('Authorization', `Bearer ${loserToken}`);
    expect(loserCart.body.data.hasStockIssue).toBe(true);
    for (const item of loserCart.body.data.items) {
      await request(app)
        .delete(`/api/v1/cart/items/${item.id}`)
        .set('Authorization', `Bearer ${loserToken}`);
    }
  });

  it('Admin Order Workflow, Review Eligibility & Moderation, Inventory Adjustment & CSV Report', async () => {
    // Invalid jump PAID -> DELIVERED must fail
    const badTransition = await request(app)
      .patch(`/api/v1/admin/orders/${deliveredOrderId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'DELIVERED' });
    expect(badTransition.status).toBe(400);

    const proc = await request(app)
      .patch(`/api/v1/admin/orders/${deliveredOrderId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'PROCESSING' });
    expect(proc.status).toBe(200);

    // SHIPPED without tracking must fail
    const noTracking = await request(app)
      .patch(`/api/v1/admin/orders/${deliveredOrderId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'SHIPPED' });
    expect(noTracking.status).toBe(422);

    const ship = await request(app)
      .patch(`/api/v1/admin/orders/${deliveredOrderId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        status: 'SHIPPED',
        courierName: 'JNE Express',
        trackingNumber: 'JNE999888777',
      });
    expect(ship.status).toBe(200);

    const deliv = await request(app)
      .patch(`/api/v1/admin/orders/${deliveredOrderId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'DELIVERED' });
    expect(deliv.status).toBe(200);

    // Verified buyer submits review
    const orderOwner = await prisma.order.findUnique({
      where: { id: deliveredOrderId },
      include: { user: true },
    });
    const reviewerToken =
      orderOwner!.user.email === 'rania@fashionstore.id'
        ? customerToken
        : secondCustomerToken;

    const revRes = await request(app)
      .post('/api/v1/reviews')
      .set('Authorization', `Bearer ${reviewerToken}`)
      .send({
        orderItemId: deliveredOrderItemId,
        rating: 5,
        comment: 'Kualitas sangat baik dan pengiriman cepat!',
      });
    expect(revRes.status).toBe(201);
    createdReviewId = revRes.body.data.id;

    // Admin hides review
    const modRes = await request(app)
      .patch(`/api/v1/admin/reviews/${createdReviewId}/moderate`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'HIDDEN' });
    expect(modRes.status).toBe(200);
    expect(modRes.body.data.status).toBe('HIDDEN');

    // Admin adjusts stock & rejects negative stock
    const negAdjust = await request(app)
      .post(`/api/v1/admin/inventory/${lowStockVariantId}/adjust`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ quantityChange: -5, reason: 'Uji negatif' });
    expect(negAdjust.status).toBe(422);

    const restock = await request(app)
      .post(`/api/v1/admin/inventory/${lowStockVariantId}/adjust`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ quantityChange: 15, reason: 'Restock supplier' });
    expect(restock.status).toBe(200);
    expect(restock.body.data.stock).toBe(15);

    // Report CSV export
    const csvRes = await request(app)
      .get('/api/v1/admin/reports/export')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(csvRes.status).toBe(200);
    expect(csvRes.headers['content-type']).toContain('text/csv');
    expect(csvRes.text).toContain('Order Number');
  });
});
