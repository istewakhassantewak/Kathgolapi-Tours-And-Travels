'use client';

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  applyActionCode,
  confirmPasswordReset,
  createUserWithEmailAndPassword,
  EmailAuthProvider,
  linkWithCredential,
  onAuthStateChanged,
  reauthenticateWithCredential,
  reauthenticateWithPopup,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updatePassword,
  updateProfile,
  verifyPasswordResetCode,
  type User,
} from 'firebase/auth';
import { apiRequest } from '@/lib/api';
import {
  getFirebaseClientAuth,
  googleProvider,
  isFirebaseClientConfigured,
} from '@/lib/firebase';
import type { ToastMessage, UserProfile } from '@/lib/types';

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  city: string;
  countryCode: string;
  phone?: string;
}

interface AuthContextValue {
  firebaseReady: boolean;
  authReady: boolean;
  user: User | null;
  profile: UserProfile | null;
  linkedProviders: string[];
  getIdToken: (forceRefresh?: boolean) => Promise<string | null>;
  refreshProfile: () => Promise<UserProfile | null>;
  loginWithGoogle: () => Promise<UserProfile | null>;
  loginWithEmail: (email: string, password: string) => Promise<UserProfile | null>;
  registerWithEmail: (payload: RegisterPayload) => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  verifyResetCode: (oobCode: string) => Promise<string>;
  confirmResetPassword: (oobCode: string, newPassword: string) => Promise<void>;
  resendVerification: () => Promise<void>;
  verifyEmailCode: (oobCode: string) => Promise<void>;
  setPasswordForGoogleUser: (newPassword: string) => Promise<void>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
  logout: () => Promise<void>;
  logoutEverywhere: () => Promise<void>;
  toggleSavedPackage: (slug: string) => Promise<boolean>;
  toasts: ToastMessage[];
  pushToast: (type: ToastMessage['type'], message: string) => void;
  dismissToast: (id: string) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function extractProviderIds(fbUser: User | null): string[] {
  if (!fbUser || !Array.isArray(fbUser.providerData)) return [];
  return Array.from(
    new Set(
      fbUser.providerData
        .map((info) => info?.providerId)
        .filter((id): id is string => Boolean(id))
    )
  );
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [firebaseReady] = useState(() => isFirebaseClientConfigured());
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [linkedProviders, setLinkedProviders] = useState<string[]>([]);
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

  const clearClientAuthState = useCallback(() => {
    setUser(null);
    setProfile(null);
    setLinkedProviders([]);
    inFlightSyncRef.current.clear();
  }, []);

  const syncWithBackend = useCallback(
    async (fbUser: User, forceRefresh = false): Promise<UserProfile | null> => {
      if (!forceRefresh) {
        const existing = inFlightSyncRef.current.get(fbUser.uid);
        if (existing) {
          return existing;
        }
      }

      const syncPromise = (async () => {
        try {
          const token = await fbUser.getIdToken(forceRefresh);
          const data = await apiRequest<UserProfile>('/api/auth/sync', { method: 'POST' }, token);
          setProfile(data);
          setLinkedProviders(extractProviderIds(fbUser));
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

      if (!forceRefresh) {
        inFlightSyncRef.current.set(fbUser.uid, syncPromise);
      }
      try {
        return await syncPromise;
      } finally {
        if (inFlightSyncRef.current.get(fbUser.uid) === syncPromise) {
          inFlightSyncRef.current.delete(fbUser.uid);
        }
      }
    },
    [pushToast]
  );

  useEffect(() => {
    if (!firebaseReady) {
      setAuthReady(true);
      return;
    }
    const auth = getFirebaseClientAuth();
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (nextUser) {
        setLinkedProviders(extractProviderIds(nextUser));
        await syncWithBackend(nextUser);
      } else {
        setProfile(null);
        setLinkedProviders([]);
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
    setLinkedProviders(extractProviderIds(user));
    return syncWithBackend(user, true);
  }, [user, syncWithBackend]);

  const loginWithGoogle = useCallback(async () => {
    const auth = getFirebaseClientAuth();
    const cred = await signInWithPopup(auth, googleProvider);
    setLinkedProviders(extractProviderIds(cred.user));
    return syncWithBackend(cred.user);
  }, [syncWithBackend]);

  const loginWithEmail = useCallback(
    async (email: string, password: string) => {
      const auth = getFirebaseClientAuth();
      const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
      setLinkedProviders(extractProviderIds(cred.user));
      return syncWithBackend(cred.user);
    },
    [syncWithBackend]
  );

  const registerWithEmail = useCallback(
    async ({ name, email, password, city, countryCode, phone = '' }: RegisterPayload) => {
      const auth = getFirebaseClientAuth();
      const cleanName = name.trim();
      const cleanEmail = email.trim();
      const cleanCity = city.trim();
      const cleanPhone = phone.trim();

      const cred = await createUserWithEmailAndPassword(auth, cleanEmail, password);
      if (cleanName) {
        await updateProfile(cred.user, { displayName: cleanName });
      }

      const token = await cred.user.getIdToken(true);
      await apiRequest<UserProfile>('/api/auth/sync', { method: 'POST' }, token);

      const saved = await apiRequest<{
        ok: boolean;
        displayName: string;
        phone: string;
        city: string;
        countryCode: string;
        country: string;
      }>(
        '/api/user/me',
        {
          method: 'PATCH',
          body: JSON.stringify({
            displayName: cleanName,
            city: cleanCity,
            countryCode,
            phone: cleanPhone,
          }),
        },
        token
      );

      setProfile((prev) =>
        prev
          ? {
              ...prev,
              displayName: saved.displayName,
              phone: saved.phone,
              city: saved.city,
              countryCode: saved.countryCode,
              country: saved.country,
            }
          : prev
      );
      setLinkedProviders(extractProviderIds(cred.user));

      try {
        await sendEmailVerification(cred.user);
      } catch {
        // Account is created; user can resend from /verify-email.
      }
      await syncWithBackend(cred.user, true);
    },
    [syncWithBackend]
  );

  const resetPassword = useCallback(async (email: string) => {
    const auth = getFirebaseClientAuth();
    try {
      await sendPasswordResetEmail(auth, email.trim());
    } catch (err) {
      const code = typeof err === 'object' && err && 'code' in err ? String((err as { code: unknown }).code) : '';
      // Never leak whether an email address exists.
      if (code === 'auth/user-not-found') {
        return;
      }
      throw err;
    }
  }, []);

  const verifyResetCode = useCallback(async (oobCode: string) => {
    const auth = getFirebaseClientAuth();
    return verifyPasswordResetCode(auth, oobCode);
  }, []);

  const confirmResetPassword = useCallback(async (oobCode: string, newPassword: string) => {
    const auth = getFirebaseClientAuth();
    await confirmPasswordReset(auth, oobCode, newPassword);
  }, []);

  const resendVerification = useCallback(async () => {
    if (!user) return;
    await sendEmailVerification(user);
  }, [user]);

  const verifyEmailCode = useCallback(
    async (oobCode: string) => {
      const auth = getFirebaseClientAuth();
      await applyActionCode(auth, oobCode);
      if (auth.currentUser) {
        await auth.currentUser.reload();
        setLinkedProviders(extractProviderIds(auth.currentUser));
        await syncWithBackend(auth.currentUser, true);
      }
    },
    [syncWithBackend]
  );

  const setPasswordForGoogleUser = useCallback(
    async (newPassword: string) => {
      const auth = getFirebaseClientAuth();
      const current = auth.currentUser;
      if (!current || !current.email) {
        throw new Error('Please sign in again before setting a password.');
      }
      await reauthenticateWithPopup(current, googleProvider);
      const emailCred = EmailAuthProvider.credential(current.email, newPassword);
      await linkWithCredential(current, emailCred);
      await current.getIdToken(true);
      await current.reload();
      setLinkedProviders(extractProviderIds(current));
      await syncWithBackend(current, true);
    },
    [syncWithBackend]
  );

  const changePassword = useCallback(async (currentPassword: string, newPassword: string) => {
    const auth = getFirebaseClientAuth();
    const current = auth.currentUser;
    if (!current || !current.email) {
      throw new Error('Please sign in again before changing your password.');
    }
    const cred = EmailAuthProvider.credential(current.email, currentPassword);
    await reauthenticateWithCredential(current, cred);
    await updatePassword(current, newPassword);
    await current.getIdToken(true);
  }, []);

  const logout = useCallback(async () => {
    if (!firebaseReady) {
      clearClientAuthState();
      return;
    }
    const auth = getFirebaseClientAuth();
    await signOut(auth);
    clearClientAuthState();
    pushToast('info', 'You have signed out.');
  }, [firebaseReady, clearClientAuthState, pushToast]);

  const logoutEverywhere = useCallback(async () => {
    if (!firebaseReady) {
      clearClientAuthState();
      return;
    }
    const auth = getFirebaseClientAuth();
    const current = auth.currentUser;
    if (current) {
      const token = await current.getIdToken(false);
      await apiRequest('/api/user/logout-all', { method: 'POST' }, token);
    }
    await signOut(auth);
    clearClientAuthState();
    pushToast('info', 'You have been signed out from all devices.');
  }, [firebaseReady, clearClientAuthState, pushToast]);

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

  return (
    <AuthContext.Provider
      value={{
        firebaseReady,
        authReady,
        user,
        profile,
        linkedProviders,
        getIdToken,
        refreshProfile,
        loginWithGoogle,
        loginWithEmail,
        registerWithEmail,
        resetPassword,
        verifyResetCode,
        confirmResetPassword,
        resendVerification,
        verifyEmailCode,
        setPasswordForGoogleUser,
        changePassword,
        logout,
        logoutEverywhere,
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
