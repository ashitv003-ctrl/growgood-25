import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, setPersistence, browserLocalPersistence, signInWithPopup, signOut } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import firebaseConfig from '../../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
console.log('🛡️ GrowGood Secure Shield - Firebase Diagnostic Info:');
console.log('   - Project ID:', firebaseConfig.projectId);
console.log('   - Database ID:', firebaseConfig.firestoreDatabaseId);
console.log('   - Auth Domain:', firebaseConfig.authDomain);
console.log('   - App ID:', firebaseConfig.appId);
console.log('   - API Key Presence:', firebaseConfig.apiKey ? 'Valid/Present' : 'Missing');

// @ts-ignore
const dbId = firebaseConfig.firestoreDatabaseId || undefined;
export const db = dbId ? getFirestore(app, dbId) : getFirestore(app); /* CRITICAL: The app will break without this line */
export const auth = getAuth(app);
setPersistence(auth, browserLocalPersistence).catch((err) => {
  console.error("GrowGood: setPersistence failed:", err);
});
console.log('   - Auth client successfully initialized with Firebase App instance:', app.name);
export const storage = getStorage(app);
export const googleProvider = new GoogleAuthProvider();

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

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid || null,
      email: auth.currentUser?.email || null,
      emailVerified: auth.currentUser?.emailVerified || null,
      isAnonymous: auth.currentUser?.isAnonymous || null,
      tenantId: auth.currentUser?.tenantId || null,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export function getFriendlyAuthErrorMessage(errorInput: any): string {
  // If we got an actual error object, retrieve its code or message
  let errorString = '';
  if (typeof errorInput === 'object' && errorInput !== null) {
    errorString = errorInput.code || errorInput.message || '';
  } else if (typeof errorInput === 'string') {
    errorString = errorInput;
  }

  // Use regex to locate code formatted like auth/operation-not-allowed inside larger text or as a standalone path
  const authMatch = errorString.match(/auth\/([a-zA-Z0-9-]+)/);
  const code = authMatch ? authMatch[1] : errorString.trim();

  switch (code) {
    case 'operation-not-allowed':
      return 'Account registration is temporarily disabled (auth/operation-not-allowed). If you are the developer, please ensure that "Email/Password" and/or "Google" sign-in methods are enabled under the Authentication tab in your Firebase Console.';
    case 'user-not-found':
      return "We couldn't find an account with this email. Please check the spelling or sign up instead!";
    case 'wrong-password':
      return 'Incorrect password. If you forgot your password, please use the reset link below.';
    case 'invalid-credential':
      return 'Incorrect email or password. Please verify your login details and try again.';
    case 'email-already-in-use':
      return 'This email address is already registered with an account. Please sign in or use a different email.';
    case 'invalid-email':
      return 'Please enter a valid email address (e.g., parent@example.com).';
    case 'network-request-failed':
      return 'A connection error occurred. Please verify your internet connection and try again.';
    case 'too-many-requests':
      return 'This account has been temporarily locked due to too many failed attempts. Please reset your password or try again in a few minutes.';
    case 'internal-error':
      return 'A secure server-side error occurred. Please try again later.';
    case 'popup-closed-by-user':
      return 'The sign-in popup was closed before finishing. Please try signing in again.';
    case 'cancelled-popup-request':
      return 'The authentication popup was cancelled. Please try again.';
    default:
      return 'An unexpected authentication error occurred. Please check your credentials and try again.';
  }
}
