'use client';

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import { apiRequest } from '@/lib/api';
import {
  getFirebaseClientAuth,
  googleProvider,
  isFirebaseClientConfigured,
} from '@/lib/firebase';
import type { ToastMessage, UserProfile } from '@/lib/types';

interface AuthContextValue {
  firebaseReady: boolean;
  authReady: boolean;
  user: User | null;
  profile: UserProfile | null;
  isAdmin: boolean;
  getIdToken: (forceRefresh?: boolean) => Promise<string | null>;
  refreshProfile: () => Promise<UserProfile | null>;
  loginWithGoogle: () => Promise<UserProfile | null>;
  loginWithEmail: (email: string, password: string) => Promise<UserProfile | null>;
  registerWithEmail: (name: string, email: string, password: string) => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  resendVerification: () => Promise<void>;
  logout: () => Promise<void>;
  toggleSavedPackage: (slug: string) => Promise<boolean>;
  toasts: ToastMessage[];
  pushToast: (type: ToastMessage['type'], message: string) => void;
  dismissToast: (id: string) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [firebaseReady] = useState(() => isFirebaseClientConfigured());
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const inFlightSyncRef = useRef<Map<string, Promise<UserProfile | null>>>(new Map());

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

  const syncWithBackend = useCallback(async (fbUser: User): Promise<UserProfile | null> => {
    const existing = inFlightSyncRef.current.get(fbUser.uid);
    if (existing) {
      return existing;
    }

    const syncPromise = (async () => {
      try {
        const token = await fbUser.getIdToken(false);
        const data = await apiRequest<UserProfile>('/api/auth/sync', { method: 'POST' }, token);
        setProfile(data);
        return data;
      } catch (err) {
        const apiErr = err as Error & { status?: number };
        if (apiErr?.status === 409 && apiErr.message) {
          pushToast('error', apiErr.message);
        }
        setProfile(null);
        return null;
      }
    })();

    inFlightSyncRef.current.set(fbUser.uid, syncPromise);
    try {
      return await syncPromise;
    } finally {
      if (inFlightSyncRef.current.get(fbUser.uid) === syncPromise) {
        inFlightSyncRef.current.delete(fbUser.uid);
      }
    }
  }, [pushToast]);

  useEffect(() => {
    if (!firebaseReady) {
      setAuthReady(true);
      return;
    }
    const auth = getFirebaseClientAuth();
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (nextUser) {
        await syncWithBackend(nextUser);
      } else {
        setProfile(null);
      }
      setAuthReady(true);
    });
    return unsub;
  }, [firebaseReady, syncWithBackend]);

  const getIdToken = useCallback(
    async (forceRefresh = false) => {
      if (!user) return null;
      return user.getIdToken(forceRefresh);
    },
    [user]
  );

  const refreshProfile = useCallback(async () => {
    if (!user) return null;
    await user.reload();
    return syncWithBackend(user);
  }, [user, syncWithBackend]);

  const loginWithGoogle = useCallback(async () => {
    const auth = getFirebaseClientAuth();
    const cred = await signInWithPopup(auth, googleProvider);
    return syncWithBackend(cred.user);
  }, [syncWithBackend]);

  const loginWithEmail = useCallback(
    async (email: string, password: string) => {
      const auth = getFirebaseClientAuth();
      const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
      return syncWithBackend(cred.user);
    },
    [syncWithBackend]
  );

  const registerWithEmail = useCallback(async (name: string, email: string, password: string) => {
    const auth = getFirebaseClientAuth();
    const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
    if (name.trim()) {
      await updateProfile(cred.user, { displayName: name.trim() });
    }
    await sendEmailVerification(cred.user);
    await syncWithBackend(cred.user);
  }, [syncWithBackend]);

  const resetPassword = useCallback(async (email: string) => {
    const auth = getFirebaseClientAuth();
    await sendPasswordResetEmail(auth, email.trim());
  }, []);

  const resendVerification = useCallback(async () => {
    if (!user) return;
    await sendEmailVerification(user);
  }, [user]);

  const logout = useCallback(async () => {
    if (!firebaseReady) return;
    const auth = getFirebaseClientAuth();
    await signOut(auth);
    setProfile(null);
    pushToast('info', 'You have signed out.');
  }, [firebaseReady, pushToast]);

  const toggleSavedPackage = useCallback(
    async (slug: string): Promise<boolean> => {
      if (!user || !profile) {
        pushToast('info', 'Please sign in to save packages.');
        return false;
      }
      const token = await user.getIdToken(false);
      const isSaved = profile.savedPackages.includes(slug);
      await apiRequest(
        `/api/user/saved-packages/${encodeURIComponent(slug)}`,
        { method: isSaved ? 'DELETE' : 'POST' },
        token
      );
      setProfile((prev) =>
        prev
          ? {
              ...prev,
              savedPackages: isSaved
                ? prev.savedPackages.filter((s) => s !== slug)
                : [...prev.savedPackages, slug],
            }
          : prev
      );
      pushToast('success', isSaved ? 'Removed from saved packages.' : 'Saved to your account.');
      return !isSaved;
    },
    [user, profile, pushToast]
  );

  const isAdmin = Boolean(profile && profile.role === 'admin' && profile.emailVerified);

  return (
    <AuthContext.Provider
      value={{
        firebaseReady,
        authReady,
        user,
        profile,
        isAdmin,
        getIdToken,
        refreshProfile,
        loginWithGoogle,
        loginWithEmail,
        registerWithEmail,
        resetPassword,
        resendVerification,
        logout,
        toggleSavedPackage,
        toasts,
        pushToast,
        dismissToast,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
