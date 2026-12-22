import type {
  AccountRole,
  AccountSummary,
  MenuItemView,
  NotificationView,
  OrderSummaryView,
  PaymentSummaryView,
} from '../types/screens';
import { readStorage } from '../utils/storage';
import { customer, menu, notifications, orders, staff } from './fixtures';

export const PREVIEW_DATA_KEY = 'cafeteriax.preview.data.v1';

export type PreviewData = {
  users: AccountSummary[];
  menu: MenuItemView[];
  orders: OrderSummaryView[];
  notifications: NotificationView[];
};

export function cloneOrder(order: OrderSummaryView): OrderSummaryView {
  return {
    ...order,
    lines: order.lines.map((line) => ({ ...line })),
    payment: { ...order.payment },
    ...(order.assignment ? { assignment: { ...order.assignment } } : {}),
  };
}

export function createPreviewSeed(): PreviewData {
  return {
    users: [{ ...customer }, ...staff.map((user) => ({ ...user }))],
    menu: menu.map((item) => ({ ...item })),
    orders: orders.map(cloneOrder),
    notifications: notifications.map((item) => ({ ...item })),
  };
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === 'object' && !Array.isArray(value);
const isRole = (value: unknown): value is AccountRole =>
  value === 'customer' ||
  value === 'cashier' ||
  value === 'cook' ||
  value === 'admin';
const isAccount = (value: unknown): value is AccountSummary =>
  isRecord(value) &&
  typeof value.id === 'string' &&
  typeof value.name === 'string' &&
  typeof value.email === 'string' &&
  isRole(value.role);
const isMenuItem = (value: unknown): value is MenuItemView =>
  isRecord(value) &&
  typeof value.id === 'string' &&
  typeof value.name === 'string' &&
  typeof value.category === 'string' &&
  typeof value.description === 'string' &&
  typeof value.priceMinor === 'number' &&
  Number.isSafeInteger(value.priceMinor) &&
  value.priceMinor >= 0 &&
  typeof value.available === 'boolean';
const isPayment = (value: unknown): value is PaymentSummaryView =>
  isRecord(value) &&
  (value.status === 'unpaid' || value.status === 'paid') &&
  value.method === 'cash' &&
  typeof value.amountMinor === 'number' &&
  Number.isSafeInteger(value.amountMinor) &&
  value.amountMinor >= 0 &&
  (value.confirmedAt === undefined ||
    typeof value.confirmedAt === 'string') &&
  (value.cashierName === undefined ||
    typeof value.cashierName === 'string') &&
  (value.receiptNumber === undefined ||
    typeof value.receiptNumber === 'string');
const isOrder = (value: unknown): value is OrderSummaryView =>
  isRecord(value) &&
  typeof value.id === 'string' &&
  typeof value.customerId === 'string' &&
  typeof value.customerName === 'string' &&
  typeof value.createdAt === 'string' &&
  !Number.isNaN(Date.parse(value.createdAt)) &&
  Array.isArray(value.lines) &&
  value.lines.every(
    (line) =>
      isRecord(line) &&
      typeof line.menuItemId === 'string' &&
      typeof line.name === 'string' &&
      typeof line.unitPriceMinor === 'number' &&
      Number.isSafeInteger(line.unitPriceMinor) &&
      line.unitPriceMinor >= 0 &&
      typeof line.quantity === 'number' &&
      Number.isInteger(line.quantity) &&
      line.quantity > 0,
  ) &&
  [
    'awaiting-payment',
    'queued',
    'preparing',
    'ready',
    'collected',
  ].includes(String(value.preparation)) &&
  isPayment(value.payment) &&
  (value.assignment === undefined ||
    (isRecord(value.assignment) &&
      typeof value.assignment.cookId === 'string' &&
      typeof value.assignment.cookName === 'string'));
const isNotification = (value: unknown): value is NotificationView =>
  isRecord(value) &&
  typeof value.id === 'string' &&
  typeof value.message === 'string' &&
  typeof value.orderId === 'string' &&
  typeof value.isRead === 'boolean' &&
  typeof value.createdAt === 'string' &&
  !Number.isNaN(Date.parse(value.createdAt));
function isPreviewData(value: unknown): value is PreviewData {
  return (
    isRecord(value) &&
    Array.isArray(value.users) &&
    value.users.every(isAccount) &&
    Array.isArray(value.menu) &&
    value.menu.every(isMenuItem) &&
    Array.isArray(value.orders) &&
    value.orders.every(isOrder) &&
    Array.isArray(value.notifications) &&
    value.notifications.every(isNotification)
  );
}

export function restorePreviewData(): PreviewData {
  const saved = readStorage(PREVIEW_DATA_KEY);
  if (!saved) return createPreviewSeed();
  try {
    const parsed: unknown = JSON.parse(saved);
    if (
      isRecord(parsed) &&
      parsed.version === 1 &&
      isPreviewData(parsed.data)
    )
      return parsed.data;
  } catch {
    return createPreviewSeed();
  }
  return createPreviewSeed();
}
