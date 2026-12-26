import { useState } from 'react';
import {
  Link,
  NavLink,
  Navigate,
  Outlet,
  Route,
  Routes,
  useLocation,
  useParams,
  useSearchParams,
} from 'react-router-dom';
import { CartProvider } from '../context/CartProvider';
import { useCart } from '../hooks/useCart';
import { IconButton } from '../components/ui';
import { Button } from '../components/ui';
import { Drawer } from '../components/Drawer';
import NotificationBell from '../components/NotificationBell';
import { EmptyState } from '../components/feedback';
import { PREVIEW_CART_KEY } from '../context/cart-state';
import { PreviewDataProvider } from './data-state';
import { usePreviewData } from './state';
import {
  PreviewContext,
  links,
  workspaces,
  workspaceLabels,
  type Workspace,
  type ScreenScenario,
} from './state';
import { ScreenState, SelectField } from './components';
import { IdentityScreen, NotificationsScreen } from './account';
import {
  CustomerDashboard,
  CustomerMenu,
  CustomerCheckout,
  CustomerHistory,
  OrderDetails,
  ConfirmationScreen,
  CustomerPayment,
} from './customer';
import {
  CashierScreen,
  CollectionScreen,
  KitchenScreen,
  WorkloadScreen,
} from './operations';
import {
  AdminOverview,
  MenuManagement,
  StaffManagement,
  ReportsScreen,
} from './administration';

