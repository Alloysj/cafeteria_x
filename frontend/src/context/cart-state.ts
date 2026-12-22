import { createContext } from 'react';
import type { CartItem, CartState } from '../types/cart';
import { readStorage } from '../utils/storage';
import { toMinorUnits } from '../utils/money';

export const CART_KEY = 'cafeteriax.cart.v1';
export const PREVIEW_CART_KEY = 'cafeteriax.preview.cart.v1';
export const CartContext = createContext<CartState | null>(null);
export type CartAction =
  | { type: 'add'; item: Omit<CartItem, 'quantity'> }
  | { type: 'quantity'; id: string; quantity: number }
  | { type: 'remove'; id: string }
  | { type: 'clear' };
export function validCartItem(value: unknown): value is CartItem {
  if (!value || typeof value !== 'object') return false;
  const item = value as Partial<CartItem>;
  return (
    typeof item.menuItemId === 'string' &&
    item.menuItemId.length > 0 &&
    typeof item.name === 'string' &&
    item.name.length > 0 &&
    typeof item.unitPrice === 'number' &&
    Number.isFinite(item.unitPrice) &&
    item.unitPrice >= 0 &&
    item.unitPrice <= 1_000_000 &&
    Number.isInteger(item.quantity) &&
    item.quantity! >= 1 &&
    item.quantity! <= 999 &&
    (item.imageUrl === undefined || typeof item.imageUrl === 'string')
  );
}
export function restoreCart(storageKey = CART_KEY): CartItem[] {
  try {
    const saved: unknown = JSON.parse(readStorage(storageKey) ?? 'null');
    if (
      !saved ||
      typeof saved !== 'object' ||
      !('version' in saved) ||
      saved.version !== 1 ||
      !('items' in saved) ||
      !Array.isArray(saved.items) ||
      !saved.items.every(validCartItem)
    )
      return [];
    const items = saved.items as CartItem[];
    return new Set(items.map((item) => item.menuItemId)).size === items.length
      ? items
      : [];
  } catch {
    return [];
  }
}
export function cartReducer(items: CartItem[], action: CartAction): CartItem[] {
  switch (action.type) {
    case 'clear':
      return [];
    case 'remove':
      return items.filter((item) => item.menuItemId !== action.id);
    case 'quantity':
      return Number.isInteger(action.quantity) &&
        action.quantity >= 1 &&
        action.quantity <= 999
        ? items.map((item) =>
            item.menuItemId === action.id
              ? { ...item, quantity: action.quantity }
              : item,
          )
        : items;
    case 'add': {
      if (!validCartItem({ ...action.item, quantity: 1 })) return items;
      const existing = items.find(
        (item) => item.menuItemId === action.item.menuItemId,
      );
      return existing
        ? items.map((item) =>
            item.menuItemId === existing.menuItemId
              ? { ...item, quantity: Math.min(999, item.quantity + 1) }
              : item,
          )
        : [...items, { ...action.item, quantity: 1 }];
    }
  }
}
export function cartSubtotal(items: CartItem[]) {
  return (
    items.reduce(
      (sum, item) => sum + toMinorUnits(item.unitPrice) * item.quantity,
      0,
    ) / 100
  );
}
