import { getApp, getApps, initializeApp, type FirebaseApp } from 'firebase/app';
import {
  EmailAuthProvider,
  getAuth,
  inMemoryPersistence,
  reauthenticateWithCredential,
  sendPasswordResetEmail,
  setPersistence,
  signInWithEmailAndPassword,
  signOut,
  updatePassword,
  type Auth,
} from 'firebase/auth';
import { PASSWORD_POLICY_MESSAGE } from './password';

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || '',
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || '',
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || '',
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || '',
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || '',
};

let appInstance: FirebaseApp | null = null;
let authInstance: Auth | null = null;

export function isFirebaseConfigured(): boolean {
  return Boolean(
    firebaseConfig.apiKey &&
      firebaseConfig.authDomain &&
      firebaseConfig.projectId &&
      firebaseConfig.appId
  );
}

async function getMemoryAuth(): Promise<Auth> {
  if (!isFirebaseConfigured()) {
    throw new Error('Sign-in service is not configured yet. Please check your environment settings.');
  }
  if (!appInstance) {
    appInstance = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
  }
  if (!authInstance) {
    authInstance = getAuth(appInstance);
  }
  await setPersistence(authInstance, inMemoryPersistence);
  return authInstance;
}

// Email + password only (no Google sign-in, no public sign-up). Always signs out of Firebase right after.
export async function signInWithEmailGetIdToken(
  email: string,
  password: string
): Promise<string> {
  const fbAuth = await getMemoryAuth();
  try {
    const cred = await signInWithEmailAndPassword(fbAuth, email.trim(), password);
    return await cred.user.getIdToken(true);
  } finally {
    await signOut(fbAuth).catch(() => {});
  }
}

export async function sendAdminPasswordReset(email: string): Promise<void> {
  const fbAuth = await getMemoryAuth();
  try {
    await sendPasswordResetEmail(fbAuth, email.trim());
  } finally {
    await signOut(fbAuth).catch(() => {});
  }
}

export async function changeAdminPassword(
  email: string,
  currentPassword: string,
  newPassword: string
): Promise<void> {
  const fbAuth = await getMemoryAuth();
  try {
    const cred = await signInWithEmailAndPassword(fbAuth, email.trim(), currentPassword);
    const credential = EmailAuthProvider.credential(email.trim(), currentPassword);
    await reauthenticateWithCredential(cred.user, credential);
    await updatePassword(cred.user, newPassword);
  } finally {
    await signOut(fbAuth).catch(() => {});
  }
}

export function formatFirebaseAuthError(err: unknown): string {
  const code = (err as { code?: string })?.code || '';
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Incorrect email or password.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/user-disabled':
      return 'This account has been disabled.';
    case 'auth/too-many-requests':
      return 'Too many tries. Please wait a few minutes and try again.';
    case 'auth/weak-password':
      return PASSWORD_POLICY_MESSAGE;
    case 'auth/network-request-failed':
      return 'Network error. Please check your internet connection.';
    default:
      return err instanceof Error ? err.message : 'Sign-in failed. Please try again.';
  }
}
