import type {
  AccountSummary,
  MenuItemView,
  NotificationView,
  OrderSummaryView,
} from '../types/screens';

export const previewDate = '2026-12-21';
export const customer: AccountSummary = {
  id: 'sample-customer',
  name: 'Alex Kamau',
  email: 'alex@example.test',
  role: 'customer',
};
export const staff: AccountSummary[] = [
  {
    id: 'sample-cashier',
    name: 'Sam Njeri',
    email: 'sam@example.test',
    role: 'cashier',
  },
  {
    id: 'sample-cook-1',
    name: 'Amina Otieno',
    email: 'amina@example.test',
    role: 'cook',
  },
  {
    id: 'sample-cook-2',
    name: 'Daniel Kariuki',
    email: 'daniel@example.test',
    role: 'cook',
  },
  {
    id: 'sample-admin',
    name: 'Taylor Wanjiku',
    email: 'taylor@example.test',
    role: 'admin',
  },
];
export const menu: MenuItemView[] = [
  {
    id: 'sample-tea',
    name: 'Kenyan tea',
    category: 'Drinks',
    description: 'A warm cup of milk tea.',
    priceMinor: 5000,
    available: true,
  },
  {
    id: 'sample-pilau',
    name: 'Vegetable pilau',
    category: 'Lunch',
    description: 'Spiced rice with seasonal vegetables.',
    priceMinor: 25000,
    available: true,
  },
  {
    id: 'sample-chicken',
    name: 'Grilled chicken plate',
    category: 'Lunch',
    description: 'Chicken, greens, and your midday break.',
    priceMinor: 45000,
    available: true,
  },
  {
    id: 'sample-samosa',
    name: 'Vegetable samosa',
    category: 'Snacks',
    description: 'A crisp, savoury snack.',
    priceMinor: 6000,
    available: true,
  },
  {
    id: 'sample-juice',
    name: 'Fresh mango juice',
    category: 'Drinks',
    description: 'Freshly prepared mango juice.',
    priceMinor: 12000,
    available: false,
  },
];
const line = (index: number, quantity = 1) => ({
  menuItemId: menu[index].id,
  name: menu[index].name,
  unitPriceMinor: menu[index].priceMinor,
  quantity,
});
export const orders: OrderSummaryView[] = [
  {
    id: 'CX-P101',
    customerId: customer.id,
    customerName: customer.name,
    createdAt: '2026-12-21T09:00:00+03:00',
    lines: [line(1), line(0, 2)],
    preparation: 'awaiting-payment',
    payment: { status: 'unpaid', method: 'cash', amountMinor: 35000 },
  },
  {
    id: 'CX-P102',
    customerId: customer.id,
    customerName: customer.name,
    createdAt: '2026-12-21T09:05:00+03:00',
    lines: [line(2)],
    preparation: 'queued',
    payment: {
      status: 'paid',
      method: 'cash',
      amountMinor: 45000,
      confirmedAt: '2026-12-21T09:08:00+03:00',
      cashierName: staff[0].name,
      receiptNumber: 'SAMPLE-R102',
    },
  },
  {
    id: 'CX-P103',
    customerId: 'sample-other',
    customerName: 'Morgan Achieng',
    createdAt: '2026-12-21T09:10:00+03:00',
    lines: [line(3, 2), line(0)],
    preparation: 'preparing',
    payment: {
      status: 'paid',
      method: 'cash',
      amountMinor: 17000,
      confirmedAt: '2026-12-21T09:12:00+03:00',
      cashierName: staff[0].name,
      receiptNumber: 'SAMPLE-R103',
    },
    assignment: { cookId: staff[1].id, cookName: staff[1].name },
  },
  {
    id: 'CX-P104',
    customerId: customer.id,
    customerName: customer.name,
    createdAt: '2026-12-21T09:15:00+03:00',
    lines: [line(1, 2)],
    preparation: 'ready',
    payment: {
      status: 'paid',
      method: 'cash',
      amountMinor: 50000,
      confirmedAt: '2026-12-21T09:16:00+03:00',
      cashierName: staff[0].name,
      receiptNumber: 'SAMPLE-R104',
    },
    assignment: { cookId: staff[2].id, cookName: staff[2].name },
  },
  {
    id: 'CX-P105',
    customerId: customer.id,
    customerName: customer.name,
    createdAt: '2026-12-20T12:00:00+03:00',
    lines: [line(1)],
    preparation: 'collected',
    payment: {
      status: 'paid',
      method: 'cash',
      amountMinor: 25000,
      confirmedAt: '2026-12-20T12:01:00+03:00',
      cashierName: staff[0].name,
      receiptNumber: 'SAMPLE-R105',
    },
    assignment: { cookId: staff[1].id, cookName: staff[1].name },
  },
];
export const notifications: NotificationView[] = [
  {
    id: 'sample-note-1',
    message: 'Your sample order CX-P104 is ready for collection.',
    orderId: 'CX-P104',
    isRead: false,
    createdAt: '2026-12-21T09:30:00+03:00',
  },
  {
    id: 'sample-note-2',
    message: 'Cash payment is recorded for sample order CX-P102.',
    orderId: 'CX-P102',
    isRead: false,
    createdAt: '2026-12-21T09:08:00+03:00',
  },
  {
    id: 'sample-note-3',
    message: 'Sample order CX-P105 has been collected.',
    orderId: 'CX-P105',
    isRead: true,
    createdAt: '2026-12-20T12:30:00+03:00',
  },
];
