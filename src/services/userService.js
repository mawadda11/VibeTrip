/**
 * Firestore helpers for user profiles (collection: "users").
 * Profiles are private: only the owner can read or edit them (see firestore.rules).
 */
import { doc, runTransaction, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore/lite';
import { db } from '../config/firestore';

// Default privacy settings: share nothing until the user opts in (proposal section 5).
export const DEFAULT_PRIVACY = { showCity: false, showFavoriteMoods: false };

function buildNewProfile({ displayName, email }) {
  return {
    displayName,
    email,
    city: '',
    bio: '',
    favoriteMoods: [],
    privacy: { ...DEFAULT_PRIVACY },
    isPublic: false, // Profiles are never public by default.
    createdAt: serverTimestamp(),
  };
}

/** Creates the profile document right after registration. */
export async function createUserProfile(uid, { displayName, email }) {
  await setDoc(doc(db, 'users', uid), buildNewProfile({ displayName, email }));
}

/** Fills in fields that older profile documents may not have yet. */
function normalizeProfile(data) {
  return {
    displayName: data.displayName || '',
    email: data.email || '',
    city: data.city || '',
    bio: data.bio || '',
    favoriteMoods: Array.isArray(data.favoriteMoods) ? data.favoriteMoods : [],
    privacy: { ...DEFAULT_PRIVACY, ...(data.privacy || {}) },
  };
}

/**
 * Returns the user's profile. If the document is missing (e.g. sign-up
 * happened before Firestore was ready), it is created first.
 */
export async function getOrCreateUserProfile(user) {
  const ref = doc(db, 'users', user.uid);
  // A transaction makes "read, and create if missing" one safe step. If two calls run at
  // the same time (e.g. two tabs, or React's development double render), Firestore retries
  // the slower one, which then finds the profile instead of overwriting it.
  const data = await runTransaction(db, async (transaction) => {
    const snapshot = await transaction.get(ref);
    if (snapshot.exists()) return snapshot.data();

    const profile = buildNewProfile({ displayName: user.displayName || 'Traveller', email: user.email });
    transaction.set(ref, profile);
    return profile;
  });
  return normalizeProfile(data);
}

/** Saves editable profile fields. Email and creation date can never change. */
export async function updateUserProfile(uid, { displayName, city, bio, favoriteMoods, privacy }) {
  await updateDoc(doc(db, 'users', uid), {
    displayName,
    city,
    bio,
    favoriteMoods,
    privacy,
    updatedAt: serverTimestamp(),
  });
}
