import { Navigate, Outlet } from 'react-router-dom';
import { Spinner } from '../components/feedback';
import useAuth from '../hooks/useAuth';
import type { Role } from '../context/auth-state';
// Presentation guard only. Backend authentication/authorization is a separate stage.
export default function PrivateRoute({
  allowedRoles,
}: {
  allowedRoles?: Role[];
}) {
  const { user, isLoading } = useAuth();
  if (isLoading) return <Spinner label="Checking your session…" />;
  if (!user) return <Navigate to="/login" replace />;
  if (allowedRoles && (!user.role || !allowedRoles.includes(user.role)))
    return <Navigate to="/not-authorized" replace />;
  return <Outlet />;
}
