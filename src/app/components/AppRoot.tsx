import { Outlet } from 'react-router';
import { AuthProvider } from '../contexts/AuthContext';
import { Toaster } from 'sonner';
// import { DevResetTokenHelper } from './DevResetTokenHelper';

/**
 * Top-level layout route — no path, wraps every route.
 * Placing AuthProvider here (inside the router tree) ensures all
 * child routes rendered by React Router Data mode can access useAuth().
 */
export function AppRoot() {
  return (
    <AuthProvider>
      <Outlet />
      <Toaster
        position="top-right"
        richColors
        closeButton
        toastOptions={{
          duration: 3000,
          style: { fontFamily: 'inherit' },
        }}
      />
      {/* <DevResetTokenHelper /> */}
    </AuthProvider>
  );
}