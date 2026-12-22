import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Badge, Button, Card, FormField, PageHeader } from '../components/ui';
import { EmptyState, InlineAlert } from '../components/feedback';
import { CartItemRow, CartSummary } from '../components/cart';
import { useCart } from '../hooks/useCart';
import { formatMoney, toMinorUnits } from '../utils/money';
import type { OrderSummaryView } from '../types/screens';
import {
  OrderBadges,
  OrderLines,
  OrderPreviewCard,
  OrderTimeline,
  SelectField,
  StatCard,
} from './components';
import { usePreview, usePreviewData } from './state';
import { dateRange, orderTotalMinor, preparationLabels } from './selectors';
import { CashDraft, KitchenDraft, ReceiptPreview } from './operations';

export function CustomerMenu() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [announcement, setAnnouncement] = useState('');
  const { addItem, totalQuantity } = useCart();
  const { menu } = usePreviewData();
  const visible = menu.filter(
    (item) =>
      (category === 'all' || item.category === category) &&
      item.name.toLowerCase().includes(search.toLowerCase()),
  );
  return (
    <>
      <PageHeader
        title="Something for your break"
        description="Explore the menu and add a few favourites to your cart."
        action={
          <Link className="btn btn-primary" to="/preview/customer/checkout">
            Review order ({totalQuantity})
          </Link>
        }
      />
      <div className="mb-6 grid gap-4 md:grid-cols-2">
        <FormField
          label="Search menu"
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
                  setAnnouncement(`${item.name} added to your cart.`);
                }}
              >
                {item.available
                  ? 'Add to cart'
                  : 'Currently unavailable'}
              </Button>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}
