import { useCallback } from 'react';
import { orderService } from '../services/orderService';
import { paymentService } from '../services/paymentService';
import { useRequest } from './useRequest';
export function useOrders(enabled = true) {
  return useRequest(orderService.list, enabled);
}
export function useOrder(id: number) {
  const load = useCallback(
    (signal: AbortSignal) => orderService.get(id, signal),
    [id],
  );
  return useRequest(load);
}
export function usePayment(id: number, enabled = true) {
  const load = useCallback(
    (signal: AbortSignal) => paymentService.get(id, signal),
    [id],
  );
  return useRequest(load, enabled);
}
