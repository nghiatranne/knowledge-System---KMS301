import { Navigate, useLocation, Outlet } from 'react-router';
import { useAuth } from '../contexts/AuthContext';
import { Layout } from './Layout';

export function ProtectedRoot() {
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return (
    <Layout>
      <Outlet />
    </Layout>
  );
}
