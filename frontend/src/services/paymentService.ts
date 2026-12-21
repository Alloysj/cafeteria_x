import api from '../utils/api';
import type { PaymentRequest } from '../types/api';
import { contract, isPayment } from './contracts';
export const paymentService = {
  async get(orderId: number, signal?: AbortSignal) {
    const { data } = await api.get<unknown>(`/api/payments/${orderId}`, {
      signal,
    });
    return data === null ? null : contract(data, isPayment);
  },
  async create(payload: PaymentRequest) {
    return contract(
      (await api.post<unknown>('/api/payments', payload)).data,
      isPayment,
    );
  },
};
