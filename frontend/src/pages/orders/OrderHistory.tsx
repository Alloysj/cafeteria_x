import { Link } from 'react-router-dom';
import { EmptyState, ErrorState, Skeleton } from '../../components/feedback';
import OrderCard from '../../components/OrderCard';
import { PageHeader } from '../../components/ui';
import useAuth from '../../hooks/useAuth';
import { useOrders } from '../../hooks/useOrders';

export default function OrderHistory() {
  const { user } = useAuth();
  const isDemo = user?.isDemo === true;
  const orders = useOrders(!!user && !isDemo);

  return (
    <>
      <PageHeader
        title="Your order history"
        description="Review your past orders and their current status."
      />
      {isDemo ? (
        <EmptyState
          title="No orders found"
          description="Orders placed through the live ordering service will appear here."
          action={
            <Link className="btn btn-secondary" to="/cafeteria">
              Browse menu
            </Link>
          }
        />
      ) : orders.status === 'loading' || orders.status === 'idle' ? (
        <Skeleton />
      ) : orders.status === 'error' ? (
        <ErrorState
          message={orders.error?.message ?? 'Unable to load your orders.'}
          retry={orders.retry}
        />
      ) : orders.data?.length ? (
        <div className="grid gap-4 md:grid-cols-2">
          {orders.data.map((order) => (
            <div key={order.id} className="space-y-3">
              <OrderCard order={order} />
              <Link
                className="btn btn-secondary inline-flex"
                to={`/orders/${order.id}/summary`}
              >
                View order details
              </Link>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          title="No orders found"
          description="When you place an order, it will appear here."
          action={
            <Link className="btn btn-secondary" to="/cafeteria">
              Browse menu
            </Link>
          }
        />
      )}
    </>
  );
}
