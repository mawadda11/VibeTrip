// Firestore security rules test for VibeTrip (profiles and saved plans).
// Uses two throwaway accounts (A and B) and the Firestore REST API to check that:
//  - users can only read/write their own profile and plans,
//  - invalid data (wrong types, too long, extra fields, public profiles) is rejected,
//  - saved plans can only change their date and note,
//  - timestamps must be server time; basic group checks (details in groups-rules.test.mjs).
// Run after publishing firestore.rules:  node tests/e2e/rules.test.mjs
// No browser or dev server is needed. Credentials come from .env and are never printed.
import {
  PROJECT_ID,
  SERVER_TIME,
  createChecker,
  createTestUser,
  deleteTestUser,
  firestore,
  queryCollection,
} from './helpers.mjs';

const { check, finish } = createChecker('Firestore rules');
const ALLOWED = 200;
const DENIED = 403;

/** Builds a valid profile document for a test user. */
function profileFor(user, overrides = {}) {
  return {
    displayName: 'Rules Tester',
    email: user.email,
    city: '',
    bio: '',
    favoriteMoods: [],
    privacy: { showCity: false, showFavoriteMoods: false },
    isPublic: false,
    createdAt: SERVER_TIME,
    ...overrides,
  };
}

/** Builds a valid saved-plan document for a test user. */
function planFor(user, overrides = {}) {
  return {
    userId: user.uid,
    placeId: 'rules-test-place',
    name: 'National Museum',
    localName: 'المتحف الوطني',
    address: 'King Saud Road, Riyadh',
    category: 'entertainment.museum',
    mood: 'culture',
    city: 'Riyadh',
    lat: 24.6478,
    lon: 46.7105,
    wikidataId: '',
    plannedDate: '',
    note: '',
    createdAt: SERVER_TIME,
    ...overrides,
  };
}

/** Records one check that expects a given HTTP status. */
function expectStatus(name, result, expected) {
  check(name, result.status === expected, `HTTP ${result.status}`);
}

const userA = await createTestUser('rules-a');
const userB = await createTestUser('rules-b');
const planIdA = `${userA.uid}_rules-test-place`;

