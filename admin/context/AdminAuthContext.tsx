'use client';

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  AdminApiError,
  adminRequest,
  clearCsrfToken,
  setCsrfToken,
} from '@/lib/api';
import { formatFirebaseAuthError, signInWithEmailGetIdToken } from '@/lib/firebase';
import type { AdminSessionMeta, AdminUser, ToastMessage } from '@/lib/types';

interface SessionResponse {
  ok?: boolean;
  user: AdminUser;
  csrfToken: string;
  session: AdminSessionMeta;
}

interface AdminAuthContextValue {
  authReady: boolean;
  user: AdminUser | null;
  session: AdminSessionMeta | null;
  isOwner: boolean;
  login: (email: string, password: string) => Promise<AdminUser>;
  logout: () => Promise<void>;
  logoutAll: () => Promise<void>;
  refreshSession: () => Promise<AdminUser | null>;
  clearLocalSession: () => void;
  requestWithReauth: <T>(fn: () => Promise<T>) => Promise<T>;
  reauthOpen: boolean;
  submitReauth: (password: string) => Promise<void>;
  cancelReauth: () => void;
  toasts: ToastMessage[];
  pushToast: (type: ToastMessage['type'], message: string) => void;
  dismissToast: (id: string) => void;
}

const AdminAuthContext = createContext<AdminAuthContextValue | null>(null);

export function AdminAuthProvider({ children }: { children: React.ReactNode }) {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<AdminUser | null>(null);
  const [session, setSession] = useState<AdminSessionMeta | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [reauthOpen, setReauthOpen] = useState(false);
  const reauthResolverRef = useRef<((ok: boolean) => void) | null>(null);

  const pushToast = useCallback((type: ToastMessage['type'], message: string) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, type, message }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const clearLocalSession = useCallback(() => {
    clearCsrfToken();
    setUser(null);
    setSession(null);
  }, []);

  const refreshSession = useCallback(async (): Promise<AdminUser | null> => {
    try {
      const data = await adminRequest<SessionResponse>('/api/admin/auth/me', { method: 'GET' });
      setCsrfToken(data.csrfToken);
      setUser(data.user);
      setSession(data.session);
      return data.user;
    } catch {
      clearLocalSession();
      return null;
    }
  }, [clearLocalSession]);

  useEffect(() => {
    let active = true;
    (async () => {
      await refreshSession();
      if (active) setAuthReady(true);
    })();
    return () => {
      active = false;
    };
  }, [refreshSession]);

  const login = useCallback(async (email: string, password: string): Promise<AdminUser> => {
    let idToken: string;
    try {
      idToken = await signInWithEmailGetIdToken(email, password);
    } catch (err) {
      throw new Error(formatFirebaseAuthError(err));
    }
    const data = await adminRequest<SessionResponse>('/api/admin/auth/session', {
      method: 'POST',
      body: JSON.stringify({ idToken }),
    });
    setCsrfToken(data.csrfToken);
    setUser(data.user);
    setSession(data.session);
    return data.user;
  }, []);

  const logout = useCallback(async () => {
    try {
      await adminRequest('/api/admin/auth/logout', { method: 'POST' });
    } catch {
      // Clear local session regardless
    } finally {
      clearLocalSession();
      pushToast('info', 'You have signed out.');
    }
  }, [clearLocalSession, pushToast]);

  const logoutAll = useCallback(async () => {
    try {
      await adminRequest('/api/admin/auth/logout-all', { method: 'POST' });
    } finally {
      clearLocalSession();
      pushToast('info', 'Signed out of all devices.');
    }
  }, [clearLocalSession, pushToast]);

  const promptReauth = useCallback((): Promise<boolean> => {
    if (reauthResolverRef.current) {
      reauthResolverRef.current(false);
    }
    setReauthOpen(true);
    return new Promise((resolve) => {
      reauthResolverRef.current = resolve;
    });
  }, []);

  const submitReauth = useCallback(
    async (password: string) => {
      if (!user?.email) {
        throw new Error('No active session.');
      }
      let idToken: string;
      try {
        idToken = await signInWithEmailGetIdToken(user.email, password);
      } catch (err) {
        throw new Error(formatFirebaseAuthError(err));
      }
      const res = await adminRequest<{ reauthAt: string; reauthExpiresAt: string }>(
        '/api/admin/auth/reauth',
        {
          method: 'POST',
          body: JSON.stringify({ idToken }),
        }
      );
      setSession((prev) =>
        prev ? { ...prev, reauthAt: res.reauthAt, reauthExpiresAt: res.reauthExpiresAt } : prev
      );
      setReauthOpen(false);
      const resolver = reauthResolverRef.current;
      reauthResolverRef.current = null;
      resolver?.(true);
    },
    [user]
  );

  const cancelReauth = useCallback(() => {
    setReauthOpen(false);
    const resolver = reauthResolverRef.current;
    reauthResolverRef.current = null;
    resolver?.(false);
  }, []);

  const requestWithReauth = useCallback(
    async <T,>(fn: () => Promise<T>): Promise<T> => {
      try {
        return await fn();
      } catch (err) {
        if (err instanceof AdminApiError && err.status === 401) {
          clearLocalSession();
          throw err;
        }
        if (err instanceof AdminApiError && err.status === 403 && err.code === 'REAUTH_REQUIRED') {
          const confirmed = await promptReauth();
          if (!confirmed) {
            throw new Error('Password confirmation cancelled.');
          }
          return fn();
        }
        throw err;
      }
    },
    [clearLocalSession, promptReauth]
  );

  const isOwner = Boolean(user && user.role === 'owner');

  return (
    <AdminAuthContext.Provider
      value={{
        authReady,
        user,
        session,
        isOwner,
        login,
        logout,
        logoutAll,
        refreshSession,
        clearLocalSession,
        requestWithReauth,
        reauthOpen,
        submitReauth,
        cancelReauth,
        toasts,
        pushToast,
        dismissToast,
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth(): AdminAuthContextValue {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) throw new Error('useAdminAuth must be used inside AdminAuthProvider');
  return ctx;
}
