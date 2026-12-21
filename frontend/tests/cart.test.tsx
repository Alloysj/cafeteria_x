import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { CartProvider } from '../src/context/CartProvider';
import {
  CART_KEY,
  cartReducer,
  cartSubtotal,
  restoreCart,
} from '../src/context/cart-state';
import { useCart } from '../src/hooks/useCart';
const tea = { menuItemId: 'tea', name: 'Tea', unitPrice: 0.1 };
function Controls() {
  const { items, addItem, clearCart } = useCart();
  return (
    <>
      <button onClick={() => addItem(tea)}>Add tea</button>
      <button onClick={clearCart}>Clear</button>
      <span data-testid="rows">{items.length}</span>
    </>
  );
}
function Counter() {
  const { totalQuantity, subtotal } = useCart();
  return (
    <output data-testid="count">
      {totalQuantity}:{subtotal}
    </output>
  );
}
describe('shared cart', () => {
  it('aggregates quantities, validates changes, and calculates integer-unit totals', () => {
    let items = cartReducer([], { type: 'add', item: tea });
    items = cartReducer(items, { type: 'add', item: tea });
    items = cartReducer(items, {
      type: 'add',
      item: { menuItemId: 'water', name: 'Water', unitPrice: 0.2 },
    });
    expect(items[0].quantity).toBe(2);
    expect(cartSubtotal(items)).toBe(0.4);
    expect(
      cartReducer(items, { type: 'quantity', id: 'tea', quantity: -1 }),
    ).toBe(items);
    expect(
      cartReducer(items, { type: 'quantity', id: 'tea', quantity: 1.5 }),
    ).toBe(items);
    expect(cartReducer(items, { type: 'remove', id: 'tea' })).toHaveLength(1);
    expect(cartReducer(items, { type: 'clear' })).toEqual([]);
  });
  it('shares updates and restores the cart after remount', async () => {
    const first = render(
      <CartProvider>
        <Controls />
        <Counter />
      </CartProvider>,
    );
    fireEvent.click(screen.getByText('Add tea'));
    fireEvent.click(screen.getByText('Add tea'));
    expect(screen.getByTestId('rows')).toHaveTextContent('1');
    expect(screen.getByTestId('count')).toHaveTextContent('2:0.2');
    await waitFor(() =>
      expect(
        JSON.parse(localStorage.getItem(CART_KEY)!).items[0].quantity,
      ).toBe(2),
    );
    first.unmount();
    render(
      <CartProvider>
        <Controls />
        <Counter />
      </CartProvider>,
    );
    expect(screen.getByTestId('count')).toHaveTextContent('2:0.2');
    fireEvent.click(screen.getByText('Clear'));
    await waitFor(() =>
      expect(JSON.parse(localStorage.getItem(CART_KEY)!).items).toEqual([]),
    );
  });
  it.each([
    'invalid JSON',
    '{"version":2,"items":[]}',
    '{"version":1,"items":[{"quantity":-1}]}',
  ])('discards invalid storage: %s', (raw) => {
    localStorage.setItem(CART_KEY, raw);
    expect(restoreCart()).toEqual([]);
  });
  it('continues in memory when storage is unavailable', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    render(
      <CartProvider>
        <Controls />
        <Counter />
      </CartProvider>,
    );
    fireEvent.click(screen.getByText('Add tea'));
    expect(screen.getByTestId('count')).toHaveTextContent('1:0.1');
  });
});