try {
  // ---------- Profiles ----------
  expectStatus('A creates own valid profile', await firestore('PATCH', `users/${userA.uid}`, userA.idToken, profileFor(userA)), ALLOWED);
  expectStatus('A reads own profile', await firestore('GET', `users/${userA.uid}`, userA.idToken), ALLOWED);
  expectStatus('B cannot read A\'s profile', await firestore('GET', `users/${userA.uid}`, userB.idToken), DENIED);
  expectStatus(
    'B cannot overwrite A\'s profile',
    await firestore('PATCH', `users/${userA.uid}`, userB.idToken, profileFor(userA, { bio: 'hacked' })),
    DENIED,
  );

  const anonymous = await fetch(
    `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents/users/${userA.uid}`,
  );
  check('Signed-out visitor cannot read a profile', anonymous.status === DENIED, `HTTP ${anonymous.status}`);

  expectStatus(
    'B cannot create a profile with someone else\'s email',
    await firestore('PATCH', `users/${userB.uid}`, userB.idToken, profileFor(userB, { email: userA.email })),
    DENIED,
  );
  expectStatus(
    'B cannot create a public profile',
    await firestore('PATCH', `users/${userB.uid}`, userB.idToken, profileFor(userB, { isPublic: true })),
    DENIED,
  );
  expectStatus(
    'B cannot add unknown fields (e.g. role)',
    await firestore('PATCH', `users/${userB.uid}`, userB.idToken, profileFor(userB, { role: 'admin' })),
    DENIED,
  );
  expectStatus(
    'B cannot choose their own creation date',
    await firestore('PATCH', `users/${userB.uid}`, userB.idToken, profileFor(userB, { createdAt: new Date('2020-01-01T00:00:00Z') })),
    DENIED,
  );
  expectStatus('B creates own valid profile', await firestore('PATCH', `users/${userB.uid}`, userB.idToken, profileFor(userB)), ALLOWED);

  // Like the app, every profile update also sets updatedAt to the server time.
  const update = (data) => {
    const fields = { updatedAt: SERVER_TIME, ...data };
    return firestore('PATCH', `users/${userA.uid}`, userA.idToken, fields, { updateMask: Object.keys(fields) });
  };
  expectStatus(
    'A updates name, city, bio, moods and privacy',
    await update({
      displayName: 'Rules Tester Updated',
      city: 'Jeddah',
      bio: 'Loves museums',
      favoriteMoods: ['culture', 'relax'],
      privacy: { showCity: true, showFavoriteMoods: false },
    }),
    ALLOWED,
  );
  expectStatus('Bio longer than 200 characters is rejected', await update({ bio: 'x'.repeat(201) }), DENIED);
  expectStatus('Empty display name is rejected', await update({ displayName: '' }), DENIED);
  expectStatus('Unknown mood is rejected', await update({ favoriteMoods: ['party'] }), DENIED);
  expectStatus('Email cannot be changed', await update({ email: 'someone.else@example.com' }), DENIED);
  expectStatus('Profile cannot be made public', await update({ isPublic: true }), DENIED);
  expectStatus('Fake "updated at" date is rejected', await update({ bio: 'ok', updatedAt: new Date('2020-01-01T00:00:00Z') }), DENIED);
  expectStatus('Legacy favoriteMood must be a short text', await update({ favoriteMood: 'x'.repeat(100) }), DENIED);
  expectStatus('Privacy settings must be true/false', await update({ privacy: { showCity: 'yes', showFavoriteMoods: false } }), DENIED);

  // ---------- Saved plans ----------
  expectStatus('A saves a plan with id "<uid>_<placeId>"', await firestore('PATCH', `plans/${planIdA}`, userA.idToken, planFor(userA)), ALLOWED);
  expectStatus(
    'Plan with a wrong document id is rejected',
    await firestore('PATCH', `plans/random-id-123`, userA.idToken, planFor(userA)),
    DENIED,
  );
  expectStatus(
    'A cannot save a plan in B\'s name',
    await firestore('PATCH', `plans/${userB.uid}_rules-test-place`, userA.idToken, planFor(userB)),
    DENIED,
  );
  expectStatus(
    'Plan with a fake creation date is rejected',
    await firestore('PATCH', `plans/${userA.uid}_dated-place`, userA.idToken, planFor(userA, { placeId: 'dated-place', createdAt: new Date('2020-01-01T00:00:00Z') })),
    DENIED,
  );
  expectStatus(
    'Plan with an unknown mood is rejected',
    await firestore('PATCH', `plans/${userA.uid}_other-place`, userA.idToken, planFor(userA, { placeId: 'other-place', mood: 'party' })),
    DENIED,
  );

  expectStatus('B cannot read A\'s plan', await firestore('GET', `plans/${planIdA}`, userB.idToken), DENIED);
  expectStatus(
    'B cannot edit A\'s plan',
    await firestore('PATCH', `plans/${planIdA}`, userB.idToken, { note: 'hi', updatedAt: SERVER_TIME }, { updateMask: ['note', 'updatedAt'] }),
    DENIED,
  );
  expectStatus('B cannot delete A\'s plan', await firestore('DELETE', `plans/${planIdA}`, userB.idToken), DENIED);

  const editPlan = (data) => {
    const fields = { updatedAt: SERVER_TIME, ...data };
    return firestore('PATCH', `plans/${planIdA}`, userA.idToken, fields, { updateMask: Object.keys(fields) });
  };
  expectStatus(
    'A updates the plan date and note',
    await editPlan({ plannedDate: '2030-01-15', note: 'Meet at the main gate' }),
    ALLOWED,
  );
  expectStatus('Badly formatted date is rejected', await editPlan({ plannedDate: '15/01/2030' }), DENIED);
  expectStatus('Note longer than 300 characters is rejected', await editPlan({ note: 'x'.repeat(301) }), DENIED);
  expectStatus('Place name cannot be edited after saving', await editPlan({ name: 'Different place' }), DENIED);
  expectStatus('Plan owner cannot be changed', await editPlan({ userId: userB.uid }), DENIED);
  expectStatus('Fake plan "updated at" date is rejected', await editPlan({ note: 'ok', updatedAt: new Date('2020-01-01T00:00:00Z') }), DENIED);

  const ownQuery = await queryCollection('plans', 'userId', userA.uid, userA.idToken);
  const ownRows = Array.isArray(ownQuery.body) ? ownQuery.body.filter((row) => row.document) : [];
  check('A can list own plans', ownQuery.status === ALLOWED && ownRows.length === 1, `HTTP ${ownQuery.status}, ${ownRows.length} plan(s)`);
  const otherQuery = await queryCollection('plans', 'userId', userA.uid, userB.idToken);
  check('B cannot list A\'s plans', otherQuery.status === DENIED, `HTTP ${otherQuery.status}`);

  expectStatus('A deletes own plan', await firestore('DELETE', `plans/${planIdA}`, userA.idToken), ALLOWED);

  // ---------- Groups: basic checks (full coverage in groups-rules.test.mjs) ----------
  // These replaced the Phase 2 "groups are locked" checks when groups launched in Phase 3.
  const incompleteGroup = { organizerId: userA.uid, title: 'Test group', mood: 'fun', city: 'Riyadh', maxParticipants: 5 };
  expectStatus('Incomplete groups are rejected', await firestore('PATCH', 'groups/rules-test-group', userA.idToken, incompleteGroup), DENIED);
  const anonymousGroups = await fetch(
    `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents/groups/rules-test-group`,
  );
  check('Signed-out visitors cannot read groups', anonymousGroups.status === DENIED, `HTTP ${anonymousGroups.status}`);
  expectStatus(
    'Users cannot create an already-accepted join request',
    await firestore('PATCH', `joinRequests/rules-test-group_${userB.uid}`, userB.idToken, {
      groupId: 'rules-test-group', userId: userB.uid, organizerId: userA.uid, displayName: 'B', city: '',
      favoriteMoods: [], status: 'accepted', createdAt: SERVER_TIME,
    }),
    DENIED,
  );
} finally {
  // Always remove the throwaway accounts, their profiles and plans.
  await deleteTestUser(userA);
  await deleteTestUser(userB);
}

if (finish()) process.exitCode = 1; // keeps a cleanup failure (set in helpers) as well
