import {
  createContext, useContext, useState,
  useEffect, useCallback, ReactNode,
} from 'react';
import {
  sanitizeText,
  getRateLimit, setRateLimit, clearRateLimit,
  MAX_LOGIN_ATTEMPTS, LOCKOUT_MS,
  RateLimitState,
} from '../utils/security';
import { isFirebaseConfigured, auth } from '../lib/firebase';
import {
  signUpWithEmail,
  signInWithEmail,
  signOutUser as firebaseSignOut,
  sendPasswordReset,
  updateUserPassword,
} from '../lib/firebase-auth';
import { onAuthStateChanged } from 'firebase/auth';


// ─── Types ────────────────────────────────────────────────────────────────────
export type UserRole = 'admin' | 'user';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
}

export type LoginResult =
  | { success: true }
  | { success: false; error: string; lockedUntil?: number; attemptsLeft?: number };

export type RegisterResult =
  | { success: true }
  | { success: false; error: string };

export type ForgotPasswordResult =
  | { success: true; message: string }
  | { success: false; error: string };

export type ResetPasswordResult =
  | { success: true }
  | { success: false; error: string };

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  login: (email: string, password: string) => Promise<LoginResult>;
  logout: () => void;
  register: (email: string, password: string, name: string) => Promise<RegisterResult>;
  forgotPassword: (email: string) => Promise<ForgotPasswordResult>;
  resetPassword: (token: string, newPassword: string) => Promise<ResetPasswordResult>;
}

// ─── Storage keys ─────────────────────────────────────────────────────────────
const ACCOUNTS_KEY = 'app_registered_accounts';
const RESET_TOKENS_KEY = 'app_reset_tokens';
const SESSION_KEY = 'app_session';

// ─── Account storage interface (for localStorage fallback) ────────────────────
interface StoredAccount {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  passwordHash: string;
}

interface ResetToken {
  email: string;
  token: string;
  expiresAt: number;
}

// ─── Demo accounts (NOTE: never put real credentials in client code) ──────────
interface DemoAccount {
  user: User;
  password: string;
}

const DEMO_ACCOUNTS: DemoAccount[] = [
  {
    user: { id: 'demo-admin-1', email: 'admin@lessonslearned.com', name: 'Admin User', role: 'admin' },
    password: 'LL#Admin2026!',
  },
  {
    user: { id: 'demo-user-2', email: 'user@lessonslearned.com', name: 'Demo User', role: 'user' },
    password: 'LL#User2026!',
  },
];

// ─── Helper functions (localStorage fallback) ─────────────────────────────────
function hashPassword(password: string): string {
  return btoa(password + 'salt_2026');
}

function verifyPassword(password: string, hash: string): boolean {
  return hashPassword(password) === hash;
}

function generateResetToken(): string {
  return Math.random().toString(36).substring(2) + Date.now().toString(36);
}

