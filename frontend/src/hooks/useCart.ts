import { useContext } from 'react';
import { CartContext } from '../context/cart-state';
export function useCart() {
  const value = useContext(CartContext);
  if (!value) throw new Error('useCart requires CartProvider');
  return value;
}
