import { describe, expect, it } from 'vitest';
import { AxiosError } from 'axios';
import {
  contract,
  isAuthResult,
  isOrder,
  isPayment,
} from '../src/services/contracts';
import { ApiError, api, normalizeError } from '../src/utils/api';
import { authService } from '../src/services/authService';
import { orderService } from '../src/services/orderService';
import { paymentService } from '../src/services/paymentService';

describe('API boundaries', () => {
  it('requires the actual authentication result shape', () => {
    expect(
      contract({ success: false, message: 'Invalid credentials' }, isAuthResult)
        .success,
    ).toBe(false);
    expect(() =>
      contract({ id: 'user', password: 'private' }, isAuthResult),
    ).toThrow(ApiError);
  });
  it('rejects malformed orders and respects payment status case', () => {
    expect(() => contract({ id: 1, items: [], total: 10 }, isOrder)).toThrow(
      ApiError,
    );
    expect(
      isPayment({
        id: 1,
        orderId: 1,
        amount: 10,
        method: 'cash',
        status: 'Queued',
      }),
    ).toBe(true);
    expect(
      isPayment({
        id: 1,
        orderId: 1,
        amount: 10,
        method: 'cash',
        status: 'paid',
      }),
    ).toBe(false);
  });
  it('normalizes timeout/network errors without exposing internals', () => {
    expect(
      normalizeError(new AxiosError('password=secret', 'ECONNABORTED')).kind,
    ).toBe('timeout');
    const result = normalizeError(
      new AxiosError('password=secret', 'ERR_NETWORK'),
    );
    expect(result.kind).toBe('network');
    expect(result.message).not.toContain('secret');
    expect(api.defaults.timeout).toBe(15000);
  });
  it('uses validated response bodies and preserves handled failures', async () => {
    const adapter = api.defaults.adapter;
    api.defaults.adapter = async (config) => ({
      data: { success: false, message: 'Registration failed' },
      status: 201,
      statusText: 'Created',
      headers: {},
      config,
    });
    try {
      expect(
        await authService.register({
          name: 'Test',
          email: 'test@example.com',
          password: 'not-logged',
        }),
      ).toEqual({ success: false, message: 'Registration failed' });
    } finally {
      api.defaults.adapter = adapter;
    }
  });
  it('does not retry mutations or turn failures into success', async () => {
    const adapter = api.defaults.adapter;
    let calls = 0;
    api.defaults.adapter = async () => {
      calls++;
      throw new AxiosError('private database error', 'ERR_NETWORK');
    };
    try {
      await expect(
        orderService.create({
          customerId: 1,
          item: 'Tea',
          totalAmount: 30,
          paymentMethod: 'cash',
        }),
      ).rejects.toMatchObject({ kind: 'network' });
      await expect(
        paymentService.create({ orderId: 1, amount: 30, method: 'cash' }),
      ).rejects.toMatchObject({ kind: 'network' });
      expect(calls).toBe(2);
    } finally {
      api.defaults.adapter = adapter;
    }
  });
});
