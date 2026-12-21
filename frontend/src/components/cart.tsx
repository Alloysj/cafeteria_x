import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../hooks/useCart';
import type { CartItem } from '../types/cart';
import { formatMoney, toMinorUnits } from '../utils/money';
import { Button, QuantityControl } from './ui';
import { Drawer, ConfirmDialog } from './Drawer';
import { EmptyState } from './feedback';

export function CartBadge({ onClick }: { onClick: () => void }) {
  const { totalQuantity } = useCart();
  return (
    <Button
      variant="secondary"
      onClick={onClick}
      aria-label={`Open cart, ${totalQuantity} items`}
      aria-haspopup="dialog"
    >
      <span aria-hidden="true">↗</span> Cart{' '}
      <span
        className="rounded-full bg-blue-600 px-2 py-0.5 text-xs text-white"
        aria-live="polite"
      >
        {totalQuantity}
      </span>
    </Button>
  );
}
export function CartItemRow({ item }: { item: CartItem }) {
  const { setQuantity, removeItem } = useCart();
  return (
    <li className="space-y-3 border-b border-slate-200 py-5">
      <div className="flex justify-between gap-4">
        <div className="min-w-0">
          <h3 className="break-words font-semibold">{item.name}</h3>
          <p className="mt-1 text-sm text-slate-500">
            {formatMoney(item.unitPrice)} each
          </p>
        </div>
        <span className="shrink-0 text-sm font-semibold">
          {formatMoney((toMinorUnits(item.unitPrice) * item.quantity) / 100)}
        </span>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <QuantityControl
          label={item.name}
          quantity={item.quantity}
          onChange={(quantity) => setQuantity(item.menuItemId, quantity)}
        />
        <Button
          variant="secondary"
          onClick={() => removeItem(item.menuItemId)}
          aria-label={`Remove ${item.name}`}
        >
          Remove
        </Button>
      </div>
    </li>
  );
}
export function CartSummary() {
  const { subtotal } = useCart();
  return (
    <div className="space-y-2 py-5">
      <div className="flex justify-between gap-4 text-lg font-semibold">
        <span>Estimated subtotal</span>
        <span>{formatMoney(subtotal)}</span>
      </div>
      <p className="text-sm text-slate-500">
        Availability and final prices will be confirmed at checkout.
      </p>
    </div>
  );
}
export function CartContents({ onNavigate }: { onNavigate?: () => void }) {
  const { items, clearCart } = useCart();
  const [confirm, setConfirm] = useState(false);
  if (!items.length)
    return (
      <EmptyState
        title="Your cart is empty"
        description="Find something you like on the menu."
        action={
          <Link
            className="btn btn-primary"
            to="/cafeteria"
            onClick={onNavigate}
          >
            Browse menu
          </Link>
        }
      />
    );
  return (
    <>
      <ul aria-label="Cart items">
        {items.map((item) => (
          <CartItemRow key={item.menuItemId} item={item} />
        ))}
      </ul>
      <CartSummary />
      <div className="flex flex-wrap gap-3">
        {onNavigate && (
          <Link
            className="btn btn-primary"
            to="/orders/new"
            onClick={onNavigate}
          >
            Review order
          </Link>
        )}
        <Button variant="secondary" onClick={() => setConfirm(true)}>
          Clear cart
        </Button>
      </div>
      <ConfirmDialog
        open={confirm}
        onClose={() => setConfirm(false)}
        onConfirm={clearCart}
        title="Clear your cart?"
      >
        All items will be removed from your cart.
      </ConfirmDialog>
    </>
  );
}
export function CartDrawer({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  return (
    <Drawer open={open} onClose={onClose} title="Your cart">
      <CartContents onNavigate={onClose} />
    </Drawer>
  );
}
