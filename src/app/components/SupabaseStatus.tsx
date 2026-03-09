import { useAuth } from '../contexts/AuthContext';
import { Database, Cloud, AlertCircle } from 'lucide-react';

/**
 * Display Supabase connection status
 */
export function SupabaseStatus() {
  const { isSupabaseMode } = useAuth();

  if (isSupabaseMode) {
    return (
      <div className="fixed top-4 left-4 z-50">
        <div className="bg-green-50 border border-green-300 rounded-lg shadow-md px-3 py-2 flex items-center gap-2">
          <Cloud className="w-4 h-4 text-green-600" />
          <span className="text-xs font-medium text-green-700">
            Supabase Connected
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed top-4 left-4 z-50">
      <div className="bg-yellow-50 border border-yellow-300 rounded-lg shadow-md px-3 py-2 flex items-center gap-2">
        <Database className="w-4 h-4 text-yellow-600" />
        <span className="text-xs font-medium text-yellow-700">
          LocalStorage Mode
        </span>
        <a
          href="/SUPABASE-SETUP.md"
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs text-yellow-600 hover:text-yellow-800 underline flex items-center gap-1"
        >
          <AlertCircle className="w-3 h-3" />
          Setup Supabase
        </a>
      </div>
    </div>
  );
}
