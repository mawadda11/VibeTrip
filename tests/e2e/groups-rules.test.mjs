// Firestore security rules test for social groups and join requests (Phase 3).
// Uses four throwaway accounts (A = organizer, B, C, D) and the Firestore REST API,
// so the rules are tested directly - not through the UI - and must block:
//  - invalid groups (capacity, dates, cities, moods, fields, fake timestamps),
//  - edits by non-organizers and changes to the organizer or membership,
//  - duplicate / self-approved / unauthorized join requests,
//  - membership changes without an accepted request, duplicates and overbooking,
//  - stale or concurrent approvals for the last spot, and joining cancelled/expired groups.
// Run after publishing firestore.rules:  node tests/e2e/groups-rules.test.mjs
import {
  PROJECT_ID,
  SERVER_TIME,
  commitWrites,
  createChecker,
  createTestUser,
  deleteTestUser,
  firestore,
  getServerTime,
  queryDocs,
  queryWhere,
} from './helpers.mjs';

const { check, finish } = createChecker('Group rules');
const ALLOWED = 200;
const DENIED = 403;
const DAY = 24 * 60 * 60 * 1000;
const RUN = `rt${Date.now()}`; // unique prefix for this run's group ids

/** Builds a valid new group for an organizer. */
function groupFor(user, overrides = {}) {
  return {
    organizerId: user.uid,
    organizerName: user.displayName,
    title: 'Rules test outing',
    description: 'Automated security rules test group.',
    mood: 'relax',
    city: 'Riyadh',
    dateTime: new Date(Date.now() + 3 * DAY),
    maxParticipants: 3,
    meetingPlace: { name: 'Test Café', address: 'Olaya Street, Riyadh', category: 'catering.cafe', lat: 24.69, lon: 46.68 },
    memberIds: [user.uid],
    memberNames: [user.displayName],
    status: 'active',
    createdAt: SERVER_TIME,
    ...overrides,
  };
}

/** Builds a valid pending join request. */
function requestFor(user, groupId, organizer, overrides = {}) {
  return {
    groupId,
    userId: user.uid,
    organizerId: organizer.uid,
    displayName: user.displayName,
    city: '',
    favoriteMoods: [],
    status: 'pending',
    createdAt: SERVER_TIME,
    ...overrides,
  };
}

/** The two writes an organizer commits together to accept a request (like acceptRequest in the app). */
function acceptWrites(groupId, user, memberIds, memberNames) {
  return [
    { path: `joinRequests/${groupId}_${user.uid}`, data: { status: 'accepted', updatedAt: SERVER_TIME }, updateMask: ['status', 'updatedAt'] },
    {
      path: `groups/${groupId}`,
      data: { memberIds, memberNames, updatedAt: SERVER_TIME },
      updateMask: ['memberIds', 'memberNames', 'updatedAt'],
    },
  ];
}

function expectStatus(name, result, expected) {
  check(name, result.status === expected, `HTTP ${result.status}`);
}

const memberIdsOf = (document) => (document.fields.memberIds.arrayValue.values || []).map((value) => value.stringValue);

const organizer = await createTestUser('grules-a', { displayName: 'Rules Organizer' });
const userB = await createTestUser('grules-b', { displayName: 'Rules Member B' });
const userC = await createTestUser('grules-c', { displayName: 'Rules Member C' });
const userD = await createTestUser('grules-d', { displayName: 'Rules Member D' });

const g1 = `${RUN}_g1`;
const createGroup = (id, data, user = organizer) => firestore('PATCH', `groups/${id}`, user.idToken, data);
const sendRequest = (user, groupId, overrides) =>
  firestore('PATCH', `joinRequests/${groupId}_${user.uid}`, user.idToken, requestFor(user, groupId, organizer, overrides));
