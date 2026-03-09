import { Navigate, useLocation, Outlet } from 'react-router';
import { useAuth } from '../contexts/AuthContext';
import { ShieldAlert } from 'lucide-react';
import { useState, useEffect } from 'react';

/**
 * Wraps admin-only routes.
 * - Unauthenticated → /login
 * - Authenticated but role !== 'admin' → show flash message then redirect to /
 */
export function RequireAdmin() {
  const { isAuthenticated, isAdmin } = useAuth();
  const location = useLocation();
  const [show, setShow] = useState(true);

  useEffect(() => {
    if (isAuthenticated && !isAdmin) {
      const t = setTimeout(() => setShow(false), 2200);
      return () => clearTimeout(t);
    }
  }, [isAuthenticated, isAdmin]);

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (!isAdmin) {
    if (!show) return <Navigate to="/" replace />;
    return (
      <div className="flex-1 flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-4 text-center px-6">
          <div className="w-16 h-16 rounded-2xl bg-red-50 border border-red-100 flex items-center justify-center">
            <ShieldAlert className="w-8 h-8 text-red-500" />
          </div>
          <div>
            <h2 className="font-semibold text-slate-800 mb-1">Không có quyền truy cập</h2>
            <p className="text-sm text-slate-500">
              Chức năng này chỉ dành cho <span className="font-medium text-indigo-600">Admin</span>.
            </p>
            <p className="text-xs text-slate-400 mt-2">Đang chuyển hướng về Dashboard...</p>
          </div>
        </div>
      </div>
    );
  }

  return <Outlet />;
}
