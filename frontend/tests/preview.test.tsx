import { describe, expect, it } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { CartProvider } from '../src/context/CartProvider';
import { useCart } from '../src/hooks/useCart';
import { CART_KEY } from '../src/context/cart-state';
import { orders, staff } from '../src/preview/fixtures';
import {
  kitchenOrders,
  orderTotalMinor,
  salesSummary,
  dateRange,
  validMenuDraft,
} from '../src/preview/selectors';

function PreviewCart() {
  const cart = useCart();
  return (
    <>
      <output data-testid="preview-count">{cart.totalQuantity}</output>
      <button
        onClick={() =>
          cart.addItem({
            menuItemId: 'preview',
            name: 'Preview tea',
            unitPrice: 50,
          })
        }
      >
        Add sample
      </button>
      <button onClick={cart.clearCart}>Clear sample</button>
    </>
  );
}
describe('preview isolation and business examples', () => {
  it('never reads or overwrites the persisted real cart', async () => {
    const saved = JSON.stringify({
      version: 1,
      items: [
        { menuItemId: 'real', name: 'Saved tea', unitPrice: 30, quantity: 3 },
      ],
    });
    localStorage.setItem(CART_KEY, saved);
    const screenView = render(
      <CartProvider persist={false}>
        <PreviewCart />
      </CartProvider>,
    );
    expect(screen.getByTestId('preview-count')).toHaveTextContent('0');
    fireEvent.click(screen.getByText('Add sample'));
    await waitFor(() =>
      expect(screen.getByTestId('preview-count')).toHaveTextContent('1'),
    );
    expect(localStorage.getItem(CART_KEY)).toBe(saved);
    fireEvent.click(screen.getByText('Clear sample'));
    expect(localStorage.getItem(CART_KEY)).toBe(saved);
    screenView.unmount();
    expect(localStorage.getItem(CART_KEY)).toBe(saved);
  });
  it('keeps fixture totals, payments, assignments and preparation consistent', () => {
    for (const order of orders) {
      expect(orderTotalMinor(order)).toBe(order.payment.amountMinor);
      if (order.payment.status === 'unpaid') {
        expect(order.preparation).toBe('awaiting-payment');
        expect(order.assignment).toBeUndefined();
        expect(order.payment.receiptNumber).toBeUndefined();
      } else {
        expect(order.payment.confirmedAt).toBeTruthy();
        expect(order.payment.receiptNumber).toMatch(/^SAMPLE-/);
      }
      if (order.assignment)
        expect(
          staff.find((person) => person.id === order.assignment?.cookId)?.role,
        ).toBe('cook');
    }
  });
  it('never admits an unpaid order to a kitchen list, even if its progress is inconsistent', () => {
    const unpaid = { ...orders[0], preparation: 'queued' as const };
    expect(
      kitchenOrders([...orders, unpaid]).every(
        (order) => order.payment.status === 'paid',
      ),
    ).toBe(true);
    expect(kitchenOrders(orders).map((order) => order.id)).toEqual([
      'CX-P102',
      'CX-P103',
      'CX-P104',
    ]);
  });
  it('reports paid sales from the same date-filtered records', () => {
    expect(salesSummary(orders)).toMatchObject({
      paidSalesMinor: 137000,
      orders: 5,
      paidOrders: 4,
    });
    const day = dateRange(orders, '2026-12-21', '2026-12-21');
    expect(salesSummary(day)).toMatchObject({
      paidSalesMinor: 112000,
      orders: 4,
      paidOrders: 3,
    });
    expect(dateRange(orders, '2027-01-01', '')).toEqual([]);
  });
  it('uses Nairobi dates at UTC boundaries', () => {
    const shifted = { ...orders[0], createdAt: '2026-12-20T22:30:00Z' };
    expect(dateRange([shifted], '2026-12-21', '2026-12-21')).toHaveLength(1);
  });
  it.each(['', '-1', 'NaN', 'Infinity', '0', '1.001'])(
    'rejects an invalid menu price %s',
    (price) => {
      expect(validMenuDraft('Tea', price)).toBe(false);
    },
  );
  it('validates menu drafts without changing fixtures', () => {
    expect(validMenuDraft('Tea', '50.50')).toBe(true);
    expect(validMenuDraft(' ', '50')).toBe(false);
  });
});
