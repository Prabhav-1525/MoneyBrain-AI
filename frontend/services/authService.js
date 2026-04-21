// ============================================================
// services/authService.js  –  Token, session & OAuth management
// ============================================================
import { loginUser, registerUser, googleAuthUser, getMe } from './apiService';

const TOKEN_KEY = 'MoneyBrain AI_token';
const USER_KEY  = 'MoneyBrain AI_user';

const SUPABASE_URL  = process.env.NEXT_PUBLIC_SUPABASE_URL;

export const authService = {
  async login(email, password) {
    const data = await loginUser({ email, password });
    localStorage.setItem(TOKEN_KEY, data.token);
    localStorage.setItem(USER_KEY,  JSON.stringify(data.user));
    return data.user;
  },

  async register(name, email, password, phone) {
    const data = await registerUser({ name, email, password, phone });
    localStorage.setItem(TOKEN_KEY, data.token);
    localStorage.setItem(USER_KEY,  JSON.stringify(data.user));
    return data.user;
  },

  /**
   * Redirect to Supabase → Google OAuth consent screen.
   * After consent, Google redirects back to Supabase, which then
   * redirects to our /auth/callback page with the session in the URL hash.
   */
  loginWithGoogle() {
    const redirectTo = `${window.location.origin}/auth/callback`;
    const url = `${SUPABASE_URL}/auth/v1/authorize?provider=google&redirect_to=${encodeURIComponent(redirectTo)}`;
    window.location.href = url;
  },

  /**
   * Called from /auth/callback — sends the Supabase access token
   * to our backend to verify and issue an app JWT.
   */
  async handleOAuthCallback(accessToken) {
    const data = await googleAuthUser(accessToken);
    localStorage.setItem(TOKEN_KEY, data.token);
    localStorage.setItem(USER_KEY,  JSON.stringify(data.user));
    return data.user;
  },

  async fetchCurrentUser() {
    try {
      const data = await getMe();
      localStorage.setItem(USER_KEY, JSON.stringify(data.user));
      return data.user;
    } catch {
      this.logout();
      return null;
    }
  },

  logout() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  },

  getToken        : () => (typeof window !== 'undefined' ? localStorage.getItem(TOKEN_KEY)    : null),
  getCachedUser   : () => { try { return JSON.parse(localStorage.getItem(USER_KEY)); } catch { return null; } },
  isAuthenticated : () => !!(typeof window !== 'undefined' && localStorage.getItem(TOKEN_KEY)),
};
