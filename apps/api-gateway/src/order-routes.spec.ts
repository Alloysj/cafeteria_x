import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { of } from 'rxjs';
import request = require('supertest');
import { ApiGatewayController } from './api-gateway.controller';
import { SESSION_COOKIE, createSessionToken } from './session';

describe('Gateway customer order HTTP routes', () => {
  let app: INestApplication;
  const ordersClient = { send: jest.fn() };
  const paymentsClient = { send: jest.fn() };
  const usersClient = { send: jest.fn() };
  const user = {
    id: 'user-123',
    name: 'Test Customer',
    email: 'customer@example.com',
    role: 'customer' as const,
  };
  let cookie: string;

  beforeAll(async () => {
    process.env.SESSION_SECRET = 'test-session-secret-long-enough-for-hmac';
    cookie = `${SESSION_COOKIE}=${createSessionToken(user)}`;
    const module = await Test.createTestingModule({
      controllers: [ApiGatewayController],
      providers: [
        { provide: 'ORDERS_SERVICE', useValue: ordersClient },
        { provide: 'MENU_SERVICE', useValue: { send: jest.fn() } },
        { provide: 'PAYMENT_SERVICE', useValue: paymentsClient },
        { provide: 'USERS_SERVICE', useValue: usersClient },
      ],
    }).compile();
    app = module.createNestApplication();
    await app.init();
  });

  beforeEach(() => {
    ordersClient.send.mockReset();
    paymentsClient.send.mockReset();
    usersClient.send.mockReset();
  });

  afterAll(async () => {
    await app.close();
    delete process.env.SESSION_SECRET;
  });

  it('rejects an unauthenticated customer history request', async () => {
    await request(app.getHttpServer()).get('/api/orders/me').expect(401);
    expect(ordersClient.send).not.toHaveBeenCalled();
  });

  it('returns only the authenticated customer orders', async () => {
    const orders = [{ id: 42 }];
    ordersClient.send.mockReturnValue(of(orders));

    await request(app.getHttpServer())
      .get('/api/orders/me')
      .set('Cookie', cookie)
      .expect(200, orders);

    expect(ordersClient.send).toHaveBeenCalledWith(
      { cmd: 'get_orders_by_customer_user_id' },
      { customerUserId: user.id },
    );
  });

  it('scopes order detail reads to the authenticated customer', async () => {
    const order = { id: 42 };
    ordersClient.send.mockReturnValue(of(order));

    await request(app.getHttpServer())
      .get('/api/orders/42')
      .set('Cookie', cookie)
      .expect(200, order);

    expect(ordersClient.send).toHaveBeenCalledWith(
      { cmd: 'get_order_by_customer_user_id' },
      { id: 42, customerUserId: user.id },
    );
  });

  it('does not create an order without a verified customer session', async () => {
    await request(app.getHttpServer())
      .post('/api/orders/create')
      .send({ customerId: 7 })
      .expect(401);
    expect(ordersClient.send).not.toHaveBeenCalled();
  });

  it('attaches the signed-in user ID when creating an order', async () => {
    const payload = {
      customerId: 7,
      item: 'Tea',
      totalAmount: 30,
      paymentMethod: 'cash',
    };
    ordersClient.send.mockReturnValue(of({ id: 42 }));

    await request(app.getHttpServer())
      .post('/api/orders/create')
      .set('Cookie', cookie)
      .send(payload)
      .expect(201, { id: 42 });

    expect(ordersClient.send).toHaveBeenCalledWith(
      { cmd: 'create_order' },
      { ...payload, customerUserId: user.id },
    );
  });

  it('does not expose payment details for another customer order', async () => {
    ordersClient.send.mockReturnValue(of(null));

    await request(app.getHttpServer())
      .get('/api/payments/42')
      .set('Cookie', cookie)
      .expect(404);

    expect(ordersClient.send).toHaveBeenCalledWith(
      { cmd: 'get_order_by_customer_user_id' },
      { id: 42, customerUserId: user.id },
    );
    expect(paymentsClient.send).not.toHaveBeenCalled();
  });

  it('issues and restores a verified session after login', async () => {
    usersClient.send.mockReturnValue(
      of({ success: true, message: 'Login successful', user }),
    );

    const response = await request(app.getHttpServer())
      .post('/api/login')
      .send({ email: user.email, password: 'not-returned' })
      .expect(201);
    expect(response.headers['set-cookie'][0]).toContain('HttpOnly');
    expect(response.headers['set-cookie'][0]).toContain(
      `${SESSION_COOKIE}=`,
    );

    const session = await request(app.getHttpServer())
      .get('/api/session')
      .set('Cookie', response.headers['set-cookie'][0].split(';')[0])
      .expect(200);
    expect(session.body).toEqual({ user });
    expect(session.headers['cache-control']).toBe('no-store');
  });

  it('does not issue a session for an unsuccessful login', async () => {
    usersClient.send.mockReturnValue(
      of({ success: false, message: 'Invalid credentials' }),
    );

    const response = await request(app.getHttpServer())
      .post('/api/login')
      .send({ email: user.email, password: 'wrong' })
      .expect(201);
    expect(response.headers['set-cookie']).toBeUndefined();
  });

  it('rejects a nonnumeric order ID before contacting the service', async () => {
    await request(app.getHttpServer())
      .get('/api/orders/invalid')
      .set('Cookie', cookie)
      .expect(400);

    expect(ordersClient.send).not.toHaveBeenCalled();
  });
});
