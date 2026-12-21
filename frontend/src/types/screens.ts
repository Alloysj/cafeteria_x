// Screen view models, not API DTOs. Real adapters must validate their source.
export type AccountRole = 'customer' | 'cashier' | 'cook' | 'admin';
export type AccountSummary = {
  id: string;
  name: string;
  email: string;
  role: AccountRole;
};
export type SessionView =
  | { state: 'authenticated'; user: AccountSummary }
  | { state: 'signed-out' | 'checking' | 'expired' | 'forbidden' };
export type PaymentState = 'unpaid' | 'paid';
export type PreparationState =
  | 'awaiting-payment'
  | 'queued'
  | 'preparing'
  | 'ready'
  | 'collected';
export type OrderLineView = {
  menuItemId: string;
  name: string;
  unitPriceMinor: number;
  quantity: number;
};
export type PaymentSummaryView = {
  status: PaymentState;
  method: 'cash';
  amountMinor: number;
  confirmedAt?: string;
  cashierName?: string;
  receiptNumber?: string;
};
export type KitchenAssignmentView = { cookId: string; cookName: string };
export type OrderSummaryView = {
  id: string;
  customerId: string;
  customerName: string;
  createdAt: string;
  lines: OrderLineView[];
  preparation: PreparationState;
  payment: PaymentSummaryView;
  assignment?: KitchenAssignmentView;
};
export type MenuItemView = {
  id: string;
  name: string;
  category: string;
  description: string;
  priceMinor: number;
  available: boolean;
};
export type SalesSummaryView = {
  paidSalesMinor: number;
  paidOrders: number;
  orders: number;
  preparing: number;
  ready: number;
  collected: number;
};
export type NotificationView = {
  id: string;
  message: string;
  orderId: string;
  isRead: boolean;
  createdAt: string;
};
