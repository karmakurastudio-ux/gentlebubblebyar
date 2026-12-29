import { initializeApp } from 'firebase/app';
import type { Analytics } from 'firebase/analytics';
import {
  getAuth,
  getRedirectResult,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  onAuthStateChanged,
  User,
} from 'firebase/auth';
import {
  doc,
  getDocFromServer,
  getFirestore,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

const FIREBASE_MEASUREMENT_ID = firebaseConfig.measurementId?.trim() || '';

const app = initializeApp(
  FIREBASE_MEASUREMENT_ID
    ? { ...firebaseConfig, measurementId: FIREBASE_MEASUREMENT_ID }
    : firebaseConfig,
);

export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

let analyticsInstance: Analytics | null = null;
let analyticsLogFn: ((analytics: Analytics, eventName: string, params?: Record<string, string | number | boolean>) => void) | null = null;

if (typeof window !== 'undefined' && FIREBASE_MEASUREMENT_ID) {
  const initAnalyticsDeferred = () => {
    void import('firebase/analytics')
      .then(async (mod) => {
        const supported = await mod.isSupported();
        if (supported) {
          analyticsInstance = mod.getAnalytics(app);
          analyticsLogFn = mod.logEvent;
        }
      })
      .catch(() => {
        // Analytics gracefully skipped when browser storage/cookies are disabled
      });
  };
  const win = window as Window & {
    requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
  };
  if (typeof win.requestIdleCallback === 'function') {
    win.requestIdleCallback(initAnalyticsDeferred, { timeout: 4000 });
  } else {
    window.setTimeout(initAnalyticsDeferred, 2500);
  }
}

export function getFirebaseAnalytics(): Analytics | null {
  return analyticsInstance;
}

export function trackFirebaseEvent(
  eventName: string,
  params?: Record<string, string | number | boolean>,
): void {
  if (!analyticsInstance || !analyticsLogFn) return;
  try {
    analyticsLogFn(analyticsInstance, eventName, params);
  } catch {
    // Non-blocking telemetry
  }
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null,
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testFirestoreConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'site_metrics', 'counters'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

export async function getFirebaseIdToken(forceRefresh = false): Promise<string | null> {
  const currentUser = auth.currentUser;
  if (!currentUser) return null;
  try {
    return await currentUser.getIdToken(forceRefresh);
  } catch {
    return null;
  }
}

export async function completeGoogleRedirectSignIn(): Promise<User | null> {
  try {
    const result = await getRedirectResult(auth);
    if (result?.user) {
      trackFirebaseEvent('login', { method: 'google_redirect' });
      return result.user;
    }
    return null;
  } catch (error) {
    const code = (error as { code?: string })?.code ?? '';
    if (code === 'auth/unauthorized-domain') {
      const host = typeof window !== 'undefined' ? window.location.hostname : 'this domain';
      throw new Error(
        `Domain "${host}" must be added in Firebase Console → Authentication → Settings → Authorized domains.`,
      );
    }
    return null;
  }
}

export async function signInWithGooglePopup(): Promise<User | null> {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    trackFirebaseEvent('login', { method: 'google' });
    return result.user;
  } catch (error) {
    const code = (error as { code?: string })?.code ?? '';
    if (code === 'auth/popup-blocked') {
      await signInWithRedirect(auth, googleProvider);
      return null;
    }
    if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
      return null;
    }
    if (code === 'auth/unauthorized-domain') {
      const host = typeof window !== 'undefined' ? window.location.hostname : 'this domain';
      throw new Error(
        `Domain "${host}" is not yet authorized in Firebase Console → Authentication → Settings → Authorized domains.`,
      );
    }
    if (code === 'auth/operation-not-allowed') {
      throw new Error(
        'Google Sign-In provider is disabled in Firebase Console → Authentication → Sign-in method.',
      );
    }
    throw error;
  }
}

export async function signOutAccount(): Promise<void> {
  await signOut(auth);
}

export { onAuthStateChanged };
export type { User };
