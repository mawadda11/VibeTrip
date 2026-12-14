/**
 * Shared Firestore instance (`db`).
 *
 * It is separate from firebase.js (sign-in) so the public pages do not download database code.
 * We use "firestore/lite": the same database, rules and functions (getDoc, runTransaction...)
 * in a much smaller package. It has no live updates (onSnapshot) or offline cache, which this
 * app does not use. If live updates are added later, change the imports in src/services and
 * here from 'firebase/firestore/lite' to 'firebase/firestore'.
 */
import { getFirestore } from 'firebase/firestore/lite';
import { app } from './firebase';

export const db = app ? getFirestore(app) : null;
