// ─── Session Encoding ────────────────────────────────────────────────────────
// NOTE: encodeSession uses Base64 + an integrity tag.
// This is OBFUSCATION, not encryption. It prevents casual inspection
// of sessionStorage values and stops plain-text data from being synced
// by the browser. For real encryption a server-side session is required.
export function encodeSession(data: object): string {
  try {
    const json = JSON.stringify(data);
    const encoded = btoa(encodeURIComponent(json));
    // Add a simple integrity tag
    const tag = btoa(json.length.toString());
    return `${encoded}.${tag}`;
  } catch {
    return '';
  }
}

export function decodeSession<T>(token: string): T | null {
  try {
    const [encoded, tag] = token.split('.');
    if (!encoded || !tag) return null;
    const json = decodeURIComponent(atob(encoded));
    // Verify integrity tag
    const expectedTag = btoa(json.length.toString());
    if (tag !== expectedTag) return null;
    return JSON.parse(json) as T;
  } catch {
    return null;
  }
}

// ─── Input Sanitization ──────────────────────────────────────────────────────
/** Strip HTML tags and trim – React already escapes JSX output, this keeps stored data clean */
export function sanitizeText(str: string): string {
  return str.replace(/<[^>]*>/g, '').trim();
}

export function sanitizeMultiline(str: string): string {
  return str
    .split('\n')
    .map(line => sanitizeText(line))
    .join('\n');
}

// ─── Rate Limiting ───────────────────────────────────────────────────────────
export interface RateLimitState {
  attempts: number;
  lockedUntil: number | null;
}

const RL_KEY = 'x_rl_v1';

export function getRateLimit(): RateLimitState {
  try {
    const raw = sessionStorage.getItem(RL_KEY);
    if (!raw) return { attempts: 0, lockedUntil: null };
    const data = decodeSession<RateLimitState>(raw);
    return data ?? { attempts: 0, lockedUntil: null };
  } catch {
    return { attempts: 0, lockedUntil: null };
  }
}

export function setRateLimit(state: RateLimitState): void {
  sessionStorage.setItem(RL_KEY, encodeSession(state));
}

export function clearRateLimit(): void {
  sessionStorage.removeItem(RL_KEY);
}

// ─── Constants ───────────────────────────────────────────────────────────────
export const MAX_LOGIN_ATTEMPTS = 5;
export const LOCKOUT_MS = 15 * 60 * 1000;     // 15 minutes
export const SESSION_TTL_MS = 8 * 60 * 60 * 1000;  // 8 hours total
export const INACTIVITY_MS = 2 * 60 * 60 * 1000;   // 2 hours idle → logout
export const SESSION_KEY = 'x_sess_v1';