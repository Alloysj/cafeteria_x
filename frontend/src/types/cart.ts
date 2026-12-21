export type CartItem = {
  menuItemId: string;
  name: string;
  unitPrice: number;
  quantity: number;
  imageUrl?: string;
};
export type CartActions = {
  addItem: (item: Omit<CartItem, 'quantity'>) => void;
  setQuantity: (menuItemId: string, quantity: number) => void;
  removeItem: (menuItemId: string) => void;
  clearCart: () => void;
};
export type CartState = CartActions & {
  items: CartItem[];
  totalQuantity: number;
  subtotal: number;
};
