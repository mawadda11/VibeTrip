/**
 * Browser checks the other suites do not cover:
 *  - withdrawing a pending join request and sending it again,
 *  - the privacy switches really decide what an organizer sees,
 *  - Explore without internet (friendly error, then recovery) and photos that fail to load,
 *  - repeated searches use the request cache,
 *  - a page file that cannot be downloaded shows a message instead of a blank page.
 */
import {
  BASE_URL,
  commitWrites,
  createChecker,
  createTestUser,
  deleteTestUser,
  firestore,
  launchBrowser,
  loginThroughUi,
  SERVER_TIME,
} from './helpers.mjs';

const { check, finish } = createChecker('Edge cases');
const organizer = await createTestUser('edge-a', { displayName: 'Edge Organizer' });
const member = await createTestUser('edge-b', { displayName: 'Edge Requester' });
const groupId = `edge${Date.now()}`;
const browser = await launchBrowser();
const pageErrors = [];

async function openAs(user) {
  const page = await (await browser.newContext({ viewport: { width: 1366, height: 900 } })).newPage();
  page.on('pageerror', (error) => pageErrors.push(error.message));
  await loginThroughUi(page, user.email);
  await page.waitForURL('**/explore**', { timeout: 20000 });
  return page;
}

async function openGroup(page) {
  await page.goto(`${BASE_URL}/groups/${groupId}`);
  await page.waitForSelector('.membership-panel', { timeout: 20000 });
}

async function sendRequest(page) {
  await openGroup(page);
  await page.click('button:has-text("Request to Join")');
  await page.waitForSelector('.membership-panel [data-request-status="pending"]', { timeout: 15000 });
}

