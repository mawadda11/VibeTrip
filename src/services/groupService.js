/**
 * Firestore helpers for social outing groups and join requests (Phase 3).
 *
 * Collections:
 *  - groups/{groupId}                    one outing group (readable by signed-in users)
 *  - joinRequests/{groupId}_{userId}     one request per user per group (private:
 *                                        only the requester and the group organizer can read it)
 *
 * The document id "<groupId>_<userId>" makes duplicate requests impossible.
 * Every rule described here is also enforced by firestore.rules - the UI checks
 * only give friendlier messages.
 */
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore/lite';
import { db } from '../config/firestore';
import { createFriendlyError } from '../utils/firebaseErrors';
import { getSpotsLeft } from '../utils/groupUtils';

// ---------- Converters ----------

/** Firestore snapshot -> plain group object (timestamps become JS Dates). */
function toGroup(snapshot) {
  const data = snapshot.data();
  return {
    id: snapshot.id,
    ...data,
    dateTime: data.dateTime.toDate(),
    createdAt: data.createdAt?.toDate?.() || null,
  };
}

/** Firestore snapshot -> plain join request object. */
function toRequest(snapshot) {
  const data = snapshot.data();
  return {
    id: snapshot.id,
    ...data,
    favoriteMoods: data.favoriteMoods || [],
    createdAt: data.createdAt?.toDate?.() || null,
  };
}

/** Keeps only the meeting place fields we store (all public venue data from Geoapify). */
function toMeetingPlace(place) {
  return {
    name: place.name.slice(0, 150),
    address: (place.address || '').slice(0, 200),
    category: (place.category || '').slice(0, 100),
    lat: place.lat,
    lon: place.lon,
  };
}

/** The fields an organizer can set in the create/edit form. */
function toEditableFields(values) {
  return {
    title: values.title.trim(),
    description: values.description.trim(),
    mood: values.mood,
    city: values.city,
    dateTime: values.dateTime, // JS Date -> stored as a Firestore timestamp
    maxParticipants: Number(values.maxParticipants),
    meetingPlace: toMeetingPlace(values.meetingPlace),
  };
}

export function getRequestId(groupId, userId) {
  return `${groupId}_${userId}`;
}

// ---------- Groups ----------

/**
 * Creates a group. The signed-in user becomes the organizer and first participant.
 * @returns {Promise<string>} the new group id
 */
