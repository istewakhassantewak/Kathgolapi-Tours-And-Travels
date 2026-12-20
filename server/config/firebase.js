import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { env, isFirebaseConfigured } from './env.js';

let authInstance = null;

export function getFirebaseAuth() {
  if (authInstance) return authInstance;

  if (!isFirebaseConfigured()) {
    throw new Error(
      'Firebase Admin SDK is not configured. Set FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, and FIREBASE_PRIVATE_KEY.'
    );
  }

  const app =
    getApps().length > 0
      ? getApps()[0]
      : initializeApp({
          credential: cert({
            projectId: env.firebaseProjectId,
            clientEmail: env.firebaseClientEmail,
            privateKey: env.firebasePrivateKey,
          }),
          projectId: env.firebaseProjectId,
        });

  authInstance = getAuth(app);
  return authInstance;
}