try {
  await commitWrites(organizer.idToken, [{
    path: `groups/${groupId}`,
    data: {
      organizerId: organizer.uid, organizerName: organizer.displayName, title: 'Edge case test outing',
      description: 'Temporary automated test group.', mood: 'fun', city: 'Jeddah',
      dateTime: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), maxParticipants: 4,
      meetingPlace: { name: 'Test mall', address: 'Jeddah', category: 'commercial.shopping_mall', lat: 21.54, lon: 39.17 },
      memberIds: [organizer.uid], memberNames: [organizer.displayName], status: 'active', createdAt: SERVER_TIME,
    },
  }]);
  const memberPage = await openAs(member);
  const organizerPage = await openAs(organizer);

  // ---------- Privacy: off by default ----------
  await memberPage.goto(`${BASE_URL}/profile`);
  await memberPage.click('button:has-text("Edit Profile")', { timeout: 20000 });
  await memberPage.selectOption('#profile-city', 'Taif');
  await memberPage.click('.profile-edit__moods .chip:has-text("Culture")');
  await memberPage.click('button:has-text("Save changes")');
  await memberPage.waitForSelector('.alert--success', { timeout: 10000 });
  await sendRequest(memberPage);
  await openGroup(organizerPage);
  await organizerPage.waitForSelector('.request-item', { timeout: 15000 });
  const hidden = await organizerPage.locator('.request-item').innerText();
  check('Privacy off: the organizer sees the name but not the city or moods',
    hidden.includes(member.displayName) && !hidden.includes('Taif') && !hidden.includes('Culture'));
  check('The organizer never sees the requester\'s email', !(await organizerPage.locator('main').innerText()).includes(member.email));

  // ---------- Withdraw ----------
  await memberPage.click('button:has-text("Withdraw request")');
  await memberPage.waitForSelector('button:has-text("Request to Join")', { timeout: 15000 });
  const afterWithdraw = await firestore('GET', `joinRequests/${groupId}_${member.uid}`, member.idToken);
  check('Withdrawing deletes the request, and joining is possible again', afterWithdraw.status === 404, `HTTP ${afterWithdraw.status}`);
  await openGroup(organizerPage);
  await organizerPage.waitForSelector('.requests-card');
  check('A withdrawn request disappears for the organizer', (await organizerPage.locator('.request-item').count()) === 0);

  // ---------- Privacy: switched on ----------
  await memberPage.goto(`${BASE_URL}/profile`);
  for (const id of ['privacy-city', 'privacy-moods']) {
    await memberPage.click(`#${id}`, { timeout: 20000 });
    await memberPage.waitForSelector(`#${id}[aria-checked="true"]:not([disabled])`, { timeout: 10000 });
  }
  await sendRequest(memberPage);
  await openGroup(organizerPage);
  await organizerPage.waitForSelector('.request-item', { timeout: 15000 });
  const shared = await organizerPage.locator('.request-item').innerText();
  check('Privacy on: the organizer sees the shared city and moods', shared.includes('Taif') && shared.includes('Culture'));

  // ---------- Request cache ----------
  const results = memberPage.locator('.explore-results');
  const chooseMood = (mood) => memberPage.locator('.explore-filters__moods .chip', { hasText: mood }).click();
  const loaded = (key) => memberPage.waitForSelector(`.explore-results[aria-busy="false"][data-loaded-for="${key}"]`, { timeout: 30000 });
  let placeRequests = 0;
  memberPage.on('request', (request) => { if (request.url().includes('api.geoapify.com')) placeRequests += 1; });
  await memberPage.goto(`${BASE_URL}/explore?mood=culture&city=Jeddah`);
  await loaded('Jeddah|culture|20000');
  await chooseMood('Relax');
  await loaded('Jeddah|relax|20000');
  const before = placeRequests;
  await chooseMood('Culture');
  await loaded('Jeddah|culture|20000');
  check('Going back to an earlier search makes no new request', placeRequests === before && (await results.locator('.place-card').count()) > 0);

  // ---------- Broken photos ----------
  await memberPage.route(/(thumb|upload)\.wikimedia\.org/, (route) => route.abort());
  await memberPage.goto(`${BASE_URL}/explore?mood=culture&city=Jeddah`);
  await loaded('Jeddah|culture|20000');
  await memberPage.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 400) {
      window.scrollTo(0, y);
      await new Promise((done) => setTimeout(done, 150));
    }
  });
  await memberPage.waitForTimeout(2500);
  check('A photo that cannot be loaded is replaced by the illustration', (await memberPage.locator('.place-image img').count()) === 0);
  await memberPage.unroute(/(thumb|upload)\.wikimedia\.org/);

  // ---------- Offline ----------
  await memberPage.context().setOffline(true);
  await memberPage.selectOption('#city', 'Abha');
  await memberPage.waitForSelector('.alert--error', { timeout: 15000 });
  check('Offline: Explore shows a friendly network error', /internet connection/.test(await memberPage.locator('.alert--error').innerText()));
  await memberPage.context().setOffline(false);
  await memberPage.selectOption('#city', 'Taif');
  await loaded('Taif|culture|20000');
  await memberPage.selectOption('#city', 'Abha');
  await loaded('Abha|culture|20000');
  check('Back online: the failed search works again', (await memberPage.locator('.place-card').count()) > 0);

  // ---------- Page file cannot be downloaded ----------
  check('No uncaught page errors', pageErrors.length === 0, pageErrors.join(' | '));
  await memberPage.goto(`${BASE_URL}/`);
  await memberPage.waitForSelector('.hero');
  await memberPage.route(/GroupsPage.*\.jsx?/, (route) => route.abort());
  await memberPage.click('.navbar__link[href="/groups"]');
  await memberPage.waitForSelector('.error-page', { timeout: 15000 }).catch(() => {});
  check('A page that cannot be downloaded shows a message with a Reload button', await memberPage.locator('.error-page button').isVisible());
} catch (error) {
  check('Edge case test completed without exceptions', false, error.message.split('\n')[0]);
}

await browser.close();
await deleteTestUser(organizer); // first: also removes the group and the request to it
await deleteTestUser(member);
if (finish()) process.exitCode = 1;
