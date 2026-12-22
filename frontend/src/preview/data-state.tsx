import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren,
} from 'react';
import type {
  AccountSummary,
  MenuItemView,
  OrderSummaryView,
  PaymentSummaryView,
} from '../types/screens';
import { useCart } from '../hooks/useCart';
import { writeStorage } from '../utils/storage';
import {
  cloneOrder,
  createPreviewSeed,
  PREVIEW_DATA_KEY,
  restorePreviewData,
} from './data-model';
import { PreviewDataContext } from './state';

function replaceOrAppend<T>(
  items: T[],
  item: T,
  getId: (value: T) => string,
): T[] {
  const index = items.findIndex((value) => getId(value) === getId(item));
  if (index < 0) return [...items, item];
  return items.map((value, itemIndex) => (itemIndex === index ? item : value));
}

export function PreviewDataProvider({ children }: PropsWithChildren) {
  const [data, setData] = useState(restorePreviewData);
  const { clearCart } = useCart();

  useEffect(() => {
    writeStorage(PREVIEW_DATA_KEY, JSON.stringify({ version: 1, data }));
  }, [data]);

  const addOrder = useCallback((order: OrderSummaryView) => {
    setData((current) => ({
      ...current,
      orders: replaceOrAppend(current.orders, cloneOrder(order), (item) => item.id),
    }));
  }, []);
  const updateOrder = useCallback(
    (id: string, changes: Partial<Omit<OrderSummaryView, 'id'>>) => {
      setData((current) => ({
        ...current,
        orders: current.orders.map((order) =>
          order.id === id ? { ...order, ...changes } : order,
        ),
      }));
    },
    [],
  );
  const updatePayment = useCallback(
    (orderId: string, payment: PaymentSummaryView) => {
      setData((current) => ({
        ...current,
        orders: current.orders.map((order) =>
          order.id === orderId ? { ...order, payment: { ...payment } } : order,
        ),
      }));
    },
    [],
  );
  const saveMenuItem = useCallback((item: MenuItemView) => {
    setData((current) => ({
      ...current,
      menu: replaceOrAppend(current.menu, { ...item }, (saved) => saved.id),
    }));
  }, []);
  const saveUser = useCallback((user: AccountSummary) => {
    setData((current) => ({
      ...current,
      users: replaceOrAppend(current.users, { ...user }, (saved) => saved.id),
    }));
  }, []);
  const markRead = useCallback((id: string) => {
    setData((current) => ({
      ...current,
      notifications: current.notifications.map((item) =>
        item.id === id ? { ...item, isRead: true } : item,
      ),
    }));
  }, []);
  const resetPreview = useCallback(() => {
    const seed = createPreviewSeed();
    setData(seed);
    clearCart();
    writeStorage(PREVIEW_DATA_KEY, JSON.stringify({ version: 1, data: seed }));
  }, [clearCart]);

  const value = useMemo(
    () => ({
      ...data,
      payments: data.orders.map((order) => ({
        ...order.payment,
        orderId: order.id,
      })),
      addOrder,
      updateOrder,
      updatePayment,
      saveMenuItem,
      saveUser,
      markRead,
      resetPreview,
    }),
    [
      data,
      addOrder,
      updateOrder,
      updatePayment,
      saveMenuItem,
      saveUser,
      markRead,
      resetPreview,
    ],
  );

  return (
    <PreviewDataContext.Provider value={value}>
      {children}
    </PreviewDataContext.Provider>
  );
}