export async function createGroup(user, values) {
  const organizerName = (user.displayName || 'Traveller').slice(0, 50);
  const ref = await addDoc(collection(db, 'groups'), {
    ...toEditableFields(values),
    organizerId: user.uid,
    organizerName,
    memberIds: [user.uid],
    memberNames: [organizerName],
    status: 'active',
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

/** Returns one group, or null when it does not exist. */
export async function getGroup(groupId) {
  const snapshot = await getDoc(doc(db, 'groups', groupId));
  return snapshot.exists() ? toGroup(snapshot) : null;
}

/** All groups that are not cancelled (the Groups page filters them further). */
export async function getActiveGroups() {
  const snapshot = await getDocs(query(collection(db, 'groups'), where('status', '==', 'active')));
  return snapshot.docs.map(toGroup);
}

/** Groups the user organizes (any status). */
export async function getGroupsByOrganizer(userId) {
  const snapshot = await getDocs(query(collection(db, 'groups'), where('organizerId', '==', userId)));
  return snapshot.docs.map(toGroup).sort((a, b) => a.dateTime - b.dateTime);
}

/** Groups the user joined as a participant (excluding the ones they organize). */
export async function getJoinedGroups(userId) {
  const snapshot = await getDocs(query(collection(db, 'groups'), where('memberIds', 'array-contains', userId)));
  return snapshot.docs
    .map(toGroup)
    .filter((group) => group.organizerId !== userId)
    .sort((a, b) => a.dateTime - b.dateTime);
}

/** Organizer only: change title, description, mood, city, date, capacity or meeting place. */
export async function updateGroup(groupId, values) {
  await updateDoc(doc(db, 'groups', groupId), { ...toEditableFields(values), updatedAt: serverTimestamp() });
}

/** Organizer only: cancel the outing. Cancelled groups disappear from the Groups page. */
export async function cancelGroup(groupId) {
  await updateDoc(doc(db, 'groups', groupId), { status: 'cancelled', updatedAt: serverTimestamp() });
}

// ---------- Join requests ----------

/**
 * Sends a join request with status "pending".
 * City and favourite moods are shared with the organizer only if the
 * user turned them on in their privacy settings.
 */
export async function requestToJoin(group, user, profile) {
  const ref = doc(db, 'joinRequests', getRequestId(group.id, user.uid));
  const existing = await getDoc(ref);
  if (existing.exists()) throw createFriendlyError('You have already sent a request to join this group.');

  await setDoc(ref, {
    groupId: group.id,
    userId: user.uid,
    organizerId: group.organizerId,
    displayName: (user.displayName || 'Traveller').slice(0, 50),
    city: profile.privacy.showCity ? profile.city : '',
    favoriteMoods: profile.privacy.showFavoriteMoods ? profile.favoriteMoods : [],
    status: 'pending',
    createdAt: serverTimestamp(),
  });
}

/** The signed-in user's own request for a group, or null. */
export async function getMyRequest(groupId, userId) {
  const snapshot = await getDoc(doc(db, 'joinRequests', getRequestId(groupId, userId)));
  return snapshot.exists() ? toRequest(snapshot) : null;
}

/** Requester only: withdraw a request that is still pending. */
export async function withdrawRequest(groupId, userId) {
  await deleteDoc(doc(db, 'joinRequests', getRequestId(groupId, userId)));
}

/** Organizer only: every request for one of their groups (oldest first). */
export async function getRequestsForGroup(groupId, organizerId) {
  const snapshot = await getDocs(
    query(collection(db, 'joinRequests'), where('groupId', '==', groupId), where('organizerId', '==', organizerId))
  );
  return snapshot.docs.map(toRequest).sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
}

/** All requests the user has sent. */
export async function getMyRequests(userId) {
  const snapshot = await getDocs(query(collection(db, 'joinRequests'), where('userId', '==', userId)));
  return snapshot.docs.map(toRequest);
}

/** Pending requests waiting for this organizer, across all their groups. */
export async function getPendingRequestsForOrganizer(organizerId) {
  const snapshot = await getDocs(
    query(collection(db, 'joinRequests'), where('organizerId', '==', organizerId), where('status', '==', 'pending'))
  );
  return snapshot.docs.map(toRequest);
}

/**
 * Organizer only: accept a pending request.
 * A transaction updates the request AND adds the member to the group in one
 * atomic step. If two acceptances race for the last spot, Firestore retries
 * the slower transaction, which then sees the group is full and stops.
 */
export async function acceptRequest(groupId, userId) {
  try {
    await acceptInTransaction(groupId, userId);
  } catch (error) {
    // When two approvals race, the slower one may be rejected by the security rules
    // (the group changed under it) instead of being retried. Explain why to the organizer.
    if (error.code === 'permission-denied') {
      const group = await getGroup(groupId);
      if (group && getSpotsLeft(group) === 0) throw createFriendlyError('This group is full - no spots are left.');
      if (group?.memberIds.includes(userId)) throw createFriendlyError('This person is already a participant.');
    }
    throw error;
  }
}

/** The transaction behind acceptRequest. */
async function acceptInTransaction(groupId, userId) {
  const groupRef = doc(db, 'groups', groupId);
  const requestRef = doc(db, 'joinRequests', getRequestId(groupId, userId));

  await runTransaction(db, async (transaction) => {
    const groupSnapshot = await transaction.get(groupRef);
    const requestSnapshot = await transaction.get(requestRef);
    if (!groupSnapshot.exists() || !requestSnapshot.exists()) {
      throw createFriendlyError('This group or request no longer exists.');
    }

    const group = toGroup(groupSnapshot);
    const request = requestSnapshot.data();
    if (request.status !== 'pending') throw createFriendlyError('This request has already been answered.');
    if (group.status !== 'active') throw createFriendlyError('This group has been cancelled.');
    if (group.dateTime <= new Date()) throw createFriendlyError('This outing has already started.');
    if (group.memberIds.includes(userId)) throw createFriendlyError('This person is already a participant.');
    if (getSpotsLeft(group) === 0) throw createFriendlyError('This group is full - no spots are left.');

    transaction.update(requestRef, { status: 'accepted', updatedAt: serverTimestamp() });
    transaction.update(groupRef, {
      memberIds: [...group.memberIds, userId],
      memberNames: [...group.memberNames, request.displayName],
      updatedAt: serverTimestamp(),
    });
  });
}

/** Organizer only: decline a pending request (the group does not change). */
export async function declineRequest(groupId, userId) {
  await updateDoc(doc(db, 'joinRequests', getRequestId(groupId, userId)), {
    status: 'declined',
    updatedAt: serverTimestamp(),
  });
}
