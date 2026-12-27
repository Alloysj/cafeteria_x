import api, { ApiError } from '../utils/api';
import type { CreateOrderRequest } from '../types/api';
import { arrayOf, contract, isOrder } from './contracts';
export const orderService = {
  async list(signal?: AbortSignal) {
    return contract(
      (await api.get<unknown>('/api/orders/me', { signal })).data,
      arrayOf(isOrder),
    );
  },
  async get(id: number, signal?: AbortSignal) {
    if (!Number.isSafeInteger(id) || id <= 0)
      throw new ApiError('not-found', 'Order not found.');
    const { data } = await api.get<unknown>(`/api/orders/${id}`, { signal });
    return data === null ? null : contract(data, isOrder);
  },
  // This is the existing single-item API, not the multi-item cart contract.
  async create(payload: CreateOrderRequest) {
    return contract(
      (await api.post<unknown>('/api/orders/create', payload)).data,
      isOrder,
    );
  },
};
