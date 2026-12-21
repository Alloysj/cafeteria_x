import { Link, useParams } from 'react-router-dom';
import { useOrder, usePayment } from '../../hooks/useOrders';
import { PageHeader, Card } from '../../components/ui';
import {
  EmptyState,
  ErrorState,
  Skeleton,
  Spinner,
  UnavailableState,
} from '../../components/feedback';
import { formatMoney } from '../../utils/money';
export default function PayOrder() {
  const { id } = useParams();
  const orderId = Number(id);
  const order = useOrder(orderId);
  const payment = usePayment(orderId, !!order.data);
  if (order.data === undefined && !order.error) return <Skeleton />;
  if (!order.data && order.error)
    return <ErrorState message={order.error.message} retry={order.retry} />;
  if (!order.data)
    return (
      <EmptyState
        title="Order not found"
        description="Check the order number and try again."
      />
    );
  return (
    <>
      <PageHeader title={`Payment for order #${orderId}`} />
      <div className="space-y-5">
        {order.error && (
          <ErrorState message={order.error.message} retry={order.retry} />
        )}
        <Card>
          <p className="text-xl font-semibold">
            {formatMoney(order.data.totalAmount)}
          </p>
          {payment.status === 'loading' && (
            <Spinner label="Checking payment…" />
          )}
          {payment.error && (
            <ErrorState message={payment.error.message} retry={payment.retry} />
          )}
          {payment.status === 'success' && (
            <p className="mt-3">
              {payment.data
                ? `Recorded status: ${payment.data.status}`
                : 'No payment recorded.'}
            </p>
          )}
        </Card>
        <UnavailableState
          title="Online payment is not available yet"
          description="Please arrange payment with the cashier. This page does not collect or simulate a payment."
        />
        <Link className="btn btn-secondary" to={`/orders/${orderId}/summary`}>
          Back to order
        </Link>
      </div>
    </>
  );
}
