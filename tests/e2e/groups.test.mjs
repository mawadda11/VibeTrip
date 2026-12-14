/**
 * Social groups browser test (Phase 3), using five separate accounts in separate
 * browser sessions:
 *   A = organizer, B = accepted member, C = declined, D and E = race for the last spot.
 * Covers: create-group validation, meeting place selection, browsing/search/filters,
 * join requests, duplicate prevention, accept/decline, spots left, capacity, concurrent
 * approvals, unauthorized actions, request privacy, editing, cancelling, Profile
 * sections, session persistence and mobile layouts. Every value is also checked in Firestore.
 */
import {
  BASE_URL,
  createChecker,
  createTestUser,
  deleteTestUser,
  firestore,
  launchBrowser,
  loginThroughUi,
} from './helpers.mjs';

const { check, finish } = createChecker('Groups');
const DAY = 24 * 60 * 60 * 1000;
const RUN = `vt${Date.now().toString(36)}`; // unique word so searches only find this run's group
const TITLE = `Sunset walk ${RUN}`;
const DESCRIPTION = `Relaxed evening walk and coffee, test marker ${RUN}desc.`;

/** YYYY-MM-DD in Saudi time, `days` from now. */
const saudiDate = (days) => new Date(Date.now() + days * DAY + 3 * 60 * 60 * 1000).toISOString().slice(0, 10);

const users = {
  a: await createTestUser('groups-a', { displayName: 'Amal Organizer' }),
  b: await createTestUser('groups-b', { displayName: 'Basma Member' }),
  c: await createTestUser('groups-c', { displayName: 'Chadi Declined' }),
  d: await createTestUser('groups-d', { displayName: 'Dana Racer' }),
  e: await createTestUser('groups-e', { displayName: 'Eyad Racer' }),
};

const browser = await launchBrowser();
const pageErrors = [];

/** Opens a separate signed-in browser session for a user. */
async function openAs(user) {
  const context = await browser.newContext({ viewport: { width: 1366, height: 900 } });
  const page = await context.newPage();
  page.on('pageerror', (error) => pageErrors.push(`${user.displayName}: ${error.message}`));
  await loginThroughUi(page, user.email);
  await page.waitForURL('**/explore', { timeout: 20000 });
  return page;
}

/** Opens the Groups page and waits until groups are loaded. */
async function openGroups(page) {
  await page.goto(`${BASE_URL}/groups`);
  await page.waitForSelector('.groups-results[aria-busy="false"]', { timeout: 20000 });
}

/** Opens a group's details page and waits for it. */
async function openGroup(page, groupId) {
  await page.goto(`${BASE_URL}/groups/${groupId}`);
  await page.waitForSelector('.membership-panel', { timeout: 20000 });
}

/** Number of visible group cards for this run's group after a filter change. */
async function ourCardCount(page) {
  await page.waitForTimeout(150);
  return page.locator('.group-card', { hasText: RUN }).count();
}

/** Calls an app service function inside the user's page (same Firebase session as the UI). */
function callService(page, name, ...args) {
  return page.evaluate(
    async ({ name, args }) => {
      const service = await import('/src/services/groupService.js');
      try {
        await service[name](...args);
        return 'ok';
      } catch (error) {
        return `error: ${error.code || ''} ${error.message}`;
      }
    },
    { name, args }
  );
}

const getGroupDoc = async (groupId) => (await firestore('GET', `groups/${groupId}`, users.a.idToken)).body.fields;
const memberIds = (fields) => (fields.memberIds.arrayValue.values || []).map((value) => value.stringValue);
const requestStatus = async (groupId, user) =>
  (await firestore('GET', `joinRequests/${groupId}_${user.uid}`, user.idToken)).body.fields?.status?.stringValue;

let groupId = '';

