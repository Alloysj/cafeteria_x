import { describe, expect, it, vi } from 'vitest';
import { act, renderHook, waitFor } from '@testing-library/react';
import { useMutation, useRequest } from '../src/hooks/useRequest';
import { ApiError } from '../src/utils/api';
describe('request lifecycle', () => {
  it('does not refetch on rerender, refreshes explicitly, and preserves loaded content on errors', async () => {
    const load = vi
      .fn()
      .mockResolvedValueOnce(['tea'])
      .mockRejectedValueOnce(new ApiError('network', 'Offline'));
    const hook = renderHook(() => useRequest<string[]>(load));
    await waitFor(() => expect(hook.result.current.status).toBe('success'));
    hook.rerender();
    expect(load).toHaveBeenCalledTimes(1);
    act(() => hook.result.current.retry());
    await waitFor(() => expect(hook.result.current.status).toBe('error'));
    expect(hook.result.current.data).toEqual(['tea']);
    expect(hook.result.current.error?.message).toBe('Offline');
  });
  it('cancels obsolete reads', async () => {
    let signal: AbortSignal | undefined;
    const load = (input: AbortSignal) => {
      signal = input;
      return new Promise<string>(() => {});
    };
    const hook = renderHook(() => useRequest(load));
    hook.unmount();
    expect(signal?.aborted).toBe(true);
  });
  it('does not display a previous resource while a new resource is loading', async () => {
    const first = vi.fn().mockResolvedValue('first order');
    const second = () => new Promise<string>(() => {});
    const hook = renderHook(({ load }) => useRequest<string>(load), {
      initialProps: { load: first as () => Promise<string> },
    });
    await waitFor(() => expect(hook.result.current.data).toBe('first order'));
    hook.rerender({ load: second });
    expect(hook.result.current.data).toBeUndefined();
    expect(hook.result.current.status).toBe('loading');
  });
  it('blocks duplicate mutations and returns no success on failure', async () => {
    let reject: (reason: Error) => void = () => {};
    const mutate = vi.fn(
      () =>
        new Promise<string>((_resolve, fail) => {
          reject = fail;
        }),
    );
    const hook = renderHook(() => useMutation(mutate));
    let first: Promise<string | undefined>;
    act(() => {
      first = hook.result.current.execute(undefined);
    });
    await act(async () => {
      expect(await hook.result.current.execute(undefined)).toBeUndefined();
    });
    await act(async () => {
      reject(new Error('private'));
      await first;
    });
    expect(mutate).toHaveBeenCalledTimes(1);
    expect(hook.result.current.status).toBe('error');
  });
});
