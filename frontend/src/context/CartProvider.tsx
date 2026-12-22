import {
  useCallback,
  useEffect,
  useMemo,
  useReducer,
  type PropsWithChildren,
} from 'react';
import {
  CART_KEY,
  CartContext,
  cartReducer,
  cartSubtotal,
  restoreCart,
} from './cart-state';
import type { CartItem } from '../types/cart';
import { writeStorage } from '../utils/storage';

export function CartProvider({
  children,
  persist = true,
  storageKey = CART_KEY,
}: PropsWithChildren<{ persist?: boolean; storageKey?: string }>) {
  const [items, dispatch] = useReducer(cartReducer, undefined, () =>
    persist ? restoreCart(storageKey) : [],
  );
  useEffect(() => {
    if (persist)
      writeStorage(storageKey, JSON.stringify({ version: 1, items }));
  }, [items, persist, storageKey]);
  const addItem = useCallback(
    (item: Omit<CartItem, 'quantity'>) => dispatch({ type: 'add', item }),
    [],
  );
  const setQuantity = useCallback(
    (id: string, quantity: number) =>
      dispatch({ type: 'quantity', id, quantity }),
    [],
  );
  const removeItem = useCallback(
    (id: string) => dispatch({ type: 'remove', id }),
    [],
  );
  const clearCart = useCallback(() => {
    dispatch({ type: 'clear' });
    if (persist)
      writeStorage(storageKey, JSON.stringify({ version: 1, items: [] }));
  }, [persist, storageKey]);
  const value = useMemo(
    () => ({
      items,
      addItem,
      setQuantity,
      removeItem,
      clearCart,
      totalQuantity: items.reduce((sum, item) => sum + item.quantity, 0),
      subtotal: cartSubtotal(items),
    }),
    [items, addItem, setQuantity, removeItem, clearCart],
  );
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
