/**
 * Navigation guard for pages that require a signed-in user.
 * Unauthenticated visitors are redirected to /login, and we remember the page
 * they wanted (including its filters, e.g. /explore?mood=fun) to send them back after logging in.
 */
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import PageLoader from '../common/PageLoader';

function ProtectedRoute() {
  const { user, authLoading } = useAuth();
  const location = useLocation();

  if (authLoading) return <PageLoader message="Checking your session..." />;

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  }

  return <Outlet />;
}

export default ProtectedRoute;
