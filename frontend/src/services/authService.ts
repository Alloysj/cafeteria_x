import api from '../utils/api';
import type { LoginRequest, RegisterRequest } from '../types/api';
import { contract, isAuthResult, isLoginResult, isSessionResult } from './contracts';
export const authService = {
  async login(payload: LoginRequest) {
    return contract(
      (await api.post<unknown>('/api/login', payload)).data,
      isLoginResult,
    );
  },
  async register(payload: RegisterRequest) {
    return contract(
      (await api.post<unknown>('/api/register', payload)).data,
      isAuthResult,
    );
  },
  async session() {
    return contract(
      (await api.get<unknown>('/api/session')).data,
      isSessionResult,
    );
  },
  async logout() {
    return contract(
      (await api.post<unknown>('/api/logout')).data,
      isAuthResult,
    );
  },
};
