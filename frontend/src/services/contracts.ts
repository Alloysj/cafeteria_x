import type {
  AuthResult,
  AccountUser,
  LoginResult,
  MenuItem,
  Order,
  OrderStatus,
  Payment,
  SessionResult,
} from '../types/api';
import { ApiError } from '../utils/api';
type RecordValue = Record<string, unknown>;
const record = (value: unknown): value is RecordValue =>
  !!value && typeof value === 'object' && !Array.isArray(value);
const text = (value: unknown): value is string => typeof value === 'string';
const number = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value);
const id = (value: unknown): value is number =>
  number(value) && Number.isSafeInteger(value) && value > 0;
const status = (value: unknown): value is OrderStatus =>
  ['Queued', 'InProgress', 'Ready', 'Completed'].includes(String(value));
export function contract<T>(
  value: unknown,
  guard: (value: unknown) => value is T,
): T {
  if (!guard(value))
    throw new ApiError(
      'contract',
      'The service returned an unexpected response. Please try again later.',
    );
  return value;
}
export const isAuthResult = (v: unknown): v is AuthResult =>
  record(v) && typeof v.success === 'boolean' && text(v.message);
export const isAccountUser = (v: unknown): v is AccountUser =>
  record(v) &&
  text(v.id) &&
  text(v.name) &&
  text(v.email) &&
  v.role === 'customer';
export const isLoginResult = (v: unknown): v is LoginResult =>
  record(v) &&
  typeof v.success === 'boolean' &&
  text(v.message) &&
  (!v.success || isAccountUser(v.user));
export const isSessionResult = (v: unknown): v is SessionResult =>
  record(v) && isAccountUser(v.user);
export const isMenuItem = (v: unknown): v is MenuItem =>
  record(v) &&
  text(v.id) &&
  text(v.name) &&
  number(v.price) &&
  v.price >= 0 &&
  typeof v.available === 'boolean' &&
  (v.description == null || text(v.description));
export const isOrder = (v: unknown): v is Order =>
  record(v) &&
  id(v.id) &&
  id(v.customerId) &&
  text(v.item) &&
  status(v.status) &&
  number(v.totalAmount) &&
  v.totalAmount >= 0 &&
  text(v.paymentMethod) &&
  text(v.createdAt) &&
  !Number.isNaN(Date.parse(v.createdAt));
export const isPayment = (v: unknown): v is Payment =>
  record(v) &&
  id(v.id) &&
  id(v.orderId) &&
  number(v.amount) &&
  v.amount >= 0 &&
  text(v.method) &&
  status(v.status);
export function arrayOf<T>(guard: (v: unknown) => v is T) {
  return (v: unknown): v is T[] => Array.isArray(v) && v.every(guard);
}
