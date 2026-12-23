import { initializeApp } from 'firebase/app';
import {
  browserLocalPersistence,
  getAuth,
  getRedirectResult,
  GoogleAuthProvider,
  setPersistence,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  type User,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDocFromServer,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import { OperationType, type FirestoreErrorInfo } from '../types';

const app = initializeApp(firebaseConfig);

// CRITICAL: explicitly pass firestoreDatabaseId from firebase-applet-config.json
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

// Persist session reliably across mobile PWA launches (called once at module init, NOT inside click handlers)
void setPersistence(auth, browserLocalPersistence).catch(() => {
  // Fallback silently if browser blocks local storage
});

export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export const BOOTSTRAP_ADMIN_EMAIL = 'safisalmann@gmail.com';
export const ALLOWED_PRODUCTION_DOMAIN = 'advanced-biology.vercel.app';

export { firebaseConfig };

export async function testConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
      return false;
    }
    return true;
  }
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
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Guard against double-click cancelling the popup
let activePopupPromise: Promise<User> | null = null;

export function signInWithGoogle(): Promise<User> {
  if (activePopupPromise) {
    return activePopupPromise;
  }
  activePopupPromise = signInWithPopup(auth, googleProvider)
    .then((credential) => credential.user)
    .finally(() => {
      activePopupPromise = null;
    });
  return activePopupPromise;
}

export async function signInWithGoogleRedirect(): Promise<void> {
  await signInWithRedirect(auth, googleProvider);
}

export async function resolveRedirectSignIn(): Promise<User | null> {
  try {
    const result = await getRedirectResult(auth);
    return result?.user ?? null;
  } catch (error) {
    console.warn('Redirect sign-in check failed:', error);
    return null;
  }
}

export function formatAuthErrorBn(error: unknown): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code)
      : '';
  const host = typeof window !== 'undefined' ? window.location.hostname : '';

  switch (code) {
    case 'auth/unauthorized-domain':
      return `এই ডোমেইনটি (${host}) এখনো Firebase Authorized Domains-এ যুক্ত করা হয়নি। console.firebase.google.com/project/${firebaseConfig.projectId}/authentication/settings এ গিয়ে Authorized domains-এ "${host}" এবং "${ALLOWED_PRODUCTION_DOMAIN}" যুক্ত করুন।`;
    case 'auth/popup-blocked':
      return 'ব্রাউজার সাইন-ইন পপআপ ব্লক করেছে। পপআপ অনুমতি দিন অথবা নিচের “Redirect দিয়ে লগইন” বাটনে ক্লিক করুন।';
    case 'auth/popup-closed-by-user':
      return `সাইন-ইন উইন্ডো বন্ধ হয়ে গেছে (অথবা "${host}" ডোমেইনটি Firebase Authorized Domains-এ না থাকায় সাথে সাথে বন্ধ হয়েছে)। আবার চেষ্টা করুন অথবা নিচের “Redirect দিয়ে লগইন” ব্যবহার করুন।`;
    case 'auth/cancelled-popup-request':
      return 'আগের সাইন-ইন অনুরোধটি বাতিল হয়েছে। দয়া করে একবার ক্লিক করে অপেক্ষা করুন।';
    case 'auth/operation-not-allowed':
      return 'Firebase Console-এ Google Sign-in পদ্ধতি চালু করা হয়নি।';
    case 'auth/network-request-failed':
      return 'ইন্টারনেট সংযোগে সমস্যা হয়েছে। নেটওয়ার্ক যাচাই করে আবার চেষ্টা করুন।';
    default:
      return code
        ? `গুগল সাইন-ইন সম্পন্ন হয়নি (${code})। নিচের “Redirect দিয়ে সাইন-ইন” চেষ্টা করুন।`
        : 'গুগল সাইন-ইন সম্পন্ন হয়নি। দয়া করে আবার চেষ্টা করুন।';
  }
}

export async function signOutUser(): Promise<void> {
  await signOut(auth);
}

export function isBootstrapAdmin(user: User | null): boolean {
  if (!user || !user.emailVerified || !user.email) return false;
  return user.email.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL.toLowerCase();
}
