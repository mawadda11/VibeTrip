/**
 * Firebase setup.
 * Reads the keys from environment variables (see .env.example) and exports the shared
 * `app` and `auth` instances. The database is in config/firestore.js, so pages that do not
 * need it stay small.
 */
import { initializeApp } from 'firebase/app';
import { browserLocalPersistence, indexedDBLocalPersistence, initializeAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

// True only when the required keys exist, so the app can show a helpful
// message instead of crashing while the .env file is still empty.
export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId
);

export const app = isFirebaseConfigured ? initializeApp(firebaseConfig) : null;

// initializeAuth instead of getAuth: it leaves out the pop-up sign-in code we do not use.
// The session is kept in the browser's IndexedDB (or localStorage), so it survives a reload.
export const auth = app
  ? initializeAuth(app, { persistence: [indexedDBLocalPersistence, browserLocalPersistence] })
  : null;
