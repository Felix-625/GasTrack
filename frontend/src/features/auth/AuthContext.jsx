/**
 * AuthProvider
 *
 * Owns the current session for the whole React tree:
 * - restores it from localStorage on refresh,
 * - re-validates it with GET /auth/me,
 * - exposes login / register / logout helpers,
 * - listens for the axios 401 event and returns the user to /login.
 */

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import authApi from '@/api/auth';
import { SESSION_EXPIRED_EVENT } from '@/api/client';
import { getRoleHome } from './roleHome';
import {
  clearSession,
  getStoredSession,
  saveSession,
} from './authStorage';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // Lazy initializer reads localStorage once, before the first render.
  const [session, setSession] = useState(() => getStoredSession());
  const [isBootstrapping, setIsBootstrapping] = useState(() => {
    const stored = getStoredSession();
    return Boolean(stored?.token);
  });

  const navigate = useNavigate();
  const sessionExpiredRef = useRef(false);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  // 1. Re-validate a stored token when the app first loads.
  useEffect(() => {
    let active = true;
    const stored = getStoredSession();

    if (!stored?.token) {
      setIsBootstrapping(false);
      return undefined;
    }

    authApi
      .me()
      .then((profile) => {
        if (!active) return;

        const nextSession = {
          token: stored.token,
          user: profile.user,
          customer: profile.customer || null,
        };

        saveSession(nextSession);
        setSession(nextSession);
      })
      .catch(() => {
        // A 401 is handled by the global session-expired listener.
        // Any other failure (for example the API is offline) also means we
        // cannot trust the stored session, so fall back to the login screen.
        if (!active) return;
        clearSession();
        setSession(null);
      })
      .finally(() => {
        if (active) setIsBootstrapping(false);
      });

    return () => {
      active = false;
    };
  }, []);

  // 2. Central 401 listener.
  useEffect(() => {
    const handleSessionExpired = () => {
      if (sessionExpiredRef.current) return;
      sessionExpiredRef.current = true;

      clearSession();
      if (mountedRef.current) {
        setSession(null);
        setIsBootstrapping(false);
      }

      const alreadyOnLogin = window.location.pathname === '/login';
      toast.error('Your session expired. Please sign in again.');

      if (!alreadyOnLogin) {
        // Hard redirect clears any stale React Query data too.
        window.location.replace('/login?expired=1');
      }
    };

    window.addEventListener(SESSION_EXPIRED_EVENT, handleSessionExpired);
    return () => {
      window.removeEventListener(SESSION_EXPIRED_EVENT, handleSessionExpired);
    };
  }, []);

  const login = useCallback(async (credentials) => {
    const data = await authApi.login(credentials);
    const nextSession = {
      token: data.token,
      user: data.user,
      customer: data.customer || null,
    };

    sessionExpiredRef.current = false;
    saveSession(nextSession);
    setSession(nextSession);

    return nextSession;
  }, []);

  const register = useCallback(async (payload) => {
    const data = await authApi.register(payload);
    const nextSession = {
      token: data.token,
      user: data.user,
      customer: data.customer || null,
    };

    sessionExpiredRef.current = false;
    saveSession(nextSession);
    setSession(nextSession);

    return nextSession;
  }, []);

  const logout = useCallback(() => {
    clearSession();
    sessionExpiredRef.current = false;
    setSession(null);
    navigate('/login', { replace: true });
  }, [navigate]);

  /**
   * Update the locally cached user/customer after a profile edit.
   * Keeps the header name and address in sync without a full reload.
   */
  const updateSession = useCallback((partial) => {
    setSession((current) => {
      if (!current) return current;

      const nextSession = {
        token: current.token,
        user: { ...current.user, ...(partial.user || {}) },
        customer:
          partial.customer !== undefined
            ? partial.customer
            : current.customer,
      };

      saveSession(nextSession);
      return nextSession;
    });
  }, []);

  const value = useMemo(() => {
    const user = session?.user || null;
    const role = user?.role || null;

    return {
      token: session?.token || null,
      user,
      customer: session?.customer || null,
      role,
      isAuthenticated: Boolean(session?.token && user),
      isBootstrapping,
      homePath: getRoleHome(role),
      login,
      register,
      logout,
      updateSession,
    };
  }, [
    session,
    isBootstrapping,
    login,
    register,
    logout,
    updateSession,
  ]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used inside <AuthProvider>');
  }

  return context;
}

export default AuthProvider;

