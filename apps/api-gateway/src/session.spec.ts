import {
  SESSION_MAX_AGE_SECONDS,
  type SessionUser,
  createSessionToken,
  readSessionToken,
  sessionTokenFromCookie,
} from './session';

describe('customer sessions', () => {
  const user = {
    id: 'user-123',
    name: 'Test Customer',
    email: 'customer@example.com',
    role: 'customer' as const,
  };
  const secret = process.env.SESSION_SECRET;

  beforeEach(() => {
    process.env.SESSION_SECRET = 'test-session-secret-long-enough-for-hmac';
  });

  afterAll(() => {
    if (secret === undefined) delete process.env.SESSION_SECRET;
    else process.env.SESSION_SECRET = secret;
  });

  it('validates a signed customer identity', () => {
    const token = createSessionToken(user, 1_000_000);
    expect(readSessionToken(token, 1_000_001)).toEqual(user);
  });

  it('rejects expired or modified session tokens', () => {
    const token = createSessionToken(user, 1_000_000);
    expect(
      readSessionToken(
        token,
        (1_000_000 / 1000 + SESSION_MAX_AGE_SECONDS + 1) * 1000,
      ),
    ).toBeNull();
    expect(readSessionToken(`${token.slice(0, -1)}x`, 1_000_001)).toBeNull();
  });

  it('does not accept non-customer role claims', () => {
    const forged = createSessionToken({
      ...user,
      role: 'admin',
    } as unknown as SessionUser);
    expect(readSessionToken(forged)).toBeNull();
  });

  it('extracts the session cookie without trusting other cookies', () => {
    expect(
      sessionTokenFromCookie(
        'theme=light; cafeteriax_session=signed.token; other=value',
      ),
    ).toBe('signed.token');
    expect(sessionTokenFromCookie('authToken=anything')).toBeUndefined();
  });
});
