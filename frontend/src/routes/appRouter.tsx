import { BrowserRouter, Routes, Route, Outlet } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import { CartProvider } from '../context/CartProvider';
import { lazy, Suspense } from 'react';
import { Spinner } from '../components/feedback';
import App from '../App';
import Home from '../pages/Home';
import Login from '../pages/Login';
import NotFound from '../pages/NotFound';
import AccessDenied from '../pages/AccessDenied';
import PlaceOrder from '../pages/orders/PlaceOrder';
import OrderSummary from '../pages/orders/OrderSummary';
import PayOrder from '../pages/orders/PayOrder';
import OrderHistory from '../pages/orders/OrderHistory';
import Orders from '../pages/orders/Orders';
import AdminDashboard from '../pages/dashboard/AdminDashboard';
import StaffDashboard from '../pages/dashboard/StaffDashboard';
import PrivateRoute from './privateRoute';
import {
  PublicLayout,
  CustomerLayout,
  OperationsLayout,
} from '../components/layouts';
const Register = lazy(() => import('../pages/Register'));
const PreviewApp = import.meta.env.DEV
  ? lazy(() => import('../preview/PreviewApp'))
  : null;
function LiveProviders() {
  return (
    <CartProvider>
      <AuthProvider>
        <Outlet />
      </AuthProvider>
    </CartProvider>
  );
}
export function AppRoutes() {
  return (
    <Routes>
      {import.meta.env.DEV && PreviewApp && (
        <Route
          path="/preview/*"
          element={
            <Suspense fallback={<Spinner label="Loading screen previews…" />}>
              <PreviewApp />
            </Suspense>
          }
        />
      )}
      <Route element={<LiveProviders />}>
        <Route element={<PublicLayout />}>
          <Route index element={<App />} />
          <Route path="/login" element={<Login />} />
          <Route
            path="/register"
            element={
              <Suspense fallback={<Spinner label="Loading registration…" />}>
                <Register />
              </Suspense>
            }
          />
          <Route path="/not-authorized" element={<AccessDenied />} />
          <Route path="*" element={<NotFound />} />
        </Route>
        <Route element={<CustomerLayout />}>
          <Route path="/cafeteria" element={<Home />} />
          <Route path="/orders/new" element={<PlaceOrder />} />
          <Route element={<PrivateRoute />}>
            <Route path="/orders/:id/summary" element={<OrderSummary />} />
            <Route path="/orders/:id/pay" element={<PayOrder />} />
            <Route path="/orders/history" element={<OrderHistory />} />
          </Route>
        </Route>
        <Route element={<OperationsLayout />}>
          <Route element={<PrivateRoute allowedRoles={['admin']} />}>
            <Route path="/admin" element={<AdminDashboard />} />
          </Route>
          <Route
            element={
              <PrivateRoute allowedRoles={['cashier', 'cook', 'admin']} />
            }
          >
            <Route path="/staff" element={<StaffDashboard />} />
            <Route path="/staff/orders" element={<Orders />} />
          </Route>
        </Route>
      </Route>
    </Routes>
  );
}
export default function AppRouter() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}
