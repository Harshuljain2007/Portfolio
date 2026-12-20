import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { AUTHORIZED_ADMIN_EMAIL } from '@/src/lib/constants';
import { auth, db, googleProvider } from '@/src/lib/firebase';
import { GOOGLE_FORMS_SCOPES } from '@/src/lib/googleForms';

const googleFormsProvider = new GoogleAuthProvider();
googleFormsProvider.setCustomParameters({ prompt: 'select_account' });
for (const scope of GOOGLE_FORMS_SCOPES) {
  googleFormsProvider.addScope(scope);
}

// Strict in-memory cache only (never persisted to localStorage/sessionStorage).
let cachedFormsAccessToken: string | null = null;

export async function signInWithGoogle(): Promise<User> {
  const credential = await signInWithPopup(auth, googleProvider);
  return credential.user;
}

export async function connectGoogleForms(): Promise<{ user: User; accessToken: string }> {
  const result = await signInWithPopup(auth, googleFormsProvider);
  const credential = GoogleAuthProvider.credentialFromResult(result);
  if (!credential?.accessToken) {
    throw new Error('Could not obtain a Google Forms access token. Please try again.');
  }
  cachedFormsAccessToken = credential.accessToken;
  return { user: result.user, accessToken: credential.accessToken };
}

export function getGoogleFormsAccessToken(): string | null {
  return cachedFormsAccessToken;
}

export function clearGoogleFormsAccessToken(): void {
  cachedFormsAccessToken = null;
}

export async function signOutAdmin(): Promise<void> {
  cachedFormsAccessToken = null;
  await signOut(auth);
}

export function subscribeToAuthState(callback: (user: User | null) => void): () => void {
  return onAuthStateChanged(auth, (user) => {
    if (!user) {
      cachedFormsAccessToken = null;
    }
    callback(user);
  });
}

/**
 * Verifies admin authorization against:
 * 1) Verified email matching the bootstrapped runtime owner email, OR
 * 2) Explicit UID document presence in /admins/{uid}
 * Database security rules independently enforce the same checks server-side.
 */
export async function checkIsAuthorizedAdmin(user: User | null): Promise<boolean> {
  if (!user || !user.emailVerified) {
    return false;
  }

  if (
    typeof user.email === 'string' &&
    user.email.toLowerCase() === AUTHORIZED_ADMIN_EMAIL.toLowerCase()
  ) {
    return true;
  }

  try {
    const adminSnap = await getDoc(doc(db, 'admins', user.uid));
    return adminSnap.exists();
  } catch {
    return false;
  }
}
