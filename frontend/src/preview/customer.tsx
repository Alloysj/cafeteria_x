import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Badge, Button, Card, FormField, PageHeader } from '../components/ui';
import { EmptyState, InlineAlert } from '../components/feedback';
import { CartItemRow, CartSummary } from '../components/cart';
import { useCart } from '../hooks/useCart';
import { formatMoney } from '../utils/money';
import { menu, orders, customer } from './fixtures';
import {
  BlockedAction,
  OrderBadges,
  OrderLines,
  OrderPreviewCard,
  OrderTimeline,
  SelectField,
} from './components';
import { usePreview } from './state';
import { dateRange, preparationLabels } from './selectors';
import { CashDraft, KitchenDraft, ReceiptPreview } from './operations';

export function CustomerMenu() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [announcement, setAnnouncement] = useState('');
  const { addItem, totalQuantity } = useCart();
  const visible = menu.filter(
    (item) =>
      (category === 'all' || item.category === category) &&
      item.name.toLowerCase().includes(search.toLowerCase()),
  );
  return (
    <>
      <PageHeader
        title="Something for your break"
        description="Explore a small sample menu and try the isolated preview cart."
        action={
          <Link className="btn btn-primary" to="/preview/customer/checkout">
            Review order ({totalQuantity})
          </Link>
        }
      />
      <div className="mb-6 grid gap-4 md:grid-cols-2">
        <FormField
          label="Search sample menu"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <SelectField
          label="Menu category"
          value={category}
          onChange={(event) => setCategory(event.target.value)}
        >
          <option value="all">All categories</option>
          {[...new Set(menu.map((item) => item.category))].map((item) => (
            <option key={item}>{item}</option>
          ))}
        </SelectField>
      </div>
      <p role="status" className="sr-only">
        {announcement}
      </p>
      {!visible.length ? (
        <EmptyState
          title="No matching dishes"
          description="Try a different search or category."
          action={
            <Button
              variant="secondary"
              onClick={() => {
                setSearch('');
                setCategory('all');
              }}
            >
              Reset filters
            </Button>
          }
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {visible.map((item) => (
            <Card key={item.id}>
              <div className="mb-4 flex flex-wrap justify-between gap-2">
                <Badge>{item.category}</Badge>
                {!item.available && <Badge tone="warning">Unavailable</Badge>}
              </div>
              <h2 className="text-xl font-semibold">{item.name}</h2>
              <p className="mt-3 min-h-[3rem] text-sm leading-6 text-slate-600">
                {item.description}
              </p>
              <p className="my-5 text-xl font-semibold text-blue-700">
                {formatMoney(item.priceMinor / 100)}
              </p>
              <Button
                className="w-full"
                disabled={!item.available}
                onClick={() => {
                  addItem({
                    menuItemId: item.id,
                    name: item.name,
                    unitPrice: item.priceMinor / 100,
                  });
                  setAnnouncement(`${item.name} added to the preview cart.`);
                }}
              >
                {item.available
                  ? 'Add to preview cart'
                  : 'Currently unavailable'}
              </Button>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}
export function CustomerCheckout() {
  const { items, clearCart } = useCart();
  return (
    <>
      <PageHeader
        title="Review your sample order"
        description="This preview cart is temporary and separate from your saved cart."
      />
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <Card>
          {items.length ? (
            <>
              <ul aria-label="Preview cart items">
                {items.map((item) => (
                  <CartItemRow key={item.menuItemId} item={item} />
                ))}
              </ul>
              <CartSummary />
              <Button variant="secondary" onClick={clearCart}>
                Clear preview cart
              </Button>
            </>
          ) : (
            <EmptyState
              title="Your preview cart is empty"
              description="Add something from the sample menu to review this screen."
              action={
                <Link className="btn btn-primary" to="/preview/customer/menu">
                  Browse sample menu
                </Link>
              }
            />
          )}
        </Card>
        <div className="space-y-5">
          <Card>
            <Badge>Cash at the cashier</Badge>
            <h2 className="mt-4 text-lg font-semibold">
              Pay before preparation
            </h2>
            <ol className="mt-4 list-inside list-decimal space-y-3 text-sm text-slate-600">
              <li>Submit your order when ordering is connected.</li>
              <li>Pay the amount due at the cashier.</li>
              <li>
                Once payment is confirmed, your order enters the kitchen queue.
              </li>
            </ol>
            <div className="mt-6">
              <BlockedAction
                label="Place order"
                reason="Online ordering is not connected. No order will be placed and your preview cart will stay intact."
              />
            </div>
          </Card>
          <Link
            className="btn btn-secondary"
            to="/preview/customer/confirmation/CX-P101"
          >
            View a sample confirmation
          </Link>
        </div>
      </div>
    </>
  );
}
export function CustomerHistory() {
  const [status, setStatus] = useState('all');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const invalid = !!from && !!to && from > to;
  const visible = dateRange(
    orders.filter((order) => order.customerId === customer.id),
    from,
    to,
  ).filter((order) => status === 'all' || order.preparation === status);
  return (
    <>
      <PageHeader
        title="Your sample order history"
        description="Only this sample customer's orders are shown."
      />
      <div className="mb-6 grid gap-4 md:grid-cols-3">
        <SelectField
          label="Order status"
          value={status}
          onChange={(event) => setStatus(event.target.value)}
        >
          <option value="all">All statuses</option>
          {Object.entries(preparationLabels).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </SelectField>
        <FormField
          label="From date"
          type="date"
          value={from}
          onChange={(event) => setFrom(event.target.value)}
        />
        <FormField
          label="To date"
          type="date"
          value={to}
          onChange={(event) => setTo(event.target.value)}
        />
      </div>
      {invalid ? (
        <InlineAlert tone="error">
          The end date must be on or after the start date.
        </InlineAlert>
      ) : visible.length ? (
        <div className="grid gap-5 xl:grid-cols-2">
          {visible.map((order) => (
            <OrderPreviewCard key={order.id} order={order} />
          ))}
        </div>
      ) : (
        <EmptyState
          title="No sample orders match"
          description="Try changing the dates or status."
        />
      )}
    </>
  );
}
export function OrderDetails() {
  const { id } = useParams();
  const { workspace } = usePreview();
  const order = orders.find(
    (item) =>
      item.id === id &&
      (workspace !== 'customer' || item.customerId === customer.id),
  );
  if (!order)
    return (
      <EmptyState
        title="Sample order not found"
        description="Choose an order from this workspace."
      />
    );
  return (
    <>
      <PageHeader
        title={`Sample order ${order.id}`}
        description={`${order.customerName} · ${new Date(order.createdAt).toLocaleString('en-KE', { timeZone: 'Africa/Nairobi' })}`}
      />
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div className="space-y-5">
          <Card>
            <OrderBadges order={order} />
            <OrderLines order={order} />
          </Card>
          <Card>
            <h2 className="mb-5 text-lg font-semibold">Order progress</h2>
            <OrderTimeline order={order} />
          </Card>
          {order.payment.status === 'paid' && <ReceiptPreview order={order} />}
        </div>
        <div className="space-y-5">
          {workspace === 'cashier' && order.payment.status === 'unpaid' && (
            <CashDraft order={order} />
          )}
          {(workspace === 'kitchen' || workspace === 'admin') && (
            <KitchenDraft order={order} />
          )}
          {workspace === 'cashier' &&
            order.preparation === 'ready' &&
            order.payment.status === 'paid' && (
              <Card>
                <BlockedAction
                  label="Mark as collected"
                  reason="Collection is not connected. This sample order will remain ready."
                />
              </Card>
            )}
          {workspace === 'customer' && (
            <Card>
              <h2 className="font-semibold">
                {order.payment.status === 'unpaid'
                  ? 'Pay at the cashier'
                  : 'Payment recorded in sample data'}
              </h2>
              <p className="mt-3 text-sm leading-6 text-slate-600">
                {order.payment.status === 'unpaid'
                  ? 'Preparation starts after the cashier confirms cash payment. No payment has been made through this preview.'
                  : 'This is an existing fixture receipt, not a confirmation of a real transaction.'}
              </p>
            </Card>
          )}
        </div>
      </div>
    </>
  );
}
export function ConfirmationScreen() {
  const { id } = useParams();
  const order = orders.find(
    (item) => item.id === id && item.customerId === customer.id,
  );
  if (!order)
    return (
      <EmptyState
        title="Sample confirmation not found"
        description="Choose a sample order from history."
      />
    );
  return (
    <>
      <PageHeader
        title="Sample order confirmation"
        description="This illustrates a submitted order. It was not created from your preview cart."
      />
      <Card>
        <Badge>Sample record only</Badge>
        <h2 className="mt-5 text-2xl font-bold">{order.id}</h2>
        <div className="mt-4">
          <OrderBadges order={order} />
        </div>
        <OrderLines order={order} />
        <p className="my-5 text-slate-600">
          {order.payment.status === 'unpaid'
            ? 'Next: pay at the cashier. Your order would enter the kitchen after payment confirmation.'
            : 'This sample order already has a recorded cash payment.'}
        </p>
        <Link
          className="btn btn-primary"
          to={`/preview/customer/orders/${order.id}`}
        >
          View sample progress
        </Link>
      </Card>
    </>
  );
}
