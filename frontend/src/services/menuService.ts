import api from '../utils/api';
import type { MenuItem } from '../types/api';
import { arrayOf, contract, isMenuItem } from './contracts';
export const menuService = {
  async list(signal?: AbortSignal) {
    return contract(
      (await api.get<unknown>('/api/kitchen/menu', { signal })).data,
      arrayOf(isMenuItem),
    );
  },
  async save(payload: Omit<MenuItem, 'id'>) {
    return contract(
      (await api.post<unknown>('/api/kitchen/menu', payload)).data,
      isMenuItem,
    );
  },
};
