import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';

export const SESSION_COOKIE = 'cafeteriax_session';
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 8;
const developmentSecret = randomBytes(32).toString('hex');

export type SessionUser = {
  id: string;
  email: string;
  name: string;
  role: 'customer';
};

type SessionClaims = SessionUser & { expiresAt: number };

export function isSessionUser(value: unknown): value is SessionUser {
  return (
    !!value &&
    typeof value === 'object' &&
    'id' in value &&
    typeof value.id === 'string' &&
    value.id.length > 0 &&
    'email' in value &&
    typeof value.email === 'string' &&
    'name' in value &&
    typeof value.name === 'string' &&
    'role' in value &&
    value.role === 'customer'
  );
}

export function getSessionSecret() {
  const secret = process.env.SESSION_SECRET;
  if (secret) {
    if (secret.length < 32)
      throw new Error('SESSION_SECRET must contain at least 32 characters.');
    return secret;
  }
  if (process.env.NODE_ENV === 'production')
    throw new Error('SESSION_SECRET must be configured in production.');
  return developmentSecret;
}

function signature(payload: string, secret: string) {
  return createHmac('sha256', secret).update(payload).digest();
}

export function createSessionToken(user: SessionUser, now = Date.now()) {
  const claims: SessionClaims = {
    ...user,
    expiresAt: Math.floor(now / 1000) + SESSION_MAX_AGE_SECONDS,
  };
  const payload = Buffer.from(JSON.stringify(claims)).toString('base64url');
  const digest = signature(payload, getSessionSecret()).toString('base64url');
  return `${payload}.${digest}`;
}

export function readSessionToken(token: string | undefined, now = Date.now()) {
  if (!token) return null;
  const [payload, encodedSignature, extra] = token.split('.');
  if (!payload || !encodedSignature || extra) return null;
  try {
    const expected = signature(payload, getSessionSecret());
    const received = Buffer.from(encodedSignature, 'base64url');
    if (
      received.length !== expected.length ||
      !timingSafeEqual(received, expected)
    )
      return null;

    if (!/^[A-Za-z0-9_-]+$/.test(payload)) return null;
    const value: unknown = JSON.parse(
      Buffer.from(payload, 'base64url').toString('utf8'),
    );
    if (
      !isSessionUser(value) ||
      !('expiresAt' in value) ||
      typeof value.expiresAt !== 'number' ||
      value.expiresAt <= Math.floor(now / 1000)
    )
      return null;

    return {
      id: value.id,
      email: value.email,
      name: value.name,
      role: value.role,
    } satisfies SessionUser;
  } catch {
    return null;
  }
}

export function sessionTokenFromCookie(header: string | undefined) {
  const cookie = header
    ?.split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${SESSION_COOKIE}=`));
  if (!cookie) return undefined;
  try {
    return decodeURIComponent(cookie.slice(SESSION_COOKIE.length + 1));
  } catch {
    return undefined;
  }
}

export function serializeSessionCookie(token: string) {
  const sameSite = process.env.NODE_ENV === 'production' ? 'None' : 'Lax';
  const attributes = [
    `${SESSION_COOKIE}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    `SameSite=${sameSite}`,
    `Max-Age=${SESSION_MAX_AGE_SECONDS}`,
  ];
  if (process.env.NODE_ENV === 'production') attributes.push('Secure');
  return attributes.join('; ');
}

export function clearSessionCookie() {
  const sameSite = process.env.NODE_ENV === 'production' ? 'None' : 'Lax';
  const attributes = [
    `${SESSION_COOKIE}=`,
    'Path=/',
    'HttpOnly',
    `SameSite=${sameSite}`,
    'Max-Age=0',
    'Expires=Thu, 01 Jan 1970 00:00:00 GMT',
  ];
  if (process.env.NODE_ENV === 'production') attributes.push('Secure');
  return attributes.join('; ');
}