export function CustomerDashboard() {
  const { orders, users } = usePreviewData();
  const customer = users.find((user) => user.role === 'customer');
  const customerOrders = orders.filter(
    (order) => order.customerId === customer?.id,
  );
  const activeOrders = customerOrders
    .filter((order) => order.preparation !== 'collected')
    .sort(
      (left, right) =>
        Date.parse(right.createdAt) - Date.parse(left.createdAt),
    );
  const collectedOrders = customerOrders.filter(
    (order) => order.preparation === 'collected',
  );
  return (
    <>
      <PageHeader
        title="Customer dashboard"
        description="Track active orders and revisit your order history."
        action={
          <Link className="btn btn-primary" to="/preview/customer/menu">
            Browse menu
          </Link>
        }
      />
      <div className="mb-6 grid gap-4 md:grid-cols-2">
        <StatCard
          title="Active orders"
          value={activeOrders.length}
          detail="Waiting for payment, preparation, or collection"
        />
        <StatCard
          title="Collected orders"
          value={collectedOrders.length}
          detail="Available in your order history"
        />
      </div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold">Your active orders</h2>
        <Link
          className="font-semibold text-blue-700"
          to="/preview/customer/history"
        >
          View order history
        </Link>
      </div>
      {activeOrders.length ? (
        <div className="grid gap-5 xl:grid-cols-2">
          {activeOrders.map((order) => (
            <Card key={order.id}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <h3 className="text-lg font-semibold">
                  <Link
                    className="text-blue-700"
                    to={`/preview/customer/orders/${order.id}`}
                  >
                    Order {order.id}
                  </Link>
                </h3>
                <OrderBadges order={order} />
              </div>
              <p className="mt-2 text-sm text-slate-600">
                {order.lines
                  .map((line) => `${line.quantity} × ${line.name}`)
                  .join(' · ')}
              </p>
              <div className="my-5 border-t border-slate-200 pt-5">
                <OrderTimeline order={order} />
              </div>
              <div className="flex flex-wrap gap-3">
                {order.payment.status === 'unpaid' && (
                  <Link
                    className="btn btn-primary"
                    to={`/preview/customer/payment/${order.id}`}
                  >
                    Continue to payment
                  </Link>
                )}
                <Link
                  className="btn btn-secondary"
                  to={`/preview/customer/orders/${order.id}`}
                >
                  Track order
                </Link>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState
          title="No active orders"
          description="Place an order from the menu and track its progress here."
          action={
            <Link className="btn btn-primary" to="/preview/customer/menu">
              Browse menu
            </Link>
          }
        />
      )}
    </>
  );
}
function nextSampleOrderId(orders: OrderSummaryView[]) {
  const lastId = orders.reduce((highest, order) => {
    const match = /^CX-P(\d+)$/.exec(order.id);
    return match ? Math.max(highest, Number(match[1])) : highest;
  }, 100);
  return `CX-P${String(lastId + 1).padStart(3, '0')}`;
}
export function CustomerCheckout() {
  const { items, subtotal, clearCart } = useCart();
  const { orders, users, addOrder } = usePreviewData();
  const navigate = useNavigate();
  const customer = users.find((user) => user.role === 'customer');
  const placeOrder = () => {
    if (!customer || !items.length) return;
    const id = nextSampleOrderId(orders);
    addOrder({
      id,
      customerId: customer.id,
      customerName: customer.name,
      createdAt: new Date().toISOString(),
      lines: items.map((item) => ({
        menuItemId: item.menuItemId,
        name: item.name,
        unitPriceMinor: toMinorUnits(item.unitPrice),
        quantity: item.quantity,
      })),
      preparation: 'awaiting-payment',
      payment: {
        status: 'unpaid',
        method: 'cash',
        amountMinor: items.reduce(
          (amount, item) =>
            amount + toMinorUnits(item.unitPrice) * item.quantity,
          0,
        ),
      },
    });
    clearCart();
    navigate(`/preview/customer/confirmation/${id}`);
  };
  return (
    <>
      <PageHeader
        title="Review and place your order"
        description="Check your items and total before placing the order."
      />
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <Card>
          {items.length ? (
            <>
              <ul aria-label="Cart items">
                {items.map((item) => (
                  <CartItemRow key={item.menuItemId} item={item} />
                ))}
              </ul>
              <CartSummary />
              <Button variant="secondary" onClick={clearCart}>
                Clear cart
              </Button>
            </>
          ) : (
            <EmptyState
              title="Your cart is empty"
              description="Add something from the menu to review your order."
              action={
                <Link className="btn btn-primary" to="/preview/customer/menu">
                  Browse menu
                </Link>
              }
            />
          )}
        </Card>
        <div className="space-y-5">
          <Card>
            <Badge>Cash payment</Badge>
            <h2 className="mt-4 text-lg font-semibold">Place order</h2>
            <p className="my-4 text-sm leading-6 text-slate-600">
              Order total: <strong>{formatMoney(subtotal)}</strong>. You can
              record the payment after placing your order.
            </p>
            <Button
              className="w-full"
              onClick={placeOrder}
              disabled={!items.length || !customer}
            >
              Place order
            </Button>
          </Card>
        </div>
      </div>
    </>
  );
}
export function CustomerHistory() {
  const [status, setStatus] = useState('all');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const { orders, users } = usePreviewData();
  const customer = users.find((user) => user.role === 'customer');
  const invalid = !!from && !!to && from > to;
  const visible = dateRange(
    orders.filter((order) => order.customerId === customer?.id),
    from,
    to,
  ).filter((order) => status === 'all' || order.preparation === status);
  return (
    <>
      <PageHeader
        title="Your order history"
        description="Review your previous orders and their progress."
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
          title="No orders match"
          description="Try changing the dates or status."
        />
      )}
    </>
  );
}
export function OrderDetails() {
  const { id } = useParams();
  const { workspace } = usePreview();
  const [collectionFeedback, setCollectionFeedback] = useState('');
  const { orders, users, updateOrder } = usePreviewData();
  const customer = users.find((user) => user.role === 'customer');
  const order = orders.find(
    (item) =>
      item.id === id &&
      (workspace !== 'customer' || item.customerId === customer?.id),
  );
  if (!order)
    return (
      <EmptyState
        title="Order not found"
        description="Choose an order from this workspace."
      />
    );
  return (
    <>
      <PageHeader
        title={`Order ${order.id}`}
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
          {workspace === 'cashier' && <CashDraft order={order} />}
          {workspace === 'kitchen' && (
            <KitchenDraft order={order} />
          )}
          {workspace === 'cashier' &&
            order.payment.status === 'paid' &&
            (order.preparation === 'ready' ||
              order.preparation === 'collected') && (
              <Card>
                {order.preparation === 'ready' ? (
                  <>
                    <h2 className="font-semibold">Collection</h2>
                    <p className="my-3 text-sm text-slate-600">
                      Confirm handoff to update the customer order status.
                    </p>
                    <Button
                      onClick={() => {
                        updateOrder(order.id, { preparation: 'collected' });
                        setCollectionFeedback(
                          `Order ${order.id} marked as collected. The customer status is updated.`,
                        );
                      }}
                    >
                      Mark as collected
                    </Button>
                  </>
                ) : (
                  <InlineAlert tone="success">
                    {collectionFeedback ||
                      `Order ${order.id} has already been collected.`}
                  </InlineAlert>
                )}
              </Card>
            )}
          {workspace === 'customer' && (
            <Card>
              <h2 className="font-semibold">
                {order.payment.status === 'unpaid'
                  ? 'Payment needed'
                  : 'Payment successful'}
              </h2>
              <p className="mt-3 text-sm leading-6 text-slate-600">
                {order.payment.status === 'unpaid'
                  ? 'Complete the cash payment to move this order into the kitchen queue.'
                  : 'Payment has been recorded for this order.'}
              </p>
              {order.payment.status === 'unpaid' && (
                <Link
                  className="btn btn-primary mt-4"
                  to={`/preview/customer/payment/${order.id}`}
                >
                  Continue to payment
                </Link>
              )}
              {order.payment.status === 'paid' &&
                order.preparation === 'collected' && (
                  <p className="mt-4 font-medium text-green-700">
                    This order has been collected.
                  </p>
                )}
            </Card>
          )}
        </div>
      </div>
    </>
  );
}
export function ConfirmationScreen() {
  const { id } = useParams();
  const { orders, users } = usePreviewData();
  const customer = users.find((user) => user.role === 'customer');
  const order = orders.find(
    (item) => item.id === id && item.customerId === customer?.id,
  );
  if (!order)
    return (
      <EmptyState
        title="Confirmation not found"
        description="Choose an order from your history."
      />
    );
  return (
    <>
      <PageHeader
        title="Your order is confirmed"
        description="Your order has been created."
      />
      <Card>
        <Badge tone="success">Order placed</Badge>
        <h2 className="mt-5 text-2xl font-bold">{order.id}</h2>
        <div className="mt-4">
          <OrderBadges order={order} />
        </div>
        <OrderLines order={order} />
        <p className="my-5 text-slate-600">
          {order.payment.status === 'unpaid'
            ? 'Next, complete the cash payment. Preparation begins after payment is recorded.'
            : 'Payment has been recorded.'}
        </p>
        <div className="flex flex-wrap gap-3">
          {order.payment.status === 'unpaid' && (
            <Link
              className="btn btn-primary"
              to={`/preview/customer/payment/${order.id}`}
            >
              Continue to payment
            </Link>
          )}
          <Link
            className="btn btn-secondary"
            to={`/preview/customer/orders/${order.id}`}
          >
            Track order
          </Link>
        </div>
      </Card>
    </>
  );
}

export function CustomerPayment() {
  const { id } = useParams();
  const { orders, users, updateOrder, updatePayment } = usePreviewData();
  const navigate = useNavigate();
  const customer = users.find((user) => user.role === 'customer');
  const cashier = users.find((user) => user.role === 'cashier');
  const order = orders.find(
    (item) => item.id === id && item.customerId === customer?.id,
  );
  if (!order)
    return (
      <EmptyState
        title="Order not found"
        description="Return to your order history and choose an order to continue."
      />
    );

  const completePayment = () => {
    updatePayment(order.id, {
      status: 'paid',
      method: 'cash',
      amountMinor: orderTotalMinor(order),
      confirmedAt: new Date().toISOString(),
      cashierName: cashier?.name ?? 'Cashier',
      receiptNumber: `R-${order.id.slice(-3)}`,
    });
    updateOrder(order.id, { preparation: 'queued' });
  };

  return (
    <>
      <PageHeader
        title={
          order.payment.status === 'paid'
            ? 'Payment successful'
            : 'Complete payment'
        }
        description="Confirm your cash payment to send the order to the kitchen queue."
      />
      <Card>
        <Badge tone={order.payment.status === 'paid' ? 'success' : 'neutral'}>
          {order.payment.status === 'paid' ? 'Paid' : 'Cash'}
        </Badge>
        <h2 className="mt-4 text-xl font-semibold">Order {order.id}</h2>
        <p className="mt-3 text-slate-600">
          Amount due: {formatMoney(orderTotalMinor(order) / 100)}
        </p>
        {order.payment.status === 'paid' ? (
          <>
            <p className="mt-4 text-sm text-slate-600">
              Receipt {order.payment.receiptNumber}. Your order is now queued
              for preparation.
            </p>
            <Button
              className="mt-5"
              onClick={() =>
                navigate(`/preview/customer/orders/${order.id}`)
              }
            >
              Track your order
            </Button>
          </>
        ) : (
          <>
            <p className="mt-4 text-sm text-slate-600">
              Press the button to record payment and move the order into the
              kitchen queue.
            </p>
            <Button className="mt-5" onClick={completePayment}>
              Simulate successful cash payment
            </Button>
          </>
        )}
      </Card>
    </>
  );
}
