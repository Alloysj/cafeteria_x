import {
  useId,
  type PropsWithChildren,
  type SelectHTMLAttributes,
} from 'react';
import { Link } from 'react-router-dom';
import { Badge, Button, Card } from '../components/ui';
import {
  EmptyState,
  ErrorState,
  Skeleton,
  UnavailableState,
} from '../components/feedback';
import type { OrderSummaryView } from '../types/screens';
import { formatMoney } from '../utils/money';
import { orderTotalMinor, preparationLabels } from './selectors';
import { usePreview } from './state';

export function SelectField({
  label,
  children,
  ...props
}: PropsWithChildren<
  SelectHTMLAttributes<HTMLSelectElement> & { label: string }
>) {
  const id = useId();
  return (
    <div className="min-w-0 space-y-2">
      <label htmlFor={id} className="field-label">
        {label}
      </label>
      <select {...props} id={id} className="field-input">
        {children}
      </select>
    </div>
  );
}
export function BlockedAction({
  label,
  reason,
}: {
  label: string;
  reason: string;
}) {
  const id = useId();
  return (
    <div className="space-y-2">
      <Button disabled aria-describedby={id}>
        {label}
      </Button>
      <p id={id} className="max-w-xl text-sm leading-6 text-slate-500">
        {reason}
      </p>
    </div>
  );
}
export function ScreenState({ children }: PropsWithChildren) {
  const { scenario, setScenario } = usePreview();
  if (scenario === 'loading') return <Skeleton />;
  if (scenario === 'empty')
    return (
      <EmptyState
        title="No sample results"
        description="This is the empty-state preview. Switch to populated to review sample content."
      />
    );
  if (scenario === 'error')
    return (
      <ErrorState
        message="Sample error: this screen could not load. No service request was made."
        retry={() => setScenario('ready')}
      />
    );
  if (scenario === 'unavailable')
    return (
      <UnavailableState
        title="Feature unavailable"
        description="This capability is not connected yet. No orders, payments, or account changes can be submitted."
      />
    );
  return children;
}
export function OrderBadges({ order }: { order: OrderSummaryView }) {
  return (
    <div className="flex flex-wrap gap-2">
      <Badge tone={order.payment.status === 'paid' ? 'success' : 'warning'}>
        {order.payment.status === 'paid' ? 'Cash paid' : 'Unpaid'}
      </Badge>
      <Badge>{preparationLabels[order.preparation]}</Badge>
    </div>
  );
}
export function OrderPreviewCard({ order }: { order: OrderSummaryView }) {
  const { workspace } = usePreview();
  return (
    <Card>
      <div className="flex flex-wrap justify-between gap-3">
        <div>
          <Link
            className="text-lg font-semibold text-blue-700"
            to={`/preview/${workspace}/orders/${order.id}`}
          >
            Order {order.id}
          </Link>
          <p className="mt-1 text-sm text-slate-500">{order.customerName}</p>
        </div>
        <span className="font-semibold">
          {formatMoney(orderTotalMinor(order) / 100)}
        </span>
      </div>
      <div className="my-4">
        <OrderBadges order={order} />
      </div>
      <p className="mb-4 text-sm text-slate-600">
        {order.lines
          .map((line) => `${line.quantity} × ${line.name}`)
          .join(' · ')}
      </p>
      <p className="text-sm text-slate-500">
        {order.assignment
          ? `Cook: ${order.assignment.cookName}`
          : order.payment.status === 'unpaid'
            ? 'Payment is required before kitchen entry.'
            : 'Not yet assigned to a cook.'}
      </p>
    </Card>
  );
}
export function OrderLines({ order }: { order: OrderSummaryView }) {
  return (
    <>
      <ul className="divide-y divide-slate-200">
        {order.lines.map((line) => (
          <li
            key={line.menuItemId}
            className="flex flex-wrap justify-between gap-3 py-4"
          >
            <span>
              {line.quantity} × {line.name}
            </span>
            <span className="font-medium">
              {formatMoney((line.unitPriceMinor * line.quantity) / 100)}
            </span>
          </li>
        ))}
      </ul>
      <div className="mt-3 flex justify-between border-t border-slate-200 pt-4 font-semibold">
        <span>Total</span>
        <span>{formatMoney(orderTotalMinor(order) / 100)}</span>
      </div>
    </>
  );
}
export function OrderTimeline({ order }: { order: OrderSummaryView }) {
  const steps = [
    'Order submitted',
    'Awaiting payment',
    'Payment confirmed',
    'Kitchen queue',
    'Preparing',
    'Ready for collection',
    'Collected',
  ];
  const current = {
    'awaiting-payment': 1,
    queued: 3,
    preparing: 4,
    ready: 5,
    collected: 6,
  }[order.preparation];
  return (
    <ol aria-label="Order progress" className="space-y-4">
      {steps.map((step, index) => (
        <li
          key={step}
          aria-current={index === current ? 'step' : undefined}
          className="flex items-center gap-3"
        >
          <span
            aria-hidden="true"
            className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm ${index <= current ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-500'}`}
          >
            {index < current ? '✓' : index + 1}
          </span>
          <span
            className={
              index === current
                ? 'font-semibold text-blue-800'
                : 'text-slate-600'
            }
          >
            {step}
            <span className="sr-only">
              {index < current
                ? ', complete'
                : index === current
                  ? ', current'
                  : ', pending'}
            </span>
          </span>
        </li>
      ))}
    </ol>
  );
}
export function StatCard({
  title,
  value,
  detail,
}: {
  title: string;
  value: string | number;
  detail: string;
}) {
  return (
    <Card>
      <p className="text-sm text-slate-500">{title}</p>
      <p className="my-3 text-3xl font-bold tracking-tight">{value}</p>
      <p className="text-xs text-slate-500">{detail}</p>
    </Card>
  );
}