function PreviewShell() {
  const { workspace: raw } = useParams();
  const workspace = raw as Workspace;
  const [search, setSearch] = useSearchParams();
  const [navOpen, setNavOpen] = useState(false);
  const { totalQuantity } = useCart();
  const { notifications, markRead, resetPreview } = usePreviewData();
  const location = useLocation();
  if (!workspaces.includes(workspace))
    return (
      <div className="page-container py-12">
        <EmptyState
          title="Preview not found"
          description="Choose one of the available workspaces."
          action={
            <Link className="btn btn-primary" to="/preview/customer/menu">
              Customer workspace
            </Link>
          }
        />
      </div>
    );
  const requested = search.get('state');
  const scenario: ScreenScenario = [
    'loading',
    'empty',
    'error',
    'unavailable',
  ].includes(requested ?? '')
    ? (requested as ScreenScenario)
    : 'ready';
  const setScenario = (value: ScreenScenario) => {
    const next = new URLSearchParams(search);
    if (value === 'ready') next.delete('state');
    else next.set('state', value);
    setSearch(next, { replace: true });
  };
  const resetDemo = () => {
    resetPreview();
    setScenario('ready');
  };
  const navigation = (
    <>
      <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-slate-400">
        {workspaceLabels[workspace]} workspace
      </p>
      {[
        ...links[workspace],
        { path: 'account', label: 'Account states' },
        { path: 'notifications', label: 'Notifications' },
      ].map((item) => (
        <NavLink
          end
          className="nav-link my-1"
          to={`/preview/${workspace}/${item.path}`}
          key={item.path}
          onClick={() => setNavOpen(false)}
        >
          {item.label}
        </NavLink>
      ))}
    </>
  );
  return (
    <PreviewContext.Provider
      value={{ workspace, scenario, setScenario, notifications, markRead }}
    >
      <a
        href="#preview-main"
        className="sr-only focus:not-sr-only focus:fixed focus:z-50 focus:bg-white focus:p-4"
      >
        Skip to preview content
      </a>
      <div className="min-h-screen bg-slate-50">
        <div className="bg-amber-100 px-4 py-3 text-center text-sm font-semibold text-amber-950">
          Preview — sample data; no real transactions.
        </div>
        <header className="border-b border-[#5A4232] bg-[#3B2314]">
          <div className="page-container flex flex-wrap items-center justify-between gap-3 py-4">
            <Link
              className="flex min-h-11 items-center gap-3"
              to="/preview"
              aria-label="CafeteriaX Studio home"
            >
              <img
                src="/brand/cafeteriaX-logo-reversed.svg"
                alt="CafeteriaX"
                className="h-14 w-auto max-w-[min(15rem,55vw)]"
              />
              <span className="text-sm font-medium text-[#F5EBD7]">
                Studio
              </span>
            </Link>
            <div className="flex flex-wrap items-center gap-2">
              <Link
                to="/preview/customer/checkout"
                className="btn btn-secondary"
              >
                Cart ({totalQuantity})
              </Link>
              <NotificationBell
                notifications={notifications.map((item) => ({
                  ...item,
                  href: `/preview/${workspace}/orders/${item.orderId}`,
                }))}
                markAsRead={markRead}
              />
              <Button variant="secondary" onClick={resetDemo}>
                Reset demo data
              </Button>
              <IconButton
                className="lg:hidden"
                label="Open workspace navigation"
                onClick={() => setNavOpen(true)}
              >
                ☰
              </IconButton>
            </div>
          </div>
        </header>
        <div className="page-container grid gap-4 border-b border-slate-200 py-5 md:grid-cols-[1fr_220px]">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-slate-500">
              Choose a workspace
            </p>
            <nav
              aria-label="Workspaces"
              className="flex flex-wrap gap-2"
            >
              {workspaces.map((item) => (
                <Link
                  className={`btn ${workspace === item ? 'btn-primary' : 'btn-secondary'}`}
                  aria-current={workspace === item ? 'page' : undefined}
                  key={item}
                  to={`/preview/${item}/${links[item][0].path}`}
                >
                  {workspaceLabels[item]}
                </Link>
              ))}
            </nav>
          </div>
          <SelectField
            label="Screen state"
            value={scenario}
            onChange={(event) =>
              setScenario(event.target.value as ScreenScenario)
            }
          >
            <option value="ready">Populated</option>
            <option value="loading">Loading</option>
            <option value="empty">Empty</option>
            <option value="error">Error</option>
            <option value="unavailable">Unavailable</option>
          </SelectField>
        </div>
        <div className="page-container flex gap-8 py-8">
          <aside className="hidden w-52 shrink-0 lg:block">
            <nav aria-label="Workspace pages">{navigation}</nav>
          </aside>
          <main id="preview-main" tabIndex={-1} className="min-w-0 flex-1">
            <ScreenState>
              <Outlet key={location.pathname} />
            </ScreenState>
          </main>
        </div>
        <footer className="page-container border-t border-slate-200 py-6 text-sm text-slate-500">
          Orders and the cart are saved in this browser.{' '}
          <Link className="font-semibold text-blue-700" to="/cafeteria">
            Leave preview
          </Link>
        </footer>
      </div>
      <Drawer
        open={navOpen}
        onClose={() => setNavOpen(false)}
        title="Workspace navigation"
      >
        <nav aria-label="Mobile workspace pages">{navigation}</nav>
      </Drawer>
    </PreviewContext.Provider>
  );
}
function WorkspaceIndex() {
  const { workspace } = useParams();
  return (
    <Navigate
      to={links[workspace as Workspace]?.[0].path ?? '/preview'}
      replace
    />
  );
}
function PreviewMissing() {
  return (
    <EmptyState
      title="Screen not found"
      description="Choose a page from the navigation."
    />
  );
}
export default function PreviewApp() {
  return (
    <CartProvider storageKey={PREVIEW_CART_KEY}>
      <PreviewDataProvider>
        <Routes>
          <Route
            index
            element={<Navigate to="/preview/customer/dashboard" replace />}
          />
          <Route path=":workspace" element={<PreviewShell />}>
            <Route index element={<WorkspaceIndex />} />
            <Route path="account" element={<IdentityScreen />} />
            <Route path="notifications" element={<NotificationsScreen />} />
            <Route path="orders/:id" element={<OrderDetails />} />
            <Route path="confirmation/:id" element={<ConfirmationScreen />} />
            <Route path="payment/:id" element={<CustomerPayment />} />
            <Route path="dashboard" element={<CustomerDashboard />} />
            <Route path="menu" element={<WorkspaceMenu />} />
            <Route path="checkout" element={<CustomerCheckout />} />
            <Route path="history" element={<CustomerHistory />} />
            <Route path="payments" element={<CashierScreen />} />
            <Route path="collection" element={<CollectionScreen />} />
            <Route path="queue" element={<KitchenScreen />} />
            <Route path="workload" element={<WorkloadScreen />} />
            <Route path="overview" element={<AdminOverview />} />
            <Route path="staff" element={<StaffManagement />} />
            <Route path="reports" element={<ReportsScreen />} />
            <Route path="*" element={<PreviewMissing />} />
          </Route>
        </Routes>
      </PreviewDataProvider>
    </CartProvider>
  );
}
function WorkspaceMenu() {
  const { workspace } = useParams();
  return workspace === 'admin' ? <MenuManagement /> : <CustomerMenu />;
}
