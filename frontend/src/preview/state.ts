import { createContext, useContext } from 'react';
import type {
  AccountSummary,
  MenuItemView,
  NotificationView,
  OrderSummaryView,
  PaymentSummaryView,
} from '../types/screens';
import type { PreviewData } from './data-model';
export type Workspace = 'customer' | 'cashier' | 'kitchen' | 'admin';
export type ScreenScenario =
  | 'ready'
  | 'loading'
  | 'empty'
  | 'error'
  | 'unavailable';
export type PreviewState = {
  workspace: Workspace;
  scenario: ScreenScenario;
  setScenario: (scenario: ScreenScenario) => void;
  notifications: NotificationView[];
  markRead: (id: string) => void;
};
export const PreviewContext = createContext<PreviewState | null>(null);
export type PreviewPayment = PaymentSummaryView & { orderId: string };
export type PreviewDataState = PreviewData & {
  payments: PreviewPayment[];
  addOrder: (order: OrderSummaryView) => void;
  updateOrder: (
    id: string,
    changes: Partial<Omit<OrderSummaryView, 'id'>>,
  ) => void;
  updatePayment: (orderId: string, payment: PaymentSummaryView) => void;
  saveMenuItem: (item: MenuItemView) => void;
  saveUser: (user: AccountSummary) => void;
  markRead: (id: string) => void;
  resetPreview: () => void;
};
export const PreviewDataContext = createContext<PreviewDataState | null>(null);
export function usePreview() {
  const value = useContext(PreviewContext);
  if (!value) throw new Error('Preview provider required');
  return value;
}
export function usePreviewData() {
  const value = useContext(PreviewDataContext);
  if (!value) throw new Error('Preview data provider required');
  return value;
}
export const workspaces: Workspace[] = [
  'customer',
  'cashier',
  'kitchen',
  'admin',
];
export const workspaceLabels: Record<Workspace, string> = {
  customer: 'Customer',
  cashier: 'Cashier',
  kitchen: 'Cook',
  admin: 'Administrator',
};
export const links: Record<Workspace, { path: string; label: string }[]> = {
  customer: [
    { path: 'dashboard', label: 'Dashboard' },
    { path: 'menu', label: 'Menu' },
    { path: 'checkout', label: 'Review order' },
    { path: 'history', label: 'Order history' },
  ],
  cashier: [
    { path: 'payments', label: 'Cash payments' },
    { path: 'collection', label: 'Collection' },
  ],
  kitchen: [
    { path: 'queue', label: 'Kitchen queue' },
    { path: 'workload', label: 'Cook workload' },
  ],
  admin: [
    { path: 'overview', label: 'Overview' },
    { path: 'menu', label: 'Menu management' },
    { path: 'staff', label: 'Team & roles' },
    { path: 'reports', label: 'Reports' },
  ],
};
