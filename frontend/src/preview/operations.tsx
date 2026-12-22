import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Badge, Button, Card, FormField, PageHeader } from '../components/ui';
import { EmptyState, InlineAlert } from '../components/feedback';
import type { OrderSummaryView } from '../types/screens';
import { formatMoney } from '../utils/money';
import {
  BlockedAction,
  OrderPreviewCard,
  SelectField,
  StatCard,
} from './components';
import { usePreviewData } from './state';
import { kitchenOrders, orderTotalMinor, preparationLabels } from './selectors';

export function CashDraft({ order }: { order: OrderSummaryView }) {
  const [received, setReceived] = useState('');
  const [checked, setChecked] = useState(false);
  const [feedback, setFeedback] = useState('');
  const { users, updateOrder, updatePayment } = usePreviewData();
  const cashier = users.find((person) => person.role === 'cashier');
  const receivedMinor = Math.round(Number(received) * 100);
  const valid =
    /^\d+(\.\d{1,2})?$/.test(received) &&
    Number.isSafeInteger(receivedMinor) &&
    receivedMinor >= orderTotalMinor(order);
  const confirmPayment = () => {
    setChecked(true);
    if (!valid || order.payment.status === 'paid') return;

    const receiptNumber = `R-${order.id.slice(-3)}`;
    updatePayment(order.id, {
      status: 'paid',
      method: 'cash',
      amountMinor: orderTotalMinor(order),
      confirmedAt: new Date().toISOString(),
      cashierName: cashier?.name ?? 'Cashier',
      receiptNumber,
    });
    updateOrder(order.id, { preparation: 'queued' });
    setFeedback(
      `Payment confirmed for order ${order.id}. Receipt ${receiptNumber}.`,
    );
  };
  if (order.payment.status === 'paid')
    return (
      <Card>
        <InlineAlert tone="success">
          {feedback ||
            `Payment already recorded for order ${order.id}. Receipt ${order.payment.receiptNumber}.`}
        </InlineAlert>
      </Card>
    );
  return (
    <Card>
      <h2 className="mb-4 text-lg font-semibold">Cash payment</h2>
      <p className="mb-4 text-sm">
        Amount due: <strong>{formatMoney(orderTotalMinor(order) / 100)}</strong>
      </p>
      <FormField
        label="Cash received (KES)"
        type="number"
        min="0"
        step="0.01"
        value={received}
        onChange={(event) => {
          setReceived(event.target.value);
          setChecked(false);
        }}
        error={
          checked && !valid
            ? 'Enter enough cash to cover the total, with up to two decimal places.'
            : undefined
        }
      />
      <Button
        className="my-4"
        variant="secondary"
        onClick={() => setChecked(true)}
      >
        Check cash draft
      </Button>
      {checked && valid && (
        <InlineAlert>
          Amount checked. Change would be{' '}
          {formatMoney((receivedMinor - orderTotalMinor(order)) / 100)}. No
          payment was recorded.
        </InlineAlert>
      )}
      <div className="mt-5">
        <Button disabled={!valid} onClick={confirmPayment}>
          Record cash payment
        </Button>
        {feedback && (
          <div className="mt-3">
            <InlineAlert tone="success">{feedback}</InlineAlert>
          </div>
        )}
      </div>
    </Card>
  );
}
export function ReceiptPreview({ order }: { order: OrderSummaryView }) {
  if (order.payment.status !== 'paid') return null;
  return (
    <Card>
      <h2 className="font-semibold">
        Cash receipt {order.payment.receiptNumber}
      </h2>
      <dl className="mt-4 space-y-3 text-sm">
        <div className="flex flex-wrap justify-between gap-2">
          <dt>Recorded amount</dt>
          <dd className="font-semibold">
            {formatMoney(order.payment.amountMinor / 100)}
          </dd>
        </div>
        <div className="flex flex-wrap justify-between gap-2">
          <dt>Cashier</dt>
          <dd>{order.payment.cashierName}</dd>
        </div>
        <div className="flex flex-wrap justify-between gap-2">
          <dt>Recorded at</dt>
          <dd>
            {order.payment.confirmedAt
              ? new Date(order.payment.confirmedAt).toLocaleString('en-KE', {
                  timeZone: 'Africa/Nairobi',
                })
              : 'Not supplied'}
          </dd>
        </div>
      </dl>
    </Card>
  );
}
export function CashierScreen() {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('unpaid');
  const { orders } = usePreviewData();
  const visible = orders.filter(
    (order) =>
      (status === 'all' || order.payment.status === status) &&
      `${order.id} ${order.customerName}`
        .toLowerCase()
        .includes(search.toLowerCase()),
  );
  return (
    <>
      <PageHeader
        title="Cashier workspace"
        description="Record cash payments and review receipts."
      />
      <div className="mb-6 grid gap-4 md:grid-cols-3">
        <StatCard
          title="Awaiting cash payment"
          value={
            orders.filter((order) => order.payment.status === 'unpaid').length
          }
          detail="Orders"
        />
        <StatCard
          title="Ready for collection"
          value={
            orders.filter(
              (order) =>
                order.payment.status === 'paid' &&
                order.preparation === 'ready',
            ).length
          }
          detail="Paid orders only"
        />
        <StatCard
          title="Payment method"
          value="Cash"
          detail="M-Pesa will come later"
        />
      </div>
      <div className="mb-6 grid gap-4 md:grid-cols-2">
        <FormField
          label="Search payments"
          placeholder="Order number or customer"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <SelectField
          label="Payment status"
          value={status}
          onChange={(event) => setStatus(event.target.value)}
        >
          <option value="unpaid">Awaiting payment</option>
          <option value="paid">Cash paid</option>
          <option value="all">All payments</option>
        </SelectField>
      </div>
      {visible.length ? (
        <div className="grid gap-5 xl:grid-cols-2">
          {visible.map((order) => (
            <div key={order.id} className="space-y-3">
              <OrderPreviewCard order={order} />
              <Link
                className="btn btn-primary"
                to={`/preview/cashier/orders/${order.id}`}
              >
                {order.payment.status === 'unpaid'
                  ? 'Record cash payment'
                  : 'Review payment'}
              </Link>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          title="No matching payments"
          description="Adjust the search or payment status."
        />
      )}
    </>
  );
}
export function CollectionScreen() {
  const [search, setSearch] = useState('');
  const [feedback, setFeedback] = useState('');
  const { orders, updateOrder } = usePreviewData();
  const visible = orders.filter(
    (order) =>
      order.payment.status === 'paid' &&
      order.preparation === 'ready' &&
      `${order.id} ${order.customerName}`
        .toLowerCase()
        .includes(search.toLowerCase()),
  );
  return (
    <>
      <PageHeader
        title="Ready for collection"
        description="Only paid, ready orders appear here."
      />
      {feedback && (
        <div className="mb-5">
          <InlineAlert tone="success">{feedback}</InlineAlert>
        </div>
      )}
      <div className="mb-6 max-w-md">
        <FormField
          label="Search collections"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </div>
      {visible.length ? (
        <div className="grid gap-5 xl:grid-cols-2">
          {visible.map((order) => (
            <div key={order.id} className="space-y-3">
              <OrderPreviewCard order={order} />
              <Button
                onClick={() => {
                  updateOrder(order.id, { preparation: 'collected' });
                  setFeedback(
                    `Order ${order.id} marked as collected. The customer status is updated.`,
                  );
                }}
              >
                Mark as collected
              </Button>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          title="Nothing ready for collection"
          description="No paid, ready orders match."
        />
      )}
    </>
  );
}
export function KitchenDraft({ order }: { order: OrderSummaryView }) {
  const [cook, setCook] = useState(order.assignment?.cookId ?? '');
  const [feedback, setFeedback] = useState('');
  const { users, updateOrder } = usePreviewData();
  if (
    order.payment.status !== 'paid' ||
    order.preparation === 'awaiting-payment'
  )
    return (
      <Card>
        <InlineAlert>
          Payment must be confirmed before this order enters the kitchen. No
          assignment or preparation actions are available.
        </InlineAlert>
      </Card>
    );
  if (order.preparation === 'collected')
    return (
      <Card>
        <p>This order has already been collected.</p>
      </Card>
    );
  return (
    <Card>
      <h2 className="mb-4 text-lg font-semibold">Kitchen actions</h2>
      <SelectField
        label="Assign cook (draft)"
        value={cook}
        onChange={(event) => setCook(event.target.value)}
      >
        <option value="">Choose a cook</option>
        {users
          .filter((person) => person.role === 'cook')
          .map((person) => (
            <option key={person.id} value={person.id}>
              {person.name}
            </option>
          ))}
      </SelectField>
      <p className="my-4 text-sm text-slate-500">
        {cook
          ? 'Draft selection only. The saved assignment has not changed.'
          : 'Choose a cook to draft an assignment.'}
      </p>
      <div className="space-y-5">
        <BlockedAction
          label="Save assignment"
          reason="Assignment is not connected."
        />
        {order.preparation === 'queued' && (
          <Button
            onClick={() => {
              updateOrder(order.id, { preparation: 'preparing' });
              setFeedback(`Order ${order.id} moved to Preparing.`);
            }}
          >
            Start preparation
          </Button>
        )}
        {order.preparation === 'preparing' && (
          <Button
            onClick={() => {
              updateOrder(order.id, { preparation: 'ready' });
              setFeedback(`Order ${order.id} marked ready for collection.`);
            }}
          >
            Mark ready for collection
          </Button>
        )}
        {order.preparation === 'ready' && (
          <Badge tone="success">Ready for cashier collection</Badge>
        )}
        {feedback && <InlineAlert tone="success">{feedback}</InlineAlert>}
      </div>
    </Card>
  );
}
export function KitchenScreen() {
  const [cook, setCook] = useState('all');
  const [search, setSearch] = useState('');
  const [feedback, setFeedback] = useState('');
  const { orders, users, updateOrder } = usePreviewData();
  const eligible = kitchenOrders(orders).filter(
    (order) =>
      (cook === 'all' ||
        (cook === 'unassigned'
          ? !order.assignment
          : order.assignment?.cookId === cook)) &&
      `${order.id} ${order.customerName}`
        .toLowerCase()
        .includes(search.toLowerCase()),
  );
  return (
    <>
      <PageHeader
        title="Kitchen queue"
        description="Paid orders, from first preparation to ready for collection."
      />
      {feedback && (
        <div className="mb-5">
          <InlineAlert tone="success">{feedback}</InlineAlert>
        </div>
      )}
      <div className="mb-6 grid gap-4 md:grid-cols-2">
        <FormField
          label="Search kitchen orders"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <SelectField
          label="Assigned cook"
          value={cook}
          onChange={(event) => setCook(event.target.value)}
        >
          <option value="all">All cooks</option>
          <option value="unassigned">Unassigned</option>
          {users
            .filter((person) => person.role === 'cook')
            .map((person) => (
              <option key={person.id} value={person.id}>
                {person.name}
              </option>
            ))}
        </SelectField>
      </div>
      {!eligible.length ? (
        <EmptyState
          title="No kitchen orders match"
          description="Only paid orders are eligible. Try a different filter."
        />
      ) : (
        <div className="grid gap-5 xl:grid-cols-3">
          {(['queued', 'preparing', 'ready'] as const).map((status) => (
            <section
              key={status}
              aria-label={preparationLabels[status]}
              className="min-w-0 rounded-2xl bg-slate-100 p-3"
            >
              <h2 className="mb-4 flex justify-between px-2 font-semibold">
                {preparationLabels[status]}{' '}
                <span>
                  {
                    eligible.filter((order) => order.preparation === status)
                      .length
                  }
                </span>
              </h2>
              <div className="space-y-4">
                {eligible
                  .filter((order) => order.preparation === status)
                  .map((order) => (
                    <div key={order.id} className="space-y-3">
                      <OrderPreviewCard order={order} />
                      {status === 'queued' && (
                        <Button
                          onClick={() => {
                            updateOrder(order.id, {
                              preparation: 'preparing',
                            });
                            setFeedback(
                              `Order ${order.id} moved to Preparing.`,
                            );
                          }}
                        >
                          Start preparation
                        </Button>
                      )}
                      {status === 'preparing' && (
                        <Button
                          onClick={() => {
                            updateOrder(order.id, { preparation: 'ready' });
                            setFeedback(
                              `Order ${order.id} marked ready for collection.`,
                            );
                          }}
                        >
                          Mark ready for collection
                        </Button>
                      )}
                    </div>
                  ))}
                {!eligible.some((order) => order.preparation === status) && (
                  <p className="p-3 text-sm text-slate-500">
                    No orders in this column.
                  </p>
                )}
              </div>
            </section>
          ))}
        </div>
      )}
    </>
  );
}
export function WorkloadScreen() {
  const { orders, users } = usePreviewData();
  const active = kitchenOrders(orders);
  return (
    <>
      <PageHeader
        title="Cook workload"
        description="Assignments from paid orders. Unpaid orders are excluded."
      />
      <div className="grid gap-6 xl:grid-cols-2">
        {users
          .filter((person) => person.role === 'cook')
          .map((person) => {
            const assigned = active.filter(
              (order) => order.assignment?.cookId === person.id,
            );
            return (
              <section key={person.id}>
                <Card>
                  <h2 className="text-xl font-semibold">{person.name}</h2>
                  <p className="mt-2 text-sm text-slate-500">
                    {assigned.length} active assignment(s)
                  </p>
                </Card>
                <div className="mt-4 space-y-4">
                  {assigned.length ? (
                    assigned.map((order) => (
                      <OrderPreviewCard key={order.id} order={order} />
                    ))
                  ) : (
                    <EmptyState
                      title="No active assignments"
                      description="This cook has no assigned work."
                    />
                  )}
                </div>
              </section>
            );
          })}
      </div>
    </>
  );
}
