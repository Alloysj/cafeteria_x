import { Link, NavLink } from 'react-router-dom';
import type { Role } from '../context/auth-state';
import useAuth from '../hooks/useAuth';
import { Drawer } from './Drawer';
import { Button } from './ui';

type NavigationItem = { label: string; to: string };
const navigation: Record<Role | 'public', NavigationItem[]> = {
  public: [{ label: 'Menu', to: '/cafeteria' }],
  customer: [
    { label: 'Menu', to: '/cafeteria' },
    { label: 'Your order', to: '/orders/new' },
    { label: 'Order history', to: '/orders/history' },
  ],
  cashier: [
    { label: 'Workspace', to: '/staff' },
    { label: 'Orders', to: '/staff/orders' },
  ],
  cook: [
    { label: 'Workspace', to: '/staff' },
    { label: 'Orders', to: '/staff/orders' },
  ],
  admin: [
    { label: 'Overview', to: '/admin' },
    { label: 'Orders', to: '/staff/orders' },
  ],
};
export function Brand() {
  return (
    <Link
      to="/"
      aria-label="CafeteriaX home"
      className="inline-flex min-h-11 shrink-0 items-center"
    >
      <picture>
        <source
          media="(max-width: 480px)"
          srcSet="/brand/cafeteriaX-mark.svg"
        />
        <img
          src="/brand/cafeteriaX-logo-mono.svg"
          alt="CafeteriaX"
          className="h-11 w-auto max-w-[min(11rem,55vw)] object-contain"
        />
      </picture>
    </Link>
  );
}
export function NavigationLinks({
  onNavigate,
  vertical = false,
}: {
  onNavigate?: () => void;
  vertical?: boolean;
}) {
  const { user } = useAuth();
  const group = user ? (user.role ?? 'customer') : 'public';
  return (
    <div className={vertical ? 'space-y-2' : 'flex items-center gap-1'}>
      {navigation[group].map((item) => (
        <NavLink
          end
          key={item.to}
          to={item.to}
          onClick={onNavigate}
          className="nav-link"
        >
          {item.label}
        </NavLink>
      ))}
    </div>
  );
}
export function AccountLinks({ onNavigate }: { onNavigate?: () => void }) {
  const { user, logout } = useAuth();
  return user ? (
    <Button
      variant="secondary"
      onClick={() => {
        logout();
        onNavigate?.();
      }}
    >
      Log out
    </Button>
  ) : (
    <>
      <Link className="btn btn-secondary" to="/login" onClick={onNavigate}>
        Log in
      </Link>
      <Link className="btn btn-primary" to="/register" onClick={onNavigate}>
        Sign up
      </Link>
    </>
  );
}
export function MobileNavigation({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  return (
    <Drawer open={open} onClose={onClose} title="Navigation">
      <nav aria-label="Mobile navigation">
        <NavigationLinks vertical onNavigate={onClose} />
        <div className="mt-6 flex flex-wrap gap-3 border-t border-slate-200 pt-6">
          <AccountLinks onNavigate={onClose} />
        </div>
      </nav>
    </Drawer>
  );
}
