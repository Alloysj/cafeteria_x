export type AuthResult = { success: boolean; message: string };
export type AccountUser = {
  id: string;
  name: string;
  email: string;
  role: 'customer';
};
export type LoginResult = AuthResult & { user?: AccountUser };
export type SessionResult = { user: AccountUser };
export type LoginRequest = { email: string; password: string };
export type RegisterRequest = LoginRequest & { name: string };
export type OrderStatus = 'Queued' | 'InProgress' | 'Ready' | 'Completed';
export type MenuItem = {
  id: string;
  name: string;
  description?: string | null;
  price: number;
  available: boolean;
};
export type Order = {
  id: number;
  customerId: number;
  item: string;
  status: OrderStatus;
  totalAmount: number;
  paymentMethod: string;
  createdAt: string;
};
export type CreateOrderRequest = Pick<
  Order,
  'customerId' | 'item' | 'totalAmount' | 'paymentMethod'
>;
export type Payment = {
  id: number;
  orderId: number;
  amount: number;
  method: string;
  status: OrderStatus;
};
export type PaymentRequest = {
  orderId: number;
  amount: number;
  method: string;
  transactionId?: string;
};
