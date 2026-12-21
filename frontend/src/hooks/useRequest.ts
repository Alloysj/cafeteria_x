import { useCallback, useEffect, useRef, useState } from 'react';
import { normalizeError, type ApiError } from '../utils/api';

export type RequestState<T> = {
  status: 'idle' | 'loading' | 'success' | 'error';
  data: T | undefined;
  error: ApiError | null;
};
export function useRequest<T>(
  load: (signal: AbortSignal) => Promise<T>,
  enabled = true,
) {
  const [state, setState] = useState<RequestState<T> & { loader: typeof load }>(
    { status: 'idle', data: undefined, error: null, loader: load },
  );
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    setState((old) => ({
      loader: load,
      data: old.loader === load ? old.data : undefined,
      status: 'loading',
      error: null,
    }));
    void load(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted)
          setState({ loader: load, status: 'success', data, error: null });
      })
      .catch((error) => {
        if (!controller.signal.aborted)
          setState((old) => ({
            ...old,
            status: 'error',
            error: normalizeError(error),
          }));
      });
    return () => controller.abort();
  }, [load, revision, enabled]);
  const retry = useCallback(() => setRevision((value) => value + 1), []);
  return state.loader === load
    ? { ...state, retry }
    : { status: 'loading' as const, data: undefined, error: null, retry };
}
export function useMutation<T, P>(mutate: (payload: P) => Promise<T>) {
  const [state, setState] = useState<RequestState<T>>({
    status: 'idle',
    data: undefined,
    error: null,
  });
  const pending = useRef(false);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  const execute = useCallback(
    async (payload: P): Promise<T | undefined> => {
      if (pending.current) return undefined;
      pending.current = true;
      setState({ status: 'loading', data: undefined, error: null });
      try {
        const data = await mutate(payload);
        if (mounted.current) setState({ status: 'success', data, error: null });
        return data;
      } catch (error) {
        if (mounted.current)
          setState({
            status: 'error',
            data: undefined,
            error: normalizeError(error),
          });
        return undefined;
      } finally {
        pending.current = false;
      }
    },
    [mutate],
  );
  return { ...state, execute };
}
