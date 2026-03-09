import { useState, useEffect, FormEvent } from 'react';
import { useNavigate, useLocation } from 'react-router';
import { useAuth } from '../contexts/AuthContext';
import {
  BookOpen, Eye, EyeOff, Lock, Mail,
  AlertCircle, ShieldAlert, Clock, ShieldCheck, User,
} from 'lucide-react';
import { MAX_LOGIN_ATTEMPTS } from '../utils/security';

// ─── Countdown helper ─────────────────────────────────────────────────────────
function useCountdown(targetMs: number | null) {
  const [remaining, setRemaining] = useState<number>(0);

  useEffect(() => {
    if (targetMs === null) { setRemaining(0); return; }

    const tick = () => {
      const diff = Math.max(0, targetMs - Date.now());
      setRemaining(diff);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [targetMs]);

  const mins = Math.floor(remaining / 60_000);
  const secs = Math.floor((remaining % 60_000) / 1000);
  return { remaining, label: `${mins}:${secs.toString().padStart(2, '0')}` };
}

// ─── Component ────────────────────────────────────────────────────────────────
export function Login() {
  const [email, setEmail]               = useState('');
  const [password, setPassword]         = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError]               = useState('');
  const [isLoading, setIsLoading]       = useState(false);
  const [lockedUntil, setLockedUntil]   = useState<number | null>(null);
  const [attemptsLeft, setAttemptsLeft] = useState<number | null>(null);

  const { login }    = useAuth();
  const navigate     = useNavigate();
  const location     = useLocation();
  const from         = (location.state as { from?: { pathname: string } })?.from?.pathname ?? '/';
  const countdown    = useCountdown(lockedUntil);

  // Clear lockout UI once timer hits zero
  useEffect(() => {
    if (lockedUntil !== null && countdown.remaining === 0) {
      setLockedUntil(null);
      setError('');
      setAttemptsLeft(null);
    }
  }, [countdown.remaining, lockedUntil]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setAttemptsLeft(null);
    setIsLoading(true);

    try {
      const result = await login(email, password);

      if (result.success) {
        navigate(from, { replace: true });
      } else {
        setError(result.error);
        if ('lockedUntil' in result && result.lockedUntil) {
          setLockedUntil(result.lockedUntil);
        }
        if ('attemptsLeft' in result && result.attemptsLeft !== undefined) {
          setAttemptsLeft(result.attemptsLeft);
        }
      }
    } catch {
      setError('Đã có lỗi xảy ra. Vui lòng thử lại.');
    } finally {
      setIsLoading(false);
    }
  };

  const isLocked = lockedUntil !== null && countdown.remaining > 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">

        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-indigo-600 rounded-2xl mb-4 shadow-lg shadow-indigo-200">
            <BookOpen className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Lessons Learned</h1>
          <p className="text-gray-500">Đăng nhập để quản lý kho kiến thức dự án</p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
          <form onSubmit={handleSubmit} className="space-y-5">

            {/* Email */}
            <div>
              <label htmlFor="email" className="block text-sm font-medium mb-1.5 text-gray-700">
                Email
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  id="email"
                  type="email"
                  autoComplete="username"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-300 focus:border-transparent transition-all bg-white disabled:opacity-50"
                  placeholder="admin@lessonslearned.com"
                  required
                  disabled={isLoading || isLocked}
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label htmlFor="password" className="block text-sm font-medium mb-1.5 text-gray-700">
                Mật khẩu
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="w-full pl-10 pr-12 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-300 focus:border-transparent transition-all bg-white disabled:opacity-50"
                  placeholder="••••••••"
                  required
                  disabled={isLoading || isLocked}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(v => !v)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  disabled={isLoading || isLocked}
                  tabIndex={-1}
                >
                  {showPassword
                    ? <EyeOff className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                    : <Eye    className="h-5 w-5 text-gray-400 hover:text-gray-600" />}
                </button>
              </div>
            </div>

            {/* ── Lockout banner ── */}
            {isLocked && (
              <div className="flex items-start gap-3 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700">
                <ShieldAlert className="h-5 w-5 flex-shrink-0 mt-0.5" />
                <div className="text-sm">
                  <p className="font-medium">Tài khoản bị khóa tạm thời</p>
                  <p className="mt-0.5 text-red-600 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" />
                    Thử lại sau: <span className="font-mono font-semibold">{countdown.label}</span>
                  </p>
                </div>
              </div>
            )}

            {/* ── Error / attempts-left banner ── */}
            {error && !isLocked && (
              <div className="flex items-start gap-3 p-3 bg-red-50 border border-red-200 rounded-xl text-red-700">
                <AlertCircle className="h-5 w-5 flex-shrink-0 mt-0.5" />
                <div className="text-sm">
                  <p>{error}</p>
                  {attemptsLeft !== null && attemptsLeft > 0 && (
                    <p className="mt-1 text-xs text-red-500">
                      Còn <span className="font-semibold">{attemptsLeft}</span> lần thử trước khi bị khóa.
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={isLoading || isLocked}
              className="w-full bg-indigo-600 text-white py-3 rounded-xl hover:bg-indigo-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg shadow-indigo-200 font-medium"
            >
              {isLoading ? (
                <>
                  <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path  className="opacity-75" fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Đang đăng nhập...
                </>
              ) : isLocked ? (
                <>
                  <Clock className="w-5 h-5" />
                  Chờ {countdown.label}
                </>
              ) : (
                'Đăng nhập'
              )}
            </button>

            {/* Links */}
            <div className="flex items-center justify-between text-sm">
              <button
                type="button"
                onClick={() => navigate('/forgot-password')}
                className="text-indigo-600 hover:text-indigo-700 font-medium transition-colors"
              >
                Quên mật khẩu?
              </button>
              <button
                type="button"
                onClick={() => navigate('/register')}
                className="text-indigo-600 hover:text-indigo-700 font-medium transition-colors"
              >
                Đăng ký tài khoản
              </button>
            </div>
          </form>

          {/* Security badges */}
          <div className="mt-6 flex items-center justify-center gap-4 text-xs text-gray-400">
            <span className="flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-green-400" />
              Session tự động hết hạn sau 60 phút
            </span>
            <span className="flex items-center gap-1">
              <Lock className="w-3.5 h-3.5 text-indigo-400" />
              Khóa sau {MAX_LOGIN_ATTEMPTS} lần sai
            </span>
          </div>
        </div>

        <p className="text-center text-xs text-gray-400 mt-6">
          Project Lessons Learned Repository (Lite) © 2026
        </p>
      </div>
    </div>
  );
}