import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Badge, Button, Card, FormField, PageHeader } from '../components/ui';
import { Drawer } from '../components/Drawer';
import { EmptyState, InlineAlert } from '../components/feedback';
import type {
  AccountRole,
  AccountSummary,
  MenuItemView,
} from '../types/screens';
import { formatMoney } from '../utils/money';
import { previewDate } from './fixtures';
import {
  BlockedAction,
  OrderPreviewCard,
  SelectField,
  StatCard,
} from './components';
import { usePreviewData } from './state';
import {
  dateRange,
  orderTotalMinor,
  preparationLabels,
  salesSummary,
  validMenuDraft,
} from './selectors';

export function AdminOverview() {
  const { menu, orders, users } = usePreviewData();
  const totals = salesSummary(orders);
  return (
    <>
      <PageHeader
        title="Your cafeteria at a glance"
        description="Overview · 20–21 December 2026 · Africa/Nairobi"
      />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Paid sales"
          value={formatMoney(totals.paidSalesMinor / 100)}
          detail="Confirmed cash payments"
        />
        <StatCard
          title="Orders"
          value={totals.orders}
          detail={`${totals.paidOrders} paid orders`}
        />
        <StatCard
          title="In preparation"
          value={totals.preparing}
          detail="Paid orders only"
        />
        <StatCard
          title="Ready to collect"
          value={totals.ready}
          detail="Paid orders only"
        />
      </div>
      <div className="mt-8 grid gap-5 md:grid-cols-3">
        {[
          [
            'menu',
            'Menu management',
            `${menu.filter((item) => item.available).length} of ${menu.length} dishes available`,
          ],
          [
            'staff',
            'Team & roles',
            `${users.filter((user) => user.role !== 'customer').length} staff accounts`,
          ],
          ['reports', 'Sales & orders', 'Explore dates and payment totals'],
        ].map(([path, title, description]) => (
          <Card key={path}>
            <h2 className="text-lg font-semibold">{title}</h2>
            <p className="mb-5 mt-3 text-sm text-slate-600">{description}</p>
            <Link className="btn btn-secondary" to={`/preview/admin/${path}`}>
              Open {title.toLowerCase()}
            </Link>
          </Card>
        ))}
      </div>
      <Card className="mt-6">
        <h2 className="mb-5 text-lg font-semibold">Order progress</h2>
        <dl className="grid gap-4 md:grid-cols-3">
          {Object.entries(preparationLabels).map(([value, label]) => (
            <div
              key={value}
              className="flex items-center justify-between rounded-xl bg-slate-50 p-4"
            >
              <dt className="text-sm text-slate-600">{label}</dt>
              <dd className="font-semibold">
                {orders.filter((order) => order.preparation === value).length}
              </dd>
            </div>
          ))}
        </dl>
      </Card>
      <div className="mt-6 grid gap-5 xl:grid-cols-2">
        <section>
          <h2 className="mb-4 text-lg font-semibold">Recent orders</h2>
          <div className="space-y-4">
            {[...orders]
              .sort(
                (left, right) =>
                  Date.parse(right.createdAt) - Date.parse(left.createdAt),
              )
              .slice(0, 3)
              .map((order) => (
                <OrderPreviewCard key={order.id} order={order} />
              ))}
          </div>
        </section>
        <Card>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold">Menu snapshot</h2>
              <p className="mt-2 text-sm text-slate-600">
                {menu.filter((item) => item.available).length} of {menu.length}{' '}
                items available to order
              </p>
            </div>
            <Link
              className="font-semibold text-blue-700"
              to="/preview/admin/menu"
            >
              Manage menu
            </Link>
          </div>
          <ul className="mt-4 divide-y divide-slate-200">
            {menu.map((item) => (
              <li
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3"
              >
                <div>
                  <p className="font-medium">{item.name}</p>
                  <p className="text-sm text-slate-500">{item.category}</p>
                </div>
                <Badge tone={item.available ? 'success' : 'warning'}>
                  {item.available ? 'Available' : 'Unavailable'}
                </Badge>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </>
  );
}
function MenuEditor({
  item,
  onClose,
}: {
  item: MenuItemView | 'new';
  onClose: () => void;
}) {
  const [name, setName] = useState(item === 'new' ? '' : item.name);
  const [description, setDescription] = useState(
    item === 'new' ? '' : item.description,
  );
  const [category, setCategory] = useState(
    item === 'new' ? 'Lunch' : item.category,
  );
  const [price, setPrice] = useState(
    item === 'new' ? '' : String(item.priceMinor / 100),
  );
  const [available, setAvailable] = useState(item === 'new' || item.available);
  const [checked, setChecked] = useState(false);
  const valid = validMenuDraft(name, price);
  const check = (event: FormEvent) => {
    event.preventDefault();
    setChecked(true);
  };
  return (
    <Drawer
      open
      title={item === 'new' ? 'New menu draft' : 'Edit menu draft'}
      onClose={onClose}
    >
      <form onSubmit={check} className="space-y-5" noValidate>
        <FormField
          label="Dish name"
          value={name}
          onChange={(event) => {
            setName(event.target.value);
            setChecked(false);
          }}
          error={checked && !name.trim() ? 'Enter a dish name.' : undefined}
        />
        <FormField
          label="Description"
          value={description}
          onChange={(event) => {
            setDescription(event.target.value);
            setChecked(false);
          }}
        />
        <SelectField
          label="Category"
          value={category}
          onChange={(event) => {
            setCategory(event.target.value);
            setChecked(false);
          }}
        >
          {['Drinks', 'Lunch', 'Snacks'].map((value) => (
            <option key={value}>{value}</option>
          ))}
        </SelectField>
        <FormField
          label="Price (KES)"
          type="number"
          min="0.01"
          step="0.01"
          value={price}
          onChange={(event) => {
            setPrice(event.target.value);
            setChecked(false);
          }}
          error={
            checked && !validMenuDraft('valid', price)
              ? 'Enter a positive price with at most two decimal places.'
              : undefined
          }
        />
        <label className="flex min-h-11 items-center gap-3 text-sm font-medium">
          <input
            type="checkbox"
            checked={available}
            onChange={(event) => {
              setAvailable(event.target.checked);
              setChecked(false);
            }}
          />
          Available for ordering (draft)
        </label>
        <Button type="submit" variant="secondary">
          Check menu draft
        </Button>
        {checked && valid && (
          <InlineAlert>
            Draft is valid. The menu has not changed.
          </InlineAlert>
        )}
        <BlockedAction
          label="Save menu item"
          reason="Menu saving is not connected. Closing this form discards the draft."
        />
      </form>
    </Drawer>
  );
}
export function MenuManagement() {
  const [search, setSearch] = useState('');
  const [availability, setAvailability] = useState('all');
  const [editing, setEditing] = useState<MenuItemView | 'new' | null>(null);
  const { menu } = usePreviewData();
  const visible = menu.filter(
    (item) =>
      item.name.toLowerCase().includes(search.toLowerCase()) &&
      (availability === 'all' ||
        item.available === (availability === 'available')),
  );
  return (
    <>
      <PageHeader
        title="Menu management"
        description="Review menu prices and availability. Draft changes are never saved."
        action={
          <Button onClick={() => setEditing('new')}>New menu draft</Button>
        }
      />
      <div className="mb-6 grid gap-4 md:grid-cols-2">
        <FormField
          label="Search menu items"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <SelectField
          label="Availability"
          value={availability}
          onChange={(event) => setAvailability(event.target.value)}
        >
          <option value="all">All items</option>
          <option value="available">Available</option>
          <option value="unavailable">Unavailable</option>
        </SelectField>
      </div>
      {visible.length ? (
        <div className="grid gap-5 md:grid-cols-2">
          {visible.map((item) => (
            <Card key={item.id}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <h2 className="text-lg font-semibold">{item.name}</h2>
                <Badge tone={item.available ? 'success' : 'warning'}>
                  {item.available ? 'Available' : 'Unavailable'}
                </Badge>
              </div>
              <p className="my-3 text-sm text-slate-600">{item.description}</p>
              <p className="mb-5 font-semibold">
                {formatMoney(item.priceMinor / 100)}
              </p>
              <Button variant="secondary" onClick={() => setEditing(item)}>
                Edit {item.name}
              </Button>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState
          title="No matching menu items"
          description="Try a different search or availability filter."
        />
      )}
      {editing && (
        <MenuEditor item={editing} onClose={() => setEditing(null)} />
      )}
    </>
  );
}
function StaffEditor({
  person,
  onClose,
}: {
  person: AccountSummary | 'new';
  onClose: () => void;
}) {
  const [name, setName] = useState(person === 'new' ? '' : person.name);
  const [email, setEmail] = useState(person === 'new' ? '' : person.email);
  const [role, setRole] = useState<AccountRole>(
    person === 'new' ? 'cashier' : person.role,
  );
  const [checked, setChecked] = useState(false);
  const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const valid = !!name.trim() && validEmail;
  return (
    <Drawer open onClose={onClose} title="Staff access draft">
      <form
        className="space-y-5"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          setChecked(true);
        }}
      >
        <FormField
          label="Staff name"
          value={name}
          onChange={(event) => {
            setName(event.target.value);
            setChecked(false);
          }}
          error={checked && !name.trim() ? 'Enter a name.' : undefined}
        />
        <FormField
          label="Staff email"
          type="email"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            setChecked(false);
          }}
          error={
            checked && !validEmail ? 'Enter a valid email address.' : undefined
          }
        />
        <SelectField
          label="Role (draft)"
          value={role}
          onChange={(event) => {
            setRole(event.target.value as AccountRole);
            setChecked(false);
          }}
        >
          <option value="customer">Customer</option>
          <option value="cashier">Cashier</option>
          <option value="cook">Cook</option>
          <option value="admin">Administrator</option>
        </SelectField>
        <Button type="submit" variant="secondary">
          Check staff draft
        </Button>
        {checked && valid && (
          <InlineAlert>
            Draft is valid. No account or permissions have changed.
          </InlineAlert>
        )}
        <BlockedAction
          label="Save staff access"
          reason="Verified role management is not connected. No account is created and no invitation is sent."
        />
      </form>
    </Drawer>
  );
}
export function StaffManagement() {
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('all');
  const [editing, setEditing] = useState<AccountSummary | 'new' | null>(null);
  const { users } = usePreviewData();
  const staff = users.filter((person) => person.role !== 'customer');
  const visible = staff.filter(
    (person) =>
      (role === 'all' || person.role === role) &&
      `${person.name} ${person.email}`
        .toLowerCase()
        .includes(search.toLowerCase()),
  );
  return (
    <>
      <PageHeader
        title="Team & roles"
        description="Review staff accounts. Role changes are drafts and do not change access."
        action={
          <Button onClick={() => setEditing('new')}>New staff draft</Button>
        }
      />
      <div className="mb-6 grid gap-4 md:grid-cols-2">
        <FormField
          label="Search staff"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <SelectField
          label="Staff role"
          value={role}
          onChange={(event) => setRole(event.target.value)}
        >
          <option value="all">All roles</option>
          <option value="cashier">Cashier</option>
          <option value="cook">Cook</option>
          <option value="admin">Administrator</option>
        </SelectField>
      </div>
      {visible.length ? (
        <div className="grid gap-5 md:grid-cols-2">
          {visible.map((person) => (
            <Card key={person.id}>
              <Badge>{person.role}</Badge>
              <h2 className="mt-4 text-lg font-semibold">{person.name}</h2>
              <p className="mb-5 mt-2 break-words text-sm text-slate-600">
                {person.email}
              </p>
              <Button variant="secondary" onClick={() => setEditing(person)}>
                Edit access for {person.name}
              </Button>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState
          title="No staff match"
          description="Try another search or role."
        />
      )}
      {editing && (
        <StaffEditor person={editing} onClose={() => setEditing(null)} />
      )}
    </>
  );
}
export function ReportsScreen() {
  const [from, setFrom] = useState(previewDate);
  const [to, setTo] = useState(previewDate);
  const { orders } = usePreviewData();
  const invalid = !!from && !!to && from > to;
  const visible = dateRange(orders, from, to);
  const totals = salesSummary(visible);
  return (
    <>
      <PageHeader
        title="Sales & order reports"
        description="Filtered by order date in Africa/Nairobi. Paid sales exclude unpaid orders."
      />
      <div className="mb-6 grid gap-4 md:grid-cols-2">
        <FormField
          label="Report from date"
          type="date"
          value={from}
          onChange={(event) => setFrom(event.target.value)}
        />
        <FormField
          label="Report to date"
          type="date"
          value={to}
          onChange={(event) => setTo(event.target.value)}
        />
      </div>
      {invalid ? (
        <InlineAlert tone="error">
          The end date must be on or after the start date.
        </InlineAlert>
      ) : !visible.length ? (
        <EmptyState
          title="No orders in this range"
          description="The available records cover 20–21 December 2026."
        />
      ) : (
        <>
          <div className="mb-6 grid gap-4 md:grid-cols-3">
            <StatCard
              title="Paid sales"
              value={formatMoney(totals.paidSalesMinor / 100)}
              detail="Paid cash records only"
            />
            <StatCard
              title="Orders"
              value={totals.orders}
              detail={`${totals.paidOrders} paid · ${totals.orders - totals.paidOrders} unpaid`}
            />
            <StatCard
              title="Collected"
              value={totals.collected}
              detail="Paid and collected orders"
            />
          </div>
          <Card>
            <div
              className="overflow-x-auto"
              role="region"
              aria-label="Order report table"
              tabIndex={0}
            >
              <table className="w-full min-w-[580px] text-left text-sm">
                <caption className="pb-4 text-left font-semibold">
                  Order report
                </caption>
                <thead>
                  <tr className="border-b border-slate-200">
                    {[
                      'Order',
                      'Customer',
                      'Payment',
                      'Preparation',
                      'Order total',
                    ].map((label) => (
                      <th
                        scope="col"
                        className="px-3 py-3 font-semibold"
                        key={label}
                      >
                        {label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {visible.map((order) => (
                    <tr key={order.id} className="border-b border-slate-100">
                      <th scope="row" className="px-3 py-4 font-medium">
                        <Link
                          className="text-blue-700"
                          to={`/preview/admin/orders/${order.id}`}
                        >
                          {order.id}
                        </Link>
                      </th>
                      <td className="px-3 py-4">{order.customerName}</td>
                      <td className="px-3 py-4">{order.payment.status}</td>
                      <td className="px-3 py-4">
                        {preparationLabels[order.preparation]}
                      </td>
                      <td className="px-3 py-4">
                        {formatMoney(orderTotalMinor(order) / 100)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </>
      )}
    </>
  );
}