try {
  const pageA = await openAs(users.a);

  // ---------- Create group: validation ----------
  await openGroups(pageA);
  check('Groups page loads with a Create Group button', await pageA.locator('a:has-text("Create Group")').isVisible());
  await pageA.click('a:has-text("Create Group")');
  await pageA.waitForURL('**/groups/new');
  await pageA.click('button:has-text("Publish Outing Group")');
  const emptyErrors = await pageA.locator('.form-field__error').count();
  check('Empty form shows inline errors for every required field', emptyErrors >= 7, `${emptyErrors} errors`);
  check('Focus moves to the first invalid field', (await pageA.evaluate(() => document.activeElement?.id)) === 'group-title');

  await pageA.fill('#group-title', TITLE);
  await pageA.fill('#group-description', DESCRIPTION);
  await pageA.selectOption('#group-mood-select', 'relax');
  await pageA.selectOption('#group-city-select', 'Riyadh');
  await pageA.fill('#group-date-input', saudiDate(-1));
  await pageA.fill('#group-time-input', '18:30');
  await pageA.fill('#group-max', '11');
  await pageA.click('button:has-text("Publish Outing Group")');
  const formText = await pageA.locator('.group-form').innerText();
  check('Past date is rejected', /in the future/.test(formText));
  check('More than 10 participants is rejected', /between 2 and 10/.test(formText));
  await pageA.fill('#group-max', '1');
  await pageA.click('button:has-text("Publish Outing Group")');
  check('Fewer than 2 participants is rejected', /between 2 and 10/.test(await pageA.locator('.group-form').innerText()));

  // ---------- Meeting place suggestions ----------
  await pageA.waitForSelector('.meeting-option', { timeout: 25000 });
  const optionCount = await pageA.locator('.meeting-option').count();
  const mapLinks = await pageA.locator('.meeting-option__map').evaluateAll((links) => links.map((link) => link.href));
  check('Public meeting places are suggested for Riyadh + Relax', optionCount > 0, `${optionCount} places`);
  check('Each suggestion has a working OpenStreetMap link', mapLinks.length === optionCount && mapLinks.every((href) => href.startsWith('https://www.openstreetmap.org/?mlat=')));
  check('A disclaimer says venues are not guaranteed', /cannot guarantee/.test(await pageA.locator('.meeting-picker').innerText()));
  const chosenPlace = (await pageA.locator('.meeting-option__name').first().innerText()).split(' · ')[0].trim();
  await pageA.locator('.meeting-option__label').first().click();
  check('Selecting a meeting place marks it as chosen', (await pageA.locator('.meeting-option--selected').count()) === 1);

  // ---------- Create group: success ----------
  await pageA.fill('#group-date-input', saudiDate(2));
  await pageA.fill('#group-max', '3');
  await pageA.click('button:has-text("Publish Outing Group")');
  await pageA.waitForURL(/\/groups\/[A-Za-z0-9]{15,}$/, { timeout: 20000 });
  groupId = new URL(pageA.url()).pathname.split('/').pop();
  await pageA.waitForSelector('.membership-panel', { timeout: 20000 });
  check('Creating redirects to the new group with a confirmation', /published/.test(await pageA.locator('.alert--success').innerText().catch(() => '')));
  const summaryA = await pageA.locator('.group-summary').innerText();
  check('Details show title, capacity and meeting place', summaryA.includes(TITLE) && summaryA.includes('1 / 3 participants') && summaryA.includes(chosenPlace));
  check('Organizer sees Edit / Cancel and no join button',
    (await pageA.locator('button:has-text("Edit group")').isVisible()) && (await pageA.locator('button:has-text("Request to Join")').count()) === 0);
  let doc = await getGroupDoc(groupId);
  check('Firestore: organizer is the first participant of an active group',
    doc.organizerId.stringValue === users.a.uid && memberIds(doc).join() === users.a.uid && doc.status.stringValue === 'active'
      && doc.maxParticipants.integerValue === '3' && doc.meetingPlace.mapValue.fields.name.stringValue === chosenPlace);

  // ---------- Browse, search and filter (as B) ----------
  const pageB = await openAs(users.b);
  await openGroups(pageB);
  await pageB.fill('#group-search', RUN);
  check('Search by title finds the group', (await ourCardCount(pageB)) === 1);
  const card = await pageB.locator('.group-card', { hasText: RUN }).innerText();
  check('Card shows organizer, capacity, spots and status',
    card.includes('Amal Organizer') && card.includes('1/3 · 2 spots left') && card.includes('Open') && card.includes('Riyadh'));
  await pageB.fill('#group-search', `${RUN}desc`);
  check('Search by description finds the group', (await ourCardCount(pageB)) === 1);
  await pageB.fill('#group-search', RUN);
  const filterCases = [
    ['#group-mood', 'fun', 0], ['#group-mood', 'relax', 1],
    ['#group-city', 'Jeddah', 0], ['#group-city', 'Riyadh', 1],
    ['#group-availability', 'full', 0], ['#group-availability', 'open', 1],
    ['#group-date', 'past', 0], ['#group-date', 'today', 0], ['#group-date', 'week', 1],
  ];
  const filterFailures = [];
  for (const [selector, value, expected] of filterCases) {
    await pageB.selectOption(selector, value);
    if ((await ourCardCount(pageB)) !== expected) filterFailures.push(`${selector}=${value}`);
  }
  check('Mood, city, availability and date filters work', filterFailures.length === 0, filterFailures.join(', '));
  await pageB.fill('#group-search', 'zzzz-no-such-group');
  check('No results shows an empty state', await pageB.locator('.empty-state', { hasText: 'No groups match' }).isVisible());

  // ---------- Join requests ----------
  await openGroup(pageB, groupId);
  check('Visitor sees no organizer controls',
    (await pageB.locator('button:has-text("Edit group")').count()) === 0 && (await pageB.locator('.requests-card').count()) === 0);
  await pageB.click('button:has-text("Request to Join")');
  await pageB.locator('.alert--success').waitFor({ timeout: 15000 });
  // The page reloads the group after the action; wait for the new status.
  await pageB.locator('.membership-panel [data-request-status="pending"]').waitFor({ timeout: 15000 }).catch(() => {});
  check('Requesting shows a confirmation and Pending status',
    (await pageB.locator('.membership-panel [data-request-status="pending"]').count()) === 1);
  check('Join button disappears after requesting (no duplicates)', (await pageB.locator('button:has-text("Request to Join")').count()) === 0);
  check('Firestore: request saved as pending', (await requestStatus(groupId, users.b)) === 'pending');
  await pageB.reload();
  await pageB.waitForSelector('.membership-panel', { timeout: 20000 });
  check('Session and request status persist after reload', (await pageB.locator('.membership-panel [data-request-status="pending"]').count()) === 1);
  const duplicate = await pageB.evaluate(async (id) => {
    const { auth } = await import('/src/config/firebase.js');
    const service = await import('/src/services/groupService.js');
    const group = await service.getGroup(id);
    try {
      await service.requestToJoin(group, auth.currentUser, { privacy: { showCity: false, showFavoriteMoods: false }, city: '', favoriteMoods: [] });
      return 'created';
    } catch (error) {
      return error.message;
    }
  }, groupId);
  check('A second request is refused', /already sent/.test(duplicate), duplicate);

  const pageC = await openAs(users.c);
  await openGroup(pageC, groupId);
  await pageC.click('button:has-text("Request to Join")');
  await pageC.locator('.alert--success').waitFor({ timeout: 15000 });

  // ---------- Organizer answers ----------
  await openGroup(pageA, groupId);
  check('Organizer sees both pending requests', (await pageA.locator('.request-item button:has-text("Accept")').count()) === 2);
  await pageA.goto(`${BASE_URL}/profile`);
  await pageA.waitForSelector('.created-card', { timeout: 20000 });
  check('Profile: created group shows "2 pending requests"', /2 pending requests/.test(await pageA.locator('.created-card', { hasText: RUN }).innerText()));
  await pageA.locator('.created-card', { hasText: RUN }).locator('a:has-text("Manage Group")').click();
  await pageA.waitForSelector('.requests-card', { timeout: 20000 });
  check('Profile "Manage Group" opens the group', pageA.url().endsWith(`/groups/${groupId}`));

  await pageA.click(`button[aria-label="Accept ${users.b.displayName}"]`);
  await pageA.locator('.alert--success', { hasText: 'accepted' }).waitFor({ timeout: 15000 });
  await pageA.locator('.group-summary', { hasText: '2 / 3 participants' }).waitFor({ timeout: 15000 });
  check('Accepting adds the participant and updates spots left',
    (await pageA.locator('.participant-list').innerText()).includes(users.b.displayName)
      && (await pageA.locator('.group-summary').innerText()).includes('1 spot left'));
  await pageA.click(`button[aria-label="Decline ${users.c.displayName}"]`);
  await pageA.locator('.alert--success', { hasText: 'declined' }).waitFor({ timeout: 15000 });
  await pageA.locator(`.request-item[data-request-user="${users.c.uid}"] [data-request-status="declined"]`).waitFor({ timeout: 15000 });
  check('Declined request shows Declined status', true);
  doc = await getGroupDoc(groupId);
  check('Firestore: B accepted, C declined, members = organizer + B',
    (await requestStatus(groupId, users.b)) === 'accepted' && (await requestStatus(groupId, users.c)) === 'declined'
      && memberIds(doc).join() === [users.a.uid, users.b.uid].join());

  // ---------- Member and declined views, unauthorized actions ----------
  await openGroup(pageB, groupId);
  check('Accepted member sees their membership',
    /You're a participant/.test(await pageB.locator('.membership-panel').innerText())
      && (await pageB.locator('.participant-list').innerText()).includes('(you)'));
  check('Member sees no request management', (await pageB.locator('.requests-card').count()) === 0);
  const memberAccept = await callService(pageB, 'acceptRequest', groupId, users.c.uid);
  check('Member cannot accept requests (Firestore rules)', /permission/.test(memberAccept), memberAccept);
  const memberEdit = await callService(pageB, 'cancelGroup', groupId);
  check('Member cannot cancel the group (Firestore rules)', /permission/.test(memberEdit), memberEdit);
  const memberReads = await callService(pageB, 'getRequestsForGroup', groupId, users.a.uid);
  check('Member cannot read other people\'s requests', /permission/.test(memberReads), memberReads);

  await openGroup(pageC, groupId);
  check('Declined user sees Declined and cannot request again',
    (await pageC.locator('.membership-panel [data-request-status="declined"]').count()) === 1
      && (await pageC.locator('button:has-text("Request to Join")').count()) === 0);

  // ---------- Last spot: two approvals at the same time ----------
  const pageD = await openAs(users.d);
  await openGroup(pageD, groupId);
  await pageD.click('button:has-text("Request to Join")');
  await pageD.locator('.alert--success').waitFor({ timeout: 15000 });
  const pageE = await openAs(users.e);
  await openGroup(pageE, groupId);
  await pageE.click('button:has-text("Request to Join")');
  await pageE.locator('.alert--success').waitFor({ timeout: 15000 });

  await openGroup(pageA, groupId);
  const race = await pageA.evaluate(
    async ({ id, first, second }) => {
      const service = await import('/src/services/groupService.js');
      const results = await Promise.allSettled([service.acceptRequest(id, first), service.acceptRequest(id, second)]);
      return results.map((result) => (result.status === 'fulfilled' ? 'ok' : result.reason.message));
    },
    { id: groupId, first: users.d.uid, second: users.e.uid }
  );
  doc = await getGroupDoc(groupId);
  check('Concurrent approvals for the last spot: exactly one succeeds',
    race.filter((result) => result === 'ok').length === 1 && race.some((result) => /full/.test(result)), race.join(' | '));
  check('Firestore: group is exactly full (3 of 3), no duplicates',
    memberIds(doc).length === 3 && new Set(memberIds(doc)).size === 3);

  await openGroup(pageA, groupId);
  check('Organizer view shows Full and disables Accept',
    (await pageA.locator('.group-summary [data-status="full"]').count()) === 1
      && (await pageA.locator('.request-item button:has-text("Accept")').first().isDisabled()));
  await openGroups(pageB);
  await pageB.fill('#group-search', RUN);
  await pageB.selectOption('#group-availability', 'full');
  check('Groups page lists it under "Full"', (await ourCardCount(pageB)) === 1);

  // ---------- Edit ----------
  await pageA.click('button:has-text("Edit group")');
  await pageA.fill('#group-max', '2');
  await pageA.click('button:has-text("Save changes")');
  check('Capacity cannot be set below the participant count', /already has 3 participants/.test(await pageA.locator('.group-form').innerText()));
  await pageA.fill('#group-title', `${TITLE} edited`);
  await pageA.fill('#group-max', '4');
  await pageA.click('button:has-text("Save changes")');
  await pageA.locator('.alert--success', { hasText: 'updated' }).waitFor({ timeout: 15000 });
  await pageA.locator('.group-summary', { hasText: '3 / 4 participants' }).waitFor({ timeout: 15000 });
  check('Organizer edits title and capacity', (await pageA.locator('.group-summary').innerText()).includes(`${TITLE} edited`));

  // ---------- Profile sections ----------
  await pageB.goto(`${BASE_URL}/profile`);
  await pageB.waitForSelector('#joined-title', { timeout: 20000 });
  const profileB = await pageB.locator('.profile-groups__columns').innerText();
  check('Profile: member sees the joined group and an Accepted request', profileB.includes(`${TITLE} edited`) && profileB.includes('Accepted'));
  await pageC.goto(`${BASE_URL}/profile`);
  await pageC.waitForSelector('#joined-title', { timeout: 20000 });
  check('Profile: declined user sees a Declined request', (await pageC.locator('.profile-groups__columns').innerText()).includes('Declined'));
  check('Profile: no other users\' emails are shown', !(await pageC.locator('main').innerText()).includes(users.a.email));

  // ---------- Cancel ----------
  await openGroup(pageA, groupId);
  await pageA.click('button:has-text("Cancel group")');
  await pageA.click('button:has-text("Yes, cancel outing")');
  await pageA.locator('.alert--success', { hasText: 'cancelled' }).waitFor({ timeout: 15000 });
  await pageA.locator('.group-summary [data-status="cancelled"]').waitFor({ timeout: 15000 });
  check('Organizer cancels the group; Edit/Cancel disappear', (await pageA.locator('button:has-text("Edit group")').count()) === 0);
  check('Firestore: group status is cancelled', (await getGroupDoc(groupId)).status.stringValue === 'cancelled');
  await openGroups(pageB);
  await pageB.fill('#group-search', RUN);
  check('Cancelled group no longer appears on the Groups page', (await ourCardCount(pageB)) === 0);

  // ---------- Mobile layouts ----------
  const overflowPages = [];
  await pageA.setViewportSize({ width: 390, height: 844 });
  for (const path of ['/groups', '/groups/new', `/groups/${groupId}`, '/profile']) {
    await pageA.goto(`${BASE_URL}${path}`);
    await pageA.waitForSelector('main h1, main .membership-panel', { timeout: 20000 });
    await pageA.waitForTimeout(800);
    if (await pageA.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)) overflowPages.push(path);
  }
  check('No horizontal overflow on a 390px screen (groups, create, details, profile)', overflowPages.length === 0, overflowPages.join(', '));
  check('No uncaught page errors', pageErrors.length === 0, pageErrors.join(' | '));
} catch (error) {
  check('Groups test completed without exceptions', false, error.message.split('\n')[0]);
}

await browser.close();
// The organizer goes first: cleanup cancels/deletes their groups and every request to them.
for (const user of Object.values(users)) await deleteTestUser(user);
if (finish()) process.exitCode = 1; // keeps a cleanup failure (set in helpers) as well
