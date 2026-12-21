import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Badge, Card, PageHeader } from '../components/ui';
import {
  EmptyState,
  InlineAlert,
  Spinner,
  UnavailableState,
} from '../components/feedback';
import type { SessionView } from '../types/screens';
import { customer, staff } from './fixtures';
import { usePreview, workspaceLabels } from './state';
import { BlockedAction, SelectField } from './components';

export function IdentityScreen() {
  const { workspace } = usePreview();
  const [status, setStatus] = useState<SessionView['state']>('authenticated');
  const user =
    workspace === 'customer'
      ? customer
      : staff.find(
          (person) =>
            person.role === (workspace === 'kitchen' ? 'cook' : workspace),
        )!;
  const session: SessionView =
    status === 'authenticated' ? { state: status, user } : { state: status };
  return (
    <>
      <PageHeader
        title="Account & session states"
        description="Review how each account state will appear. This does not sign anyone in or change permissions."
      />
      <div className="mb-6 max-w-sm">
        <SelectField
          label="Session state"
          value={status}
          onChange={(event) =>
            setStatus(event.target.value as SessionView['state'])
          }
        >
          <option value="authenticated">Signed in (sample)</option>
          <option value="signed-out">Signed out</option>
          <option value="checking">Checking session</option>
          <option value="expired">Session expired</option>
          <option value="forbidden">Access denied</option>
        </SelectField>
      </div>
      {session.state === 'checking' && (
        <Card>
          <Spinner label="Checking your session… (preview)" />
        </Card>
      )}
      {session.state === 'signed-out' && (
        <EmptyState
          title="You're signed out"
          description="A real session is not connected in this preview."
        />
      )}
      {session.state === 'expired' && (
        <InlineAlert tone="error">
          Your session has expired. In the connected app you will be asked to
          sign in again. No session was changed here.
        </InlineAlert>
      )}
      {session.state === 'forbidden' && (
        <UnavailableState
          title="You don't have access"
          description="A verified staff role is required for this workspace. This is a sample access-denied screen."
        />
      )}
      {session.state === 'authenticated' && (
        <Card>
          <Badge>Sample {workspaceLabels[workspace]} account</Badge>
          <h2 className="mt-5 text-xl font-semibold">{session.user.name}</h2>
          <p className="mt-2 break-words text-slate-600">
            {session.user.email}
          </p>
          <p className="mt-4 text-sm text-slate-500">
            This identity is a fixture, not a verified session.
          </p>
          <div className="mt-6">
            <BlockedAction
              label="Restore verified session"
              reason="Session restoration and server-verified roles are not connected yet."
            />
          </div>
        </Card>
      )}
    </>
  );
}
export function NotificationsScreen() {
  const { workspace, notifications, markRead } = usePreview();
  const [filter, setFilter] = useState('all');
  const [connection, setConnection] = useState('unavailable');
  const visible = notifications.filter(
    (item) => filter === 'all' || !item.isRead,
  );
  return (
    <>
      <PageHeader
        title="Notifications"
        description="Sample updates from the cafeteria. Read state is local to this preview."
      />
      <div className="mb-5 grid gap-4 md:grid-cols-2">
        <SelectField
          label="Show notifications"
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
        >
          <option value="all">All notifications</option>
          <option value="unread">Unread only</option>
        </SelectField>
        <SelectField
          label="Connection display"
          value={connection}
          onChange={(event) => setConnection(event.target.value)}
        >
          <option value="unavailable">Unavailable</option>
          <option value="disconnected">Disconnected</option>
          <option value="reconnecting">Reconnecting</option>
        </SelectField>
      </div>
      <InlineAlert>
        {connection === 'reconnecting'
          ? 'Preview: reconnecting… No connection attempt is being made.'
          : connection === 'disconnected'
            ? 'Preview: connection lost. Sample updates remain available.'
            : 'Live updates are not connected. No emails or SMS are sent.'}
      </InlineAlert>
      <div className="mt-6 space-y-4">
        {!visible.length ? (
          <EmptyState
            title="You're all caught up"
            description="There are no unread sample notifications."
          />
        ) : (
          visible.map((item) => (
            <Card key={item.id}>
              <div className="flex flex-wrap justify-between gap-3">
                <Badge tone={item.isRead ? 'neutral' : 'warning'}>
                  {item.isRead ? 'Read' : 'Unread'}
                </Badge>
                <span className="text-xs text-slate-500">
                  {new Date(item.createdAt).toLocaleString('en-KE', {
                    timeZone: 'Africa/Nairobi',
                  })}
                </span>
              </div>
              <p className="my-4">{item.message}</p>
              <div className="flex flex-wrap gap-3">
                <Link
                  className="btn btn-secondary"
                  to={`/preview/${workspace}/orders/${item.orderId}`}
                >
                  View sample order
                </Link>
                <button
                  className="btn btn-secondary"
                  disabled={item.isRead}
                  onClick={() => markRead(item.id)}
                >
                  Mark as read
                </button>
              </div>
            </Card>
          ))
        )}
      </div>
    </>
  );
}
