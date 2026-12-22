import { describe, expect, it } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { CartProvider } from '../src/context/CartProvider';
import { useCart } from '../src/hooks/useCart';
import {
  CART_KEY,
  PREVIEW_CART_KEY,
} from '../src/context/cart-state';
import { orders, staff } from '../src/preview/fixtures';
import {
  PREVIEW_DATA_KEY,
} from '../src/preview/data-model';
import { PreviewDataProvider } from '../src/preview/data-state';
import { usePreviewData } from '../src/preview/state';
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
function PreviewDataControls() {
  const preview = usePreviewData();
  const cart = useCart();
  const customer = preview.users.find((user) => user.role === 'customer')!;
  const firstMenuItem = preview.menu[0];
  const firstNotification = preview.notifications[0];
  const payment = preview.payments.find(
    (item) => item.orderId === 'CX-P101',
  )!;
  return (
    <>
      <output data-testid="menu-name">{firstMenuItem.name}</output>
      <output data-testid="customer-name">{customer.name}</output>
      <output data-testid="payment-status">{payment.status}</output>
      <output data-testid="order-status">
        {preview.orders.find((order) => order.id === 'CX-P101')?.preparation}
      </output>
      <output data-testid="notification-read">
        {String(
          preview.notifications.find(
            (item) => item.id === firstNotification.id,
          )?.isRead,
        )}
      </output>
      <output data-testid="preview-cart-count">{cart.totalQuantity}</output>
      <button
        onClick={() => {
          preview.saveMenuItem({ ...firstMenuItem, name: 'Updated tea' });
          preview.saveUser({ ...customer, name: 'Updated customer' });
          preview.updateOrder('CX-P101', { preparation: 'queued' });
          preview.updatePayment('CX-P101', {
            ...payment,
            status: 'paid',
            confirmedAt: '2026-12-21T10:00:00+03:00',
            cashierName: 'Sam Njeri',
            receiptNumber: 'R-101',
          });
          preview.markRead(firstNotification.id);
          cart.addItem({
            menuItemId: firstMenuItem.id,
            name: firstMenuItem.name,
            unitPrice: firstMenuItem.priceMinor / 100,
          });
        }}
      >
        Change preview data
      </button>
      <button onClick={preview.resetPreview}>Reset preview</button>
    </>
  );
}
function renderPreviewData() {
  return render(
    <CartProvider storageKey={PREVIEW_CART_KEY}>
      <PreviewDataProvider>
        <PreviewDataControls />
      </PreviewDataProvider>
    </CartProvider>,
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
  it('persists preview entities and its separate cart across remounts', async () => {
    const realCart = JSON.stringify({
      version: 1,
      items: [
        { menuItemId: 'real', name: 'Saved tea', unitPrice: 30, quantity: 2 },
      ],
    });
    localStorage.setItem(CART_KEY, realCart);
    const first = renderPreviewData();
    fireEvent.click(screen.getByText('Change preview data'));
    await waitFor(() => {
      expect(screen.getByTestId('menu-name')).toHaveTextContent('Updated tea');
      expect(screen.getByTestId('customer-name')).toHaveTextContent(
        'Updated customer',
      );
      expect(screen.getByTestId('payment-status')).toHaveTextContent('paid');
      expect(screen.getByTestId('order-status')).toHaveTextContent('queued');
      expect(screen.getByTestId('notification-read')).toHaveTextContent('true');
      expect(screen.getByTestId('preview-cart-count')).toHaveTextContent('1');
    });
    first.unmount();

    renderPreviewData();
    expect(await screen.findByTestId('menu-name')).toHaveTextContent(
      'Updated tea',
    );
    expect(screen.getByTestId('customer-name')).toHaveTextContent(
      'Updated customer',
    );
    expect(screen.getByTestId('payment-status')).toHaveTextContent('paid');
    expect(screen.getByTestId('order-status')).toHaveTextContent('queued');
    expect(screen.getByTestId('notification-read')).toHaveTextContent('true');
    expect(screen.getByTestId('preview-cart-count')).toHaveTextContent('1');
    expect(localStorage.getItem(CART_KEY)).toBe(realCart);
    expect(localStorage.getItem(PREVIEW_DATA_KEY)).toContain('"version":1');
  });
  it('falls back to seeded data when saved preview state is invalid', () => {
    localStorage.setItem(
      PREVIEW_DATA_KEY,
      JSON.stringify({ version: 1, data: { menu: 'not a menu' } }),
    );
    renderPreviewData();

    expect(screen.getByTestId('menu-name')).toHaveTextContent('Kenyan tea');
    expect(screen.getByTestId('customer-name')).toHaveTextContent('Alex Kamau');
  });
  it('restores seeded data and clears only the preview cart on reset', async () => {
    const realCart = JSON.stringify({
      version: 1,
      items: [
        { menuItemId: 'real', name: 'Saved tea', unitPrice: 30, quantity: 2 },
      ],
    });
    localStorage.setItem(CART_KEY, realCart);
    renderPreviewData();
    fireEvent.click(screen.getByText('Change preview data'));
    await waitFor(() =>
      expect(screen.getByTestId('payment-status')).toHaveTextContent('paid'),
    );
    fireEvent.click(screen.getByText('Reset preview'));

    await waitFor(() => {
      expect(screen.getByTestId('menu-name')).toHaveTextContent('Kenyan tea');
      expect(screen.getByTestId('customer-name')).toHaveTextContent(
        'Alex Kamau',
      );
      expect(screen.getByTestId('payment-status')).toHaveTextContent('unpaid');
      expect(screen.getByTestId('order-status')).toHaveTextContent(
        'awaiting-payment',
      );
      expect(screen.getByTestId('notification-read')).toHaveTextContent(
        'false',
      );
      expect(screen.getByTestId('preview-cart-count')).toHaveTextContent('0');
    });
    expect(localStorage.getItem(CART_KEY)).toBe(realCart);
    expect(
      JSON.parse(localStorage.getItem(PREVIEW_CART_KEY) ?? 'null').items,
    ).toEqual([]);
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
        expect(order.payment.receiptNumber).toMatch(/^R-/);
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
