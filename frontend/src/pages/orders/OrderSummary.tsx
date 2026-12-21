import { Link, useParams } from 'react-router-dom';
import { useOrder, usePayment } from '../../hooks/useOrders';
import { PageHeader, Card, Badge } from '../../components/ui';
import {
  EmptyState,
  ErrorState,
  Skeleton,
  Spinner,
} from '../../components/feedback';
import { formatMoney } from '../../utils/money';
export default function OrderSummary() {
  const { id } = useParams();
  const orderId = Number(id);
  const order = useOrder(orderId);
  const payment = usePayment(orderId, !!order.data);
  if (
    order.data === undefined &&
    (order.status === 'loading' || order.status === 'idle')
  )
    return <Skeleton />;
  if (order.data === undefined && order.error)
    return <ErrorState message={order.error.message} retry={order.retry} />;
  if (order.data === null)
    return (
      <EmptyState
        title="Order not found"
        description="Check the order number and try again."
        action={
          <Link className="btn btn-secondary" to="/orders/history">
            Order history
          </Link>
        }
      />
    );
  if (!order.data) return null;
  return (
    <>
      <PageHeader
        title={`Order #${order.data.id}`}
        description="Order details from the cafeteria."
      />
      <div className="space-y-5">
        {order.status === 'loading' && <Spinner label="Refreshing order…" />}
        {order.error && (
          <ErrorState message={order.error.message} retry={order.retry} />
        )}
        <Card>
          <Badge>{order.data.status}</Badge>
          <p className="mt-4 break-words text-lg">{order.data.item}</p>
          <p className="mt-4 text-xl font-semibold">
            {formatMoney(order.data.totalAmount)}
          </p>
        </Card>
        <Card>
          <h2 className="mb-3 font-semibold">Payment</h2>
          {payment.status === 'loading' && (
            <Spinner label="Checking payment…" />
          )}
          {payment.error && (
            <ErrorState message={payment.error.message} retry={payment.retry} />
          )}
          {payment.status === 'success' && (
            <p>
              {payment.data
                ? `Payment status: ${payment.data.status}`
                : 'No payment is recorded for this order.'}
            </p>
          )}
        </Card>
        <div className="flex flex-wrap gap-3">
          <Link className="btn btn-secondary" to={`/orders/${orderId}/pay`}>
            View payment details
          </Link>
          <Link className="btn btn-secondary" to="/orders/history">
            Order history
          </Link>
        </div>
      </div>
    </>
  );
}
