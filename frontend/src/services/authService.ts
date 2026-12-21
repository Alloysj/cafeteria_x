import api from '../utils/api';
import type { LoginRequest, RegisterRequest } from '../types/api';
import { contract, isAuthResult } from './contracts';
export const authService = {
  async login(payload: LoginRequest) {
    return contract(
      (await api.post<unknown>('/api/login', payload)).data,
      isAuthResult,
    );
  },
  async register(payload: RegisterRequest) {
    return contract(
      (await api.post<unknown>('/api/register', payload)).data,
      isAuthResult,
    );
  },
};
