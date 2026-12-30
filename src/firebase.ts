import { initializeApp } from 'firebase/app';
import type { Analytics } from 'firebase/analytics';
import {
  createUserWithEmailAndPassword,
  getAuth,
  getRedirectResult,
  GoogleAuthProvider,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  onAuthStateChanged,
  updateProfile,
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

export async function testFirestoreConnection(): Promise<boolean> {
  let timeoutId: number | null = null;
  try {
    const timeoutPromise = new Promise<'timeout'>((resolve) => {
      timeoutId =
        typeof window !== 'undefined' ? window.setTimeout(() => resolve('timeout'), 4000) : null;
    });
    const result = await Promise.race([
      getDocFromServer(doc(db, 'site_metrics', 'counters')).then(() => 'ok' as const),
      timeoutPromise,
    ]);
    return result === 'ok';
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      return false;
    }
    return false;
  } finally {
    if (timeoutId !== null && typeof window !== 'undefined') {
      window.clearTimeout(timeoutId);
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

function mapFirebaseAuthError(error: unknown, fallbackMessage: string): Error {
  const code = (error as { code?: string })?.code ?? '';
  switch (code) {
    case 'auth/email-already-in-use':
      return new Error('This email already has an account. Please switch to Log In instead.');
    case 'auth/invalid-email':
      return new Error('Please enter a valid email address.');
    case 'auth/weak-password':
      return new Error('Please choose a password with at least 6 characters.');
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return new Error('Incorrect email or password. Please check your details and try again.');
    case 'auth/too-many-requests':
      return new Error('Too many attempts right now. Please wait a moment and try again.');
    case 'auth/unauthorized-domain': {
      const host = typeof window !== 'undefined' ? window.location.hostname : 'this domain';
      return new Error(
        `Domain "${host}" must be added in Firebase Console → Authentication → Settings → Authorized domains.`,
      );
    }
    case 'auth/operation-not-allowed':
      return new Error(
        'Email & Password sign-in is not yet enabled in Firebase Console → Authentication → Sign-in method. You can use Continue with Google immediately.',
      );
    default:
      return error instanceof Error ? error : new Error(fallbackMessage);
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
      throw mapFirebaseAuthError(error, 'Domain authorization required.');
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
    if (code === 'auth/operation-not-allowed') {
      throw new Error(
        'Google Sign-In provider is disabled in Firebase Console → Authentication → Sign-in method.',
      );
    }
    throw mapFirebaseAuthError(error, 'Google Sign-In could not be completed.');
  }
}

export async function signUpWithEmailPassword(
  email: string,
  password: string,
  displayName?: string,
): Promise<User> {
  try {
    const cred = await createUserWithEmailAndPassword(auth, email.trim().toLowerCase(), password);
    const trimmedName = displayName?.trim();
    if (trimmedName) {
      await updateProfile(cred.user, { displayName: trimmedName.slice(0, 80) });
    }
    trackFirebaseEvent('sign_up', { method: 'password' });
    return cred.user;
  } catch (error) {
    throw mapFirebaseAuthError(error, 'Could not create your account. Please try again.');
  }
}

export async function signInWithEmailPassword(email: string, password: string): Promise<User> {
  try {
    const cred = await signInWithEmailAndPassword(auth, email.trim().toLowerCase(), password);
    trackFirebaseEvent('login', { method: 'password' });
    return cred.user;
  } catch (error) {
    throw mapFirebaseAuthError(error, 'Could not log in. Please check your email and password.');
  }
}

export async function sendPasswordReset(email: string): Promise<void> {
  try {
    await sendPasswordResetEmail(auth, email.trim().toLowerCase());
  } catch (error) {
    throw mapFirebaseAuthError(error, 'Could not send password reset email.');
  }
}

export async function signOutAccount(): Promise<void> {
  await signOut(auth);
}

export { onAuthStateChanged };
export type { User };
