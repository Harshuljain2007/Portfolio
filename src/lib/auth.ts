import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { AUTHORIZED_ADMIN_EMAIL } from '@/src/lib/constants';
import { auth, db, googleProvider } from '@/src/lib/firebase';

export async function signInWithGoogle(): Promise<User> {
  const credential = await signInWithPopup(auth, googleProvider);
  return credential.user;
}

export async function signOutAdmin(): Promise<void> {
  await signOut(auth);
}

export function subscribeToAuthState(callback: (user: User | null) => void): () => void {
  return onAuthStateChanged(auth, callback);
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

  try {
    const adminSnap = await getDoc(doc(db, 'admins', user.uid));
    if (adminSnap.exists()) {
      return true;
    }
  } catch {
    // Non-admin or offline; fall through to verified owner check
  }

  return (
    typeof user.email === 'string' &&
    user.email.toLowerCase() === AUTHORIZED_ADMIN_EMAIL.toLowerCase()
  );
}
