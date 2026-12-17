import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { of } from 'rxjs';
import request = require('supertest');
import { ApiGatewayController } from './api-gateway.controller';

describe('Gateway order HTTP routes', () => {
  let app: INestApplication;
  const ordersClient = { send: jest.fn() };

  beforeAll(async () => {
    const module = await Test.createTestingModule({
      controllers: [ApiGatewayController],
      providers: [
        { provide: 'ORDERS_SERVICE', useValue: ordersClient },
        ...['MENU_SERVICE', 'PAYMENT_SERVICE', 'USERS_SERVICE'].map(
          (provide) => ({ provide, useValue: { send: jest.fn() } }),
        ),
      ],
    }).compile();
    app = module.createNestApplication();
    await app.init();
  });

  beforeEach(() => ordersClient.send.mockReset());

  afterAll(async () => {
    await app.close();
  });

  it('returns the orders service response for GET /api/orders', async () => {
    const orders = [{ id: 42 }];
    ordersClient.send.mockReturnValue(of(orders));

    await request(app.getHttpServer()).get('/api/orders').expect(200, orders);

    expect(ordersClient.send).toHaveBeenCalledWith({ cmd: 'get_orders' }, {});
  });

  it('forwards a numeric ID and returns the order for GET /api/orders/:id', async () => {
    const order = { id: 42 };
    ordersClient.send.mockReturnValue(of(order));

    await request(app.getHttpServer()).get('/api/orders/42').expect(200, order);

    expect(ordersClient.send).toHaveBeenCalledWith(
      { cmd: 'get_order_by_id' },
      { id: 42 },
    );
  });

  it('rejects a nonnumeric ID before contacting the orders service', async () => {
    await request(app.getHttpServer()).get('/api/orders/invalid').expect(400);

    expect(ordersClient.send).not.toHaveBeenCalled();
  });
});
