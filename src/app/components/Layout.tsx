import { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import {
  BookOpen, LayoutDashboard, FileText, Lightbulb, CheckSquare,
  Plus, Menu, X, Search, ChevronRight, BookMarked, LogOut, User, ShieldCheck, Bookmark
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useBookmarks } from '../hooks/useBookmarks';
// import { SupabaseStatus } from './SupabaseStatus';

const navItems = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/repository', label: 'Tất cả mục', icon: BookOpen },
  { path: '/repository?type=template', label: 'Template Cards', icon: FileText },
  { path: '/repository?type=lesson', label: 'Lessons Learned', icon: Lightbulb },
  { path: '/repository?type=checklist', label: 'Checklists', icon: CheckSquare },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const [headerVisible, setHeaderVisible] = useState(true);
  const lastScrollY = useRef(0);
  const { user, logout, isAdmin } = useAuth();
  const { bookmarks } = useBookmarks();

  // Handle scroll to hide/show header
  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      
      // Show header when scrolling up or at top
      if (currentScrollY < lastScrollY.current || currentScrollY < 10) {
        setHeaderVisible(true);
      } 
      // Hide header when scrolling down (and not at top)
      else if (currentScrollY > lastScrollY.current && currentScrollY > 80) {
        setHeaderVisible(false);
      }
      
      lastScrollY.current = currentScrollY;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="min-h-screen flex" style={{ background: 'var(--color-bg-primary, #F8FAFC)' }}>
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-20 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 h-screen z-30 flex flex-col transition-transform duration-300
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
        style={{ width: 260, background: '#0F172A', minHeight: '100vh' }}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-5 py-5 border-b border-white/10">
          <div className="flex items-center justify-center w-9 h-9 rounded-xl" style={{ background: 'linear-gradient(135deg, #6366F1, #8B5CF6)' }}>
            <BookMarked className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="text-white text-sm font-semibold leading-tight">Lessons Learned</div>
            <div className="text-xs" style={{ color: '#94A3B8' }}>Repository Lite</div>
          </div>
          <button
            className="ml-auto lg:hidden text-white/60 hover:text-white"
            onClick={() => setSidebarOpen(false)}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = item.path === '/'
              ? location.pathname === '/' && !location.search
              : location.pathname + location.search === item.path ||
                (item.path.includes('?type=') && location.search.includes(item.path.split('?')[1]));

            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-150 group
                  ${isActive
                    ? 'text-white'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                  }`}
                style={isActive ? { background: 'linear-gradient(135deg, #6366F1, #8B5CF6)' } : {}}
              >
                <Icon className="w-4 h-4 flex-shrink-0" />
                <span className="text-sm">{item.label}</span>
                {isActive && <ChevronRight className="w-3.5 h-3.5 ml-auto opacity-70" />}
              </Link>
            );
          })}

          {/* Bookmarks link */}
          {bookmarks.length > 0 && (
            <Link
              to="/repository?bookmarks=1"
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-150
                ${location.search === '?bookmarks=1'
                  ? 'text-white'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              style={location.search === '?bookmarks=1' ? { background: 'linear-gradient(135deg, #F59E0B, #EF4444)' } : {}}
            >
              <Bookmark className="w-4 h-4 flex-shrink-0" />
              <span className="text-sm">Đã lưu</span>
              <span className="ml-auto text-xs px-1.5 py-0.5 rounded-full font-medium"
                style={{ background: 'rgba(245,158,11,0.2)', color: '#FCD34D' }}>
                {bookmarks.length}
              </span>
            </Link>
          )}
        </nav>

        {/* Add button */}
        <div className="p-4 border-t border-white/10">
          {isAdmin && (
            <Link
              to="/new"
              onClick={() => setSidebarOpen(false)}
              className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl text-sm font-medium text-white transition-all hover:opacity-90"
              style={{ background: 'linear-gradient(135deg, #6366F1, #8B5CF6)' }}
            >
              <Plus className="w-4 h-4" />
              Thêm mục mới
            </Link>
          )}
          
          {/* User info and logout */}
          {user && (
            <div className={`${isAdmin ? 'mt-3 pt-3 border-t border-white/10' : ''}`}>
              <div className="flex items-center gap-2 px-3 py-2 mb-2">
                <div className="w-8 h-8 rounded-full flex items-center justify-center"
                  style={{ background: isAdmin ? 'linear-gradient(135deg, #6366F1, #8B5CF6)' : 'linear-gradient(135deg, #0EA5E9, #06B6D4)' }}>
                  {isAdmin
                    ? <ShieldCheck className="w-4 h-4 text-white" />
                    : <User className="w-4 h-4 text-white" />
                  }
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs text-white truncate">{user.name}</span>
                    <span
                      className="flex-shrink-0 text-[10px] px-1.5 py-0.5 rounded-full font-semibold"
                      style={isAdmin
                        ? { background: 'rgba(99,102,241,0.3)', color: '#A5B4FC' }
                        : { background: 'rgba(14,165,233,0.3)', color: '#7DD3FC' }
                      }
                    >
                      {isAdmin ? 'Admin' : 'User'}
                    </span>
                  </div>
                  <div className="text-xs text-slate-400 truncate">{user.email}</div>
                </div>
              </div>
              <button
                onClick={logout}
                className="flex items-center gap-2 w-full px-3 py-2 rounded-xl text-sm text-slate-400 hover:text-white hover:bg-white/5 transition-all"
              >
                <LogOut className="w-4 h-4" />
                Đăng xuất
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header 
          className={`sticky top-0 z-10 flex items-center gap-4 px-4 lg:px-8 py-4 border-b border-slate-200 transition-transform duration-300 ${
            headerVisible ? 'translate-y-0' : '-translate-y-full'
          }`}
          style={{ background: 'rgba(248,250,252,0.95)', backdropFilter: 'blur(8px)' }}
        >
          <button
            className="lg:hidden p-2 rounded-lg hover:bg-slate-100 text-slate-600"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2 flex-1 max-w-md bg-white border border-slate-200 rounded-xl px-3 py-2 shadow-sm">
            <Search className="w-4 h-4 text-slate-400 flex-shrink-0" />
            <input
              type="text"
              placeholder="Tìm kiếm template, lesson learned..."
              className="flex-1 text-sm bg-transparent outline-none text-slate-700 placeholder-slate-400"
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  const val = searchValue.trim();
                  if (val) {
                    navigate(`/repository?q=${encodeURIComponent(val)}`);
                    setSearchValue('');
                  }
                }
              }}
            />
            {searchValue && (
              <button 
                onClick={() => setSearchValue('')}
                className="hover:bg-slate-100 rounded p-0.5"
              >
                <X className="w-3.5 h-3.5 text-slate-400 hover:text-slate-600" />
              </button>
            )}
          </div>
          <Link
            to="/new"
            className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium text-white shadow-sm hover:opacity-90 transition-opacity"
            style={isAdmin ? { background: 'linear-gradient(135deg, #6366F1, #8B5CF6)' } : { display: 'none' }}
          >
            <Plus className="w-4 h-4" />
            Thêm mới
          </Link>
        </header>

        <main className="flex-1 p-4 lg:p-8 overflow-auto">
          {/* <SupabaseStatus /> */}
          {children}
        </main>
      </div>
    </div>
  );
}