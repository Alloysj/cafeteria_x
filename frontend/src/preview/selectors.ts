import type { OrderSummaryView, SalesSummaryView } from '../types/screens';
export const orderTotalMinor = (order: OrderSummaryView) =>
  order.lines.reduce(
    (total, line) => total + line.unitPriceMinor * line.quantity,
    0,
  );
export const preparationLabels = {
  'awaiting-payment': 'Awaiting payment',
  queued: 'Queued',
  preparing: 'Preparing',
  ready: 'Ready',
  collected: 'Collected',
};
export function kitchenOrders(orders: OrderSummaryView[]) {
  return orders.filter(
    (order) =>
      order.payment.status === 'paid' &&
      ['queued', 'preparing', 'ready'].includes(order.preparation),
  );
}
export function localDay(value: string) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Nairobi',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date(value));
}
export function dateRange(
  orders: OrderSummaryView[],
  from: string,
  to: string,
) {
  return orders.filter(
    (order) =>
      (!from || localDay(order.createdAt) >= from) &&
      (!to || localDay(order.createdAt) <= to),
  );
}
export function salesSummary(orders: OrderSummaryView[]): SalesSummaryView {
  const paid = orders.filter((order) => order.payment.status === 'paid');
  return {
    paidSalesMinor: paid.reduce(
      (sum, order) => sum + order.payment.amountMinor,
      0,
    ),
    paidOrders: paid.length,
    orders: orders.length,
    preparing: paid.filter((order) => order.preparation === 'preparing').length,
    ready: paid.filter((order) => order.preparation === 'ready').length,
    collected: paid.filter((order) => order.preparation === 'collected').length,
  };
}
export function validMenuDraft(name: string, price: string) {
  return (
    name.trim().length > 0 &&
    price.trim().length > 0 &&
    Number.isFinite(Number(price)) &&
    Number(price) > 0 &&
    /^\d+(\.\d{1,2})?$/.test(price)
  );
}
