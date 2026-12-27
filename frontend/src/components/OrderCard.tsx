import type { Order } from '../types/api';
import { Badge, Card } from './ui';
import { formatMoney } from '../utils/money';
export default function OrderCard({ order }: { order: Order }) {
  return (
    <Card>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-semibold">Order #{order.id}</h2>
        <Badge>{order.status}</Badge>
      </div>
      <p className="mt-4 break-words text-slate-600">{order.item}</p>
      <p className="mt-3 font-semibold">{formatMoney(order.totalAmount)}</p>
      <p className="mt-2 text-sm text-slate-500">
        <time dateTime={order.createdAt}>
          {new Date(order.createdAt).toLocaleString()}
        </time>
      </p>
    </Card>
  );
}
