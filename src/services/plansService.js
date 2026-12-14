/**
 * Firestore helpers for saved outing plans (collection: "plans").
 * Each plan belongs to one user; security rules make plans private to their owner.
 * Document id = "<userId>_<placeId>" so the same place cannot be saved twice.
 */
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore/lite';
import { db } from '../config/firestore';

export function getPlanId(userId, placeId) {
  return `${userId}_${placeId}`;
}

/** Saves a place from the Explore page as a plan. Returns the saved plan. */
export async function savePlan(userId, place, city) {
  const plan = {
    userId,
    placeId: place.id,
    name: place.name.slice(0, 150),
    localName: (place.localName || '').slice(0, 150),
    address: (place.address || '').slice(0, 200),
    category: place.category || '',
    mood: place.mood,
    city,
    lat: place.lat,
    lon: place.lon,
    wikidataId: place.wikidataId || '',
    plannedDate: '', // optional, set later on the Profile page (YYYY-MM-DD)
    note: '',
    createdAt: serverTimestamp(),
  };
  const id = getPlanId(userId, place.id);
  await setDoc(doc(db, 'plans', id), plan);
  return { id, ...plan, createdAt: new Date() };
}

/** All plans of a user, newest first. */
export async function getUserPlans(userId) {
  const snapshot = await getDocs(query(collection(db, 'plans'), where('userId', '==', userId)));
  const plans = snapshot.docs.map((item) => ({
    id: item.id,
    ...item.data(),
    createdAt: item.data().createdAt?.toDate?.() || new Date(),
  }));
  // Sorted here instead of with orderBy(), so no extra Firestore index is needed.
  return plans.sort((a, b) => b.createdAt - a.createdAt);
}

/** Only the date and note can be changed (enforced by the security rules too). */
export async function updatePlan(planId, { plannedDate, note }) {
  await updateDoc(doc(db, 'plans', planId), { plannedDate, note, updatedAt: serverTimestamp() });
}

export async function deletePlan(planId) {
  await deleteDoc(doc(db, 'plans', planId));
}