const editGroup = (groupId, data, user = organizer) => {
  const fields = { updatedAt: SERVER_TIME, ...data };
  return firestore('PATCH', `groups/${groupId}`, user.idToken, fields, { updateMask: Object.keys(fields) });
};
const answerRequest = (groupId, requester, status, user = organizer) =>
  firestore('PATCH', `joinRequests/${groupId}_${requester.uid}`, user.idToken, { status, updatedAt: SERVER_TIME }, {
    updateMask: ['status', 'updatedAt'],
  });

try {
  // ---------- Creating groups ----------
  expectStatus('Organizer creates a valid group', await createGroup(g1, groupFor(organizer)), ALLOWED);
  expectStatus('Signed-in users can browse groups', await firestore('GET', `groups/${g1}`, userB.idToken), ALLOWED);
  const anonymous = await fetch(
    `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents/groups/${g1}`
  );
  check('Signed-out visitors cannot read groups', anonymous.status === DENIED, `HTTP ${anonymous.status}`);

  const invalidGroups = [
    ['More than 10 participants is rejected', { maxParticipants: 11 }],
    ['Fewer than 2 participants is rejected', { maxParticipants: 1 }],
    ['A date in the past is rejected', { dateTime: new Date(Date.now() - DAY) }],
    ['A date more than a year ahead is rejected', { dateTime: new Date(Date.now() + 400 * DAY) }],
    ['Creating a group in someone else\'s name is rejected', { organizerId: userB.uid }],
    ['A new group cannot start with other members', { memberIds: [organizer.uid, userB.uid], memberNames: ['A', 'B'] }],
    ['A new group cannot start cancelled', { status: 'cancelled' }],
    ['Unsupported city is rejected', { city: 'Paris' }],
    ['Unknown mood is rejected', { mood: 'party' }],
    ['Too-short title is rejected', { title: 'Hi' }],
    ['Meeting place with extra fields is rejected', { meetingPlace: { name: 'X', address: '', category: '', lat: 1, lon: 1, homeAddress: 'secret' } }],
    ['Fake creation date is rejected', { createdAt: new Date('2020-01-01T00:00:00Z') }],
    ['Unknown fields (e.g. featured) are rejected', { featured: true }],
  ];
  for (const [index, [name, overrides]] of invalidGroups.entries()) {
    expectStatus(name, await createGroup(`${RUN}_bad${index}`, groupFor(organizer, overrides)), DENIED);
  }

  // ---------- Editing groups ----------
  expectStatus('Non-organizer cannot edit a group', await editGroup(g1, { title: 'Hijacked title' }, userB), DENIED);
  expectStatus('Organizer edits title and description', await editGroup(g1, { title: 'Edited outing', description: 'Updated by the organizer.' }), ALLOWED);
  expectStatus('Organizer cannot be changed', await editGroup(g1, { organizerId: userB.uid }), DENIED);
  expectStatus('Fake "updated at" date is rejected', await editGroup(g1, { title: 'Edited again', updatedAt: new Date('2020-01-01T00:00:00Z') }), DENIED);
  expectStatus(
    'Organizer cannot add members without an accepted request',
    await editGroup(g1, { memberIds: [organizer.uid, userB.uid], memberNames: [organizer.displayName, userB.displayName] }),
    DENIED,
  );

  // ---------- Join requests ----------
  expectStatus('B sends a valid pending request', await sendRequest(userB, g1), ALLOWED);
  expectStatus('Duplicate request from B is rejected', await sendRequest(userB, g1, { displayName: 'Again' }), DENIED);
  expectStatus('A request cannot start as accepted', await sendRequest(userC, g1, { status: 'accepted' }), DENIED);
  expectStatus(
    'Request id must be "<groupId>_<uid>"',
    await firestore('PATCH', `joinRequests/${g1}_someone`, userC.idToken, requestFor(userC, g1, organizer)),
    DENIED,
  );
  expectStatus(
    'Organizer cannot request to join their own group',
    await firestore('PATCH', `joinRequests/${g1}_${organizer.uid}`, organizer.idToken, requestFor(organizer, g1, organizer)),
    DENIED,
  );
  expectStatus('Request with a wrong organizer is rejected', await sendRequest(userD, g1, { organizerId: userB.uid }), DENIED);
  expectStatus('C sends a valid pending request', await sendRequest(userC, g1), ALLOWED);

  expectStatus('Organizer can read a request', await firestore('GET', `joinRequests/${g1}_${userB.uid}`, organizer.idToken), ALLOWED);
  expectStatus('Other users cannot read someone\'s request', await firestore('GET', `joinRequests/${g1}_${userB.uid}`, userC.idToken), DENIED);
  expectStatus(
    'Users cannot probe whether someone else requested',
    await firestore('GET', `joinRequests/${g1}_${userD.uid}`, userC.idToken),
    DENIED,
  );
  expectStatus('Users can check their own (missing) request', await firestore('GET', `joinRequests/${g1}_${userD.uid}`, userD.idToken), 404);
  const ownList = await queryWhere('joinRequests', [['userId', userB.uid]], userB.idToken);
  check('B can list own requests', ownList.status === ALLOWED && queryDocs(ownList).length === 1, `HTTP ${ownList.status}`);
  const otherList = await queryWhere('joinRequests', [['groupId', g1]], userC.idToken);
  check('Non-organizer cannot list a group\'s requests', otherList.status === DENIED, `HTTP ${otherList.status}`);
  const organizerList = await queryWhere('joinRequests', [['groupId', g1], ['organizerId', organizer.uid]], organizer.idToken);
  check('Organizer can list the group\'s requests', organizerList.status === ALLOWED && queryDocs(organizerList).length === 2, `HTTP ${organizerList.status}`);

  // ---------- Answering requests ----------
  expectStatus('B cannot approve their own request', await answerRequest(g1, userB, 'accepted', userB), DENIED);
  expectStatus('Another user cannot decline B\'s request', await answerRequest(g1, userB, 'declined', userC), DENIED);
  expectStatus('Accepting without adding the member is rejected', await answerRequest(g1, userB, 'accepted'), DENIED);
  expectStatus(
    'Adding the member without accepting the request is rejected',
    await editGroup(g1, { memberIds: [organizer.uid, userB.uid], memberNames: [organizer.displayName, userB.displayName] }),
    DENIED,
  );
  expectStatus(
    'Member name must match the request',
    await commitWrites(organizer.idToken, acceptWrites(g1, userB, [organizer.uid, userB.uid], [organizer.displayName, 'Fake Name'])),
    DENIED,
  );
  expectStatus(
    'Organizer accepts B atomically (request + membership)',
    await commitWrites(organizer.idToken, acceptWrites(g1, userB, [organizer.uid, userB.uid], [organizer.displayName, userB.displayName])),
    ALLOWED,
  );
  const afterAccept = await firestore('GET', `groups/${g1}`, organizer.idToken);
  check('Group now has 2 participants', memberIdsOf(afterAccept.body).join() === [organizer.uid, userB.uid].join());
  expectStatus('Accepted member cannot request again', await sendRequest(userB, g1), DENIED);
  expectStatus('Organizer declines C', await answerRequest(g1, userC, 'declined'), ALLOWED);
  expectStatus(
    'A declined request cannot be accepted later',
    await commitWrites(organizer.idToken, acceptWrites(g1, userC, [organizer.uid, userB.uid, userC.uid], [organizer.displayName, userB.displayName, userC.displayName])),
    DENIED,
  );
  expectStatus('Declined user cannot send a new request', await sendRequest(userC, g1), DENIED);

  // Fill the last spot with D, then test capacity.
  expectStatus('D sends a valid pending request', await sendRequest(userD, g1), ALLOWED);
  expectStatus(
    'Duplicate participant is rejected',
    await commitWrites(organizer.idToken, acceptWrites(g1, userD, [organizer.uid, userB.uid, userB.uid], [organizer.displayName, userB.displayName, userB.displayName])),
    DENIED,
  );
  expectStatus(
    'Organizer accepts D (group is now full: 3 of 3)',
    await commitWrites(organizer.idToken, acceptWrites(g1, userD, [organizer.uid, userB.uid, userD.uid], [organizer.displayName, userB.displayName, userD.displayName])),
    ALLOWED,
  );
  expectStatus('Capacity cannot go below the participant count', await editGroup(g1, { maxParticipants: 2 }), DENIED);
  expectStatus('Capacity can be raised', await editGroup(g1, { maxParticipants: 4 }), ALLOWED);
  expectStatus('Accepted member cannot delete their accepted request', await firestore('DELETE', `joinRequests/${g1}_${userB.uid}`, userB.idToken), DENIED);

  // ---------- Full groups and the last spot ----------
  const g2 = `${RUN}_g2`;
  expectStatus('Organizer creates a 2-person group', await createGroup(g2, groupFor(organizer, { maxParticipants: 2 })), ALLOWED);
  await sendRequest(userB, g2);
  await sendRequest(userC, g2);
  // Both acceptances are built from the same state (1 member, 1 spot left) and sent at the same time.
  const [raceB, raceC] = await Promise.all([
    commitWrites(organizer.idToken, acceptWrites(g2, userB, [organizer.uid, userB.uid], [organizer.displayName, userB.displayName])),
    commitWrites(organizer.idToken, acceptWrites(g2, userC, [organizer.uid, userC.uid], [organizer.displayName, userC.displayName])),
  ]);
  const raceWins = [raceB, raceC].filter((result) => result.status === ALLOWED).length;
  check('Concurrent approvals for the last spot: exactly one succeeds', raceWins === 1, `HTTP ${raceB.status} / ${raceC.status}`);
  const g2Members = memberIdsOf((await firestore('GET', `groups/${g2}`, organizer.idToken)).body);
  check('Group never exceeds its capacity', g2Members.length === 2, `${g2Members.length} members`);
  const loser = raceB.status === ALLOWED ? userC : userB;
  expectStatus(
    'Overbooking a full group is rejected',
    await commitWrites(organizer.idToken, acceptWrites(g2, loser, [...g2Members, loser.uid], [organizer.displayName, 'x', loser.displayName])),
    DENIED,
  );
  expectStatus('Requests to a full group are rejected', await sendRequest(userD, g2), DENIED);

  // ---------- Withdraw, cancel, expired, delete ----------
  const g3 = `${RUN}_g3`;
  await createGroup(g3, groupFor(organizer));
  await sendRequest(userB, g3);
  expectStatus('Requester can withdraw a pending request', await firestore('DELETE', `joinRequests/${g3}_${userB.uid}`, userB.idToken), ALLOWED);
  expectStatus('Active group cannot be deleted', await firestore('DELETE', `groups/${g3}`, organizer.idToken), DENIED);
  expectStatus('Non-organizer cannot cancel a group', await editGroup(g3, { status: 'cancelled' }, userB), DENIED);
  expectStatus('Organizer cancels the group', await editGroup(g3, { status: 'cancelled' }), ALLOWED);
  expectStatus('A cancelled group cannot be reopened', await editGroup(g3, { status: 'active' }), DENIED);
  expectStatus('A cancelled group cannot be edited', await editGroup(g3, { title: 'Back again' }), DENIED);
  expectStatus('Requests to a cancelled group are rejected', await sendRequest(userD, g3), DENIED);

  const g4 = `${RUN}_g4`;
  expectStatus(
    'Organizer creates a group starting in a few seconds',
    await createGroup(g4, groupFor(organizer, { dateTime: new Date((await getServerTime()) + 8000) })),
    ALLOWED,
  );
  await new Promise((resolve) => setTimeout(resolve, 10000));
  expectStatus('Requests to an expired group are rejected', await sendRequest(userD, g4), DENIED);
} finally {
  // The organizer goes first: cleanup cancels and deletes their groups and every request to them.
  await deleteTestUser(organizer);
  await deleteTestUser(userB);
  await deleteTestUser(userC);
  await deleteTestUser(userD);
}

if (finish()) process.exitCode = 1;
