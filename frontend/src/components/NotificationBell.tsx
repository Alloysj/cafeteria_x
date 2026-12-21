import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from './ui';
import { Drawer } from './Drawer';
import { EmptyState } from './feedback';
export type Notification = {
  id: string;
  message: string;
  isRead: boolean;
  href?: string;
};
export default function NotificationBell({
  notifications,
  markAsRead,
}: {
  notifications: Notification[];
  markAsRead: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const count = notifications.filter((item) => !item.isRead).length;
  return (
    <>
      <Button
        variant="secondary"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
      >
        Notifications ({count})
      </Button>
      <Drawer open={open} onClose={() => setOpen(false)} title="Notifications">
        {notifications.length ? (
          <ul className="space-y-3">
            {notifications.map((item) => (
              <li key={item.id}>
                {item.href && (
                  <Link
                    className="mb-2 block text-sm font-semibold text-blue-700"
                    to={item.href}
                    onClick={() => setOpen(false)}
                  >
                    View related order
                  </Link>
                )}
                <Button
                  variant="secondary"
                  className="w-full justify-start text-left"
                  onClick={() => markAsRead(item.id)}
                  disabled={item.isRead}
                >
                  {item.message}
                  {!item.isRead && (
                    <span className="sr-only"> — mark as read</span>
                  )}
                </Button>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState
            title="You're all caught up"
            description="New notifications will appear here."
          />
        )}
      </Drawer>
    </>
  );
}
