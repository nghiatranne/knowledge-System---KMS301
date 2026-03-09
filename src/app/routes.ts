import { createBrowserRouter } from 'react-router';
import { AppRoot }      from './components/AppRoot';
import { ProtectedRoot } from './components/ProtectedRoot';
import { RequireAdmin }  from './components/RequireAdmin';
import { Dashboard }     from './pages/Dashboard';
import { Repository }    from './pages/Repository';
import { ItemDetail }    from './pages/ItemDetail';
import { NewItem }       from './pages/NewItem';
import { Login }         from './pages/Login';
import { Register }      from './pages/Register';
import { ForgotPassword } from './pages/ForgotPassword';
import { ResetPassword } from './pages/ResetPassword';

export const router = createBrowserRouter([
  {
    // Pathless layout route — provides AuthProvider to all routes
    Component: AppRoot,
    children: [
      { path: '/login', Component: Login },
      { path: '/register', Component: Register },
      { path: '/forgot-password', Component: ForgotPassword },
      { path: '/reset-password', Component: ResetPassword },
      {
        path: '/',
        Component: ProtectedRoot,          // requires authentication
        children: [
          { index: true,          Component: Dashboard  },
          { path: 'repository',   Component: Repository },
          { path: 'item/:id',     Component: ItemDetail },

          // ── Admin-only routes ──────────────────────────────────────────
          {
            Component: RequireAdmin,        // requires role === 'admin'
            children: [
              { path: 'new',       Component: NewItem },
              { path: 'edit/:id',  Component: NewItem },
            ],
          },
        ],
      },
    ],
  },
]);