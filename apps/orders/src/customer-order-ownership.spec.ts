import { ClientProxy } from '@nestjs/microservices';
import { PrismaService } from './prisma.service';
import { OrdersService } from './orders.service';

describe('customer-owned orders', () => {
  const prisma = {
    order: {
      findMany: jest.fn(),
      findFirst: jest.fn(),
    },
  };
  const service = new OrdersService(
    prisma as unknown as PrismaService,
    {} as ClientProxy,
    {} as ClientProxy,
  );

  beforeEach(() => jest.resetAllMocks());

  it('filters history by the signed user ID and sorts newest first', async () => {
    prisma.order.findMany.mockResolvedValue([]);

    await service.findByCustomerUserId('mongo-user-id');

    expect(prisma.order.findMany).toHaveBeenCalledWith({
      where: { customerUserId: 'mongo-user-id' },
      orderBy: { createdAt: 'desc' },
    });
  });

  it('requires both order ID and signed user ID for detail reads', async () => {
    prisma.order.findFirst.mockResolvedValue(null);

    await service.findByIdForCustomer(42, 'mongo-user-id');

    expect(prisma.order.findFirst).toHaveBeenCalledWith({
      where: { id: 42, customerUserId: 'mongo-user-id' },
    });
  });
});
