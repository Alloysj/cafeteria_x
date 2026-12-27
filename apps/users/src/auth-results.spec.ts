import * as bcrypt from 'bcrypt';
import { PrismaService } from './prisma.service';
import { UsersService } from './users.service';

describe('Authentication results', () => {
  const prisma = { user: { create: jest.fn(), findUnique: jest.fn() } };
  const service = new UsersService(prisma as unknown as PrismaService);
  const credentials = { name: 'Test', email: 'test@example.com', password: 'test-password' };

  beforeEach(() => jest.resetAllMocks());

  it('hashes the password but returns only a registration success message', async () => {
    prisma.user.create.mockResolvedValue({ id: 'user-id', ...credentials });

    await expect(service.createUser(credentials)).resolves.toEqual({
      success: true, message: 'Registration successful',
    });
    const saved = prisma.user.create.mock.calls[0][0].data;
    expect(saved.password).not.toBe(credentials.password);
    expect(await bcrypt.compare(credentials.password, saved.password)).toBe(true);
    expect(credentials.password).toBe('test-password');
  });

  it('does not expose database error details on registration failure', async () => {
    prisma.user.create.mockRejectedValue(new Error('sensitive database details'));
    await expect(service.createUser(credentials)).resolves.toEqual({
      success: false, message: 'Registration failed',
    });
  });

  it('returns a safe customer profile after verifying the login password', async () => {
    const { password: _password, ...account } = credentials;
    prisma.user.findUnique.mockResolvedValue({
      id: 'user-id',
      ...account,
      password: await bcrypt.hash(credentials.password, 4),
    });
    await expect(service.loginUser(credentials)).resolves.toEqual({
      success: true, message: 'Login successful',
      user: {
        id: 'user-id',
        name: credentials.name,
        email: credentials.email,
        role: 'customer',
      },
    });
  });

  it('returns the same failure for unknown users and incorrect passwords', async () => {
    prisma.user.findUnique.mockResolvedValueOnce(null).mockResolvedValueOnce({
      password: await bcrypt.hash('different-password', 4),
    });
    for (let attempt = 0; attempt < 2; attempt++) {
      await expect(service.loginUser(credentials)).resolves.toEqual({
        success: false, message: 'Invalid credentials',
      });
    }
  });

  it('does not expose database error details on login failure', async () => {
    prisma.user.findUnique.mockRejectedValue(new Error('sensitive database details'));
    await expect(service.loginUser(credentials)).resolves.toEqual({
      success: false, message: 'Login failed',
    });
  });
});
