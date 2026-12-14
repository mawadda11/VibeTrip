/**
 * Firebase Authentication helpers.
 * Passwords are handled entirely by Firebase (hashed and never stored by us).
 */
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { auth } from '../config/firebase';

export async function registerUser({ displayName, email, password }) {
  const credential = await createUserWithEmailAndPassword(auth, email, password);
  await updateProfile(credential.user, { displayName });

  // Profile creation should not block sign-up if Firestore is not ready yet.
  try {
    // Loaded only when someone signs up, because it brings in the database code.
    const { createUserProfile } = await import('./userService');
    // Use the email exactly as Firebase stored it (the security rules compare it).
    await createUserProfile(credential.user.uid, { displayName, email: credential.user.email });
  } catch (error) {
    console.error('Could not create user profile document:', error);
  }

  return credential.user;
}

export function loginUser({ email, password }) {
  return signInWithEmailAndPassword(auth, email, password);
}

/** Updates the name stored in Firebase Authentication. */
export async function updateAuthDisplayName(displayName) {
  await updateProfile(auth.currentUser, { displayName });
}

export function logoutUser() {
  return signOut(auth);
}