function getStoredAccounts(): StoredAccount[] {
  try {
    const data = localStorage.getItem(ACCOUNTS_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

function saveStoredAccounts(accounts: StoredAccount[]): void {
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
}

function getResetTokens(): ResetToken[] {
  try {
    const data = localStorage.getItem(RESET_TOKENS_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

function saveResetTokens(tokens: ResetToken[]): void {
  localStorage.setItem(RESET_TOKENS_KEY, JSON.stringify(tokens));
}

function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

function isStrongPassword(password: string): boolean {
  const hasLength = password.length >= 8;
  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);
  const hasNumber = /\d/.test(password);
  const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(password);
  return hasLength && hasUpper && hasLower && hasNumber && hasSpecial;
}

// ─── Context ──────────────────────────────────────────────────────────────────
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// ─── Provider ─────────────────────────────────────────────────────────────────
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const isFirebaseMode = isFirebaseConfigured();

  // Initialize auth state
  useEffect(() => {
    if (isFirebaseMode && auth) {
      // Firebase mode: listen to auth state changes
      const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
        if (firebaseUser) {
          try {
            const { getUserProfile, createUserProfile } = await import('../lib/firebase-service');
            
            try {
              // Try to get existing profile
              const profile = await getUserProfile(firebaseUser.uid);
              setUser(profile);
              console.log('[Auth] Firebase user loaded:', profile.email);
            } catch (error: any) {
              // If profile not found, create it
              if (error.message?.includes('not found')) {
                console.log('[Auth] Creating missing user profile...');
                await createUserProfile(
                  firebaseUser.uid,
                  firebaseUser.email || '',
                  firebaseUser.displayName || 'User',
                  'user'
                );
                
                // Get the newly created profile
                const profile = await getUserProfile(firebaseUser.uid);
                setUser(profile);
                console.log('[Auth] Firebase user profile created:', profile.email);
              } else {
                throw error;
              }
            }
          } catch (error) {
            console.error('[Auth] Error loading Firebase user profile:', error);
            setUser(null);
          }
        } else {
          setUser(null);
        }
      });

      return () => unsubscribe();
    } else {
      // localStorage mode: restore from session
      try {
        const sessionData = sessionStorage.getItem(SESSION_KEY);
        if (sessionData) {
          const parsed = JSON.parse(sessionData);
          setUser(parsed.user);
        }
      } catch {
        // Ignore
      }
    }
  }, [isFirebaseMode]);

  // ─── Login ────────────────────────────────────────────────────────────────────
  const login = useCallback(async (email: string, password: string): Promise<LoginResult> => {
    await new Promise(resolve => setTimeout(resolve, 800));

    const now = Date.now();
    const rl = getRateLimit();

    if (rl.lockedUntil !== null && now < rl.lockedUntil) {
      return { success: false, error: 'Tài khoản đang bị khóa tạm thời.', lockedUntil: rl.lockedUntil };
    }
    if (rl.lockedUntil !== null && now >= rl.lockedUntil) clearRateLimit();

    const cleanEmail = sanitizeText(email.trim().toLowerCase());
    const cleanPass = sanitizeText(password);

    try {
      if (isFirebaseMode) {
        // Firebase authentication
        try {
          const user = await signInWithEmail(cleanEmail, cleanPass);
          clearRateLimit();
          setUser(user);
          console.log('[Auth] Firebase login success:', user.email);
          return { success: true };
        } catch (firebaseError: any) {
          console.error('[Auth] Firebase login error:', firebaseError);
          // Fall through to handle failed attempt
        }
      }

      // Check demo accounts (always available as fallback)
      const matched = DEMO_ACCOUNTS.find(
        a => a.user.email === cleanEmail && a.password === cleanPass,
      );

      if (matched) {
        clearRateLimit();
        if (!isFirebaseMode) {
          sessionStorage.setItem(SESSION_KEY, JSON.stringify({ user: matched.user }));
        }
        setUser(matched.user);
        console.log('[Auth] Demo account login success:', matched.user.email);
        return { success: true };
      }

      // Check localStorage registered accounts (fallback mode only)
      if (!isFirebaseMode) {
        const accounts = getStoredAccounts();
        const registeredAccount = accounts.find(
          a => a.email === cleanEmail && verifyPassword(cleanPass, a.passwordHash),
        );

        if (registeredAccount) {
          clearRateLimit();
          const user: User = {
            id: registeredAccount.id,
            email: registeredAccount.email,
            name: registeredAccount.name,
            role: registeredAccount.role,
          };
          sessionStorage.setItem(SESSION_KEY, JSON.stringify({ user }));
          setUser(user);
          console.log('[Auth] localStorage account login success:', user.email);
          return { success: true };
        }
      }

      // Failed attempt
      const fresh = getRateLimit();
      const attempts = fresh.attempts + 1;
      const newState: RateLimitState = attempts >= MAX_LOGIN_ATTEMPTS
        ? { attempts, lockedUntil: now + LOCKOUT_MS }
        : { attempts, lockedUntil: null };
      setRateLimit(newState);

      if (newState.lockedUntil !== null) {
        return {
          success: false,
          error: `Đăng nhập sai quá ${MAX_LOGIN_ATTEMPTS} lần. Tài khoản bị khóa 15 phút.`,
          lockedUntil: newState.lockedUntil,
        };
      }
      return {
        success: false,
        error: 'Email hoặc mật khẩu không đúng.',
        attemptsLeft: Math.max(0, MAX_LOGIN_ATTEMPTS - attempts),
      };
    } catch (error) {
      console.error('[Auth] Login error:', error);
      return { success: false, error: 'Đã có lỗi xảy ra. Vui lòng thử lại.' };
    }
  }, [isFirebaseMode]);

  // ─── Register ─────────────────────────────────────────────────────────────────
  const register = useCallback(async (email: string, password: string, name: string): Promise<RegisterResult> => {
    await new Promise(resolve => setTimeout(resolve, 1000));

    const cleanEmail = sanitizeText(email.trim().toLowerCase());
    const cleanName = sanitizeText(name.trim());

    if (!isValidEmail(cleanEmail)) {
      return { success: false, error: 'Email không hợp lệ.' };
    }

    if (!isStrongPassword(password)) {
      return { success: false, error: 'Mật khẩu phải có ít nhất 8 ký tự, bao gồm chữ hoa, chữ thường, số và ký tự đặc biệt.' };
    }

    try {
      if (isFirebaseMode) {
        // Firebase registration
        await signUpWithEmail(cleanEmail, password, cleanName);
        console.log('[Auth] Firebase registration success');
        return { success: true };
      } else {
        // localStorage fallback
        const accounts = getStoredAccounts();
        
        if (accounts.some(a => a.email === cleanEmail)) {
          return { success: false, error: 'Email đã được sử dụng.' };
        }

        const newAccount: StoredAccount = {
          id: `user-${Date.now()}`,
          email: cleanEmail,
          name: cleanName,
          role: 'user',
          passwordHash: hashPassword(password),
        };

        accounts.push(newAccount);
        saveStoredAccounts(accounts);
        console.log('[Auth] localStorage registration success');
        return { success: true };
      }
    } catch (error: any) {
      console.error('[Auth] Registration error:', error);
      if (error.message?.includes('User already registered') || error.message?.includes('email-already-in-use')) {
        return { success: false, error: 'Email đã được sử dụng.' };
      }
      return { success: false, error: 'Đã có lỗi xảy ra. Vui lòng thử lại.' };
    }
  }, [isFirebaseMode]);

  // ─── Forgot Password ──────────────────────────────────────────────────────────
  const forgotPassword = useCallback(async (email: string): Promise<ForgotPasswordResult> => {
    await new Promise(resolve => setTimeout(resolve, 1000));

    const cleanEmail = sanitizeText(email.trim().toLowerCase());

    if (!isValidEmail(cleanEmail)) {
      return { success: false, error: 'Email không hợp lệ.' };
    }

    try {
      if (isFirebaseMode) {
        // Firebase password reset
        await sendPasswordReset(cleanEmail);
        console.log('[Auth] Firebase password reset email sent');
        return {
          success: true,
          message: 'Email đặt lại mật khẩu đã được gửi. Vui lòng kiểm tra hộp thư của bạn.',
        };
      } else {
        // localStorage fallback
        const accounts = getStoredAccounts();
        const account = accounts.find(a => a.email === cleanEmail);

        if (!account && !DEMO_ACCOUNTS.find(a => a.user.email === cleanEmail)) {
          return { success: false, error: 'Email không tồn tại trong hệ thống.' };
        }

        const token = generateResetToken();
        const tokens = getResetTokens().filter(t => t.email !== cleanEmail);
        tokens.push({
          email: cleanEmail,
          token,
          expiresAt: Date.now() + 30 * 60 * 1000, // 30 minutes
        });
        saveResetTokens(tokens);

        console.log(`[Auth] Reset token for ${cleanEmail}:`, token);
        return {
          success: true,
          message: 'Email đặt lại mật khẩu đã được gửi. (Kiểm tra console để lấy token trong môi trường demo)',
        };
      }
    } catch (error) {
      console.error('[Auth] Forgot password error:', error);
      return { success: false, error: 'Đã có lỗi xảy ra. Vui lòng thử lại.' };
    }
  }, [isFirebaseMode]);

  // ─── Reset Password ───────────────────────────────────────────────────────────
  const resetPassword = useCallback(async (token: string, newPassword: string): Promise<ResetPasswordResult> => {
    await new Promise(resolve => setTimeout(resolve, 1000));

    if (!isStrongPassword(newPassword)) {
      return { success: false, error: 'Mật khẩu phải có ít nhất 8 ký tự, bao gồm chữ hoa, chữ thường, số và ký tự đặc biệt.' };
    }

    try {
      if (isFirebaseMode) {
        // Firebase password update
        await updateUserPassword(newPassword);
        console.log('[Auth] Firebase password reset success');
        return { success: true };
      } else {
        // localStorage fallback
        const tokens = getResetTokens();
        const resetToken = tokens.find(t => t.token === token && t.expiresAt > Date.now());

        if (!resetToken) {
          return { success: false, error: 'Token đặt lại mật khẩu không hợp lệ hoặc đã hết hạn.' };
        }

        const accounts = getStoredAccounts();
        const accountIndex = accounts.findIndex(a => a.email === resetToken.email);

        if (accountIndex !== -1) {
          accounts[accountIndex].passwordHash = hashPassword(newPassword);
          saveStoredAccounts(accounts);
        }

        // Remove used token
        saveResetTokens(tokens.filter(t => t.token !== token));

        console.log('[Auth] localStorage password reset success');
        return { success: true };
      }
    } catch (error) {
      console.error('[Auth] Reset password error:', error);
      return { success: false, error: 'Đã có lỗi xảy ra. Vui lòng thử lại.' };
    }
  }, [isFirebaseMode]);

  // ─── Logout ───────────────────────────────────────────────────────────────────
  const logout = useCallback(async () => {
    if (isFirebaseMode) {
      await firebaseSignOut();
    } else {
      sessionStorage.removeItem(SESSION_KEY);
    }
    setUser(null);
    console.log('[Auth] Logout success');
  }, [isFirebaseMode]);

  return (
    <AuthContext.Provider value={{
      user,
      isAuthenticated: !!user,
      isAdmin: user?.role === 'admin',
      login,
      logout,
      register,
      forgotPassword,
      resetPassword,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

// ─── Hooks ────────────────────────────────────────────────────────────────────
export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) throw new Error('useAuth must be used within an AuthProvider');
  return context;
}