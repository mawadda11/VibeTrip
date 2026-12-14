/**
 * Provides the current user and the auth actions (register, login, logout)
 * to the whole app through the Context API.
 *
 * Firebase keeps the session in the browser, and onAuthStateChanged tells us
 * whenever the user logs in or out (also after a page reload).
 */
import { useEffect, useRef, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth, isFirebaseConfigured } from '../config/firebase';
import {
  loginUser,
  logoutUser,
  registerUser,
  updateAuthDisplayName,
} from '../services/authService';
import { AuthContext } from './authContext';

/** Keeps only the fields the UI needs from the Firebase user object. */
function toAppUser(firebaseUser) {
  if (!firebaseUser) return null;
  return {
    uid: firebaseUser.uid,
    email: firebaseUser.email,
    displayName: firebaseUser.displayName || '',
  };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  // While true, we do not yet know if a user is signed in (avoids wrong redirects).
  const [authLoading, setAuthLoading] = useState(isFirebaseConfigured);
  // True while sign-up is running. Firebase reports the new user before we have
  // saved their name and profile, so we wait until registration is complete.
  const registeringRef = useRef(false);

  useEffect(() => {
    if (!isFirebaseConfigured) return undefined;

    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (registeringRef.current) return; // register() publishes the user itself.
      setUser(toAppUser(firebaseUser));
      setAuthLoading(false);
    });
    return unsubscribe; // Stop listening when the provider unmounts.
  }, []);

  async function register(details) {
    registeringRef.current = true;
    try {
      await registerUser(details);
    } finally {
      registeringRef.current = false;
      // Sync with Firebase whether sign-up fully succeeded or failed half-way.
      setUser(toAppUser(auth.currentUser));
    }
  }

  /** Changes the display name in Firebase Auth and refreshes the app user. */
  async function updateName(displayName) {
    await updateAuthDisplayName(displayName);
    setUser(toAppUser(auth.currentUser));
  }

  const value = {
    user,
    authLoading,
    isFirebaseConfigured,
    register,
    login: loginUser,
    logout: logoutUser,
    updateName,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
