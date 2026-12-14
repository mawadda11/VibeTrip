/**
 * Responsive design and accessibility test for EVERY page:
 *  - no horizontal overflow at 320, 390, 768, 1024 and 1366px,
 *  - no WCAG 2.1 A/AA problems found by axe-core (labels, contrast, roles...) on phone and desktop,
 *  - keyboard: skip link, visible focus, mobile menu with Escape, focus on the first form error,
 *  - page titles, scroll position, redirect-back with filters, and consistent place card images.
 * Set E2E_SHOTS=1 to also save a screenshot of every page and width in test-results/responsive/.
 */
import { createRequire } from 'node:module';
import {
  BASE_URL,
  commitWrites,
  createChecker,
  createTestUser,
  deleteTestUser,
  ensureResultsDir,
  launchBrowser,
  loginThroughUi,
  SERVER_TIME,
} from './helpers.mjs';

const { check, finish } = createChecker('Responsive & accessibility');
const AXE_PATH = createRequire(import.meta.url).resolve('axe-core/axe.min.js');
const WIDTHS = [320, 390, 768, 1024, 1366];
const AXE_WIDTHS = [390, 1366];
const SHOTS_DIR = process.env.E2E_SHOTS === '1' ? ensureResultsDir('responsive') : '';

const organizer = await createTestUser('resp-a', { displayName: 'Abdulrahman Al-Testington Longname' });
const visitor = await createTestUser('resp-b', { displayName: 'Basma Visitor' });
const groupId = `resp${Date.now()}`;

/** A real group with long texts, and a join request, so every section has content. */
async function createSampleData() {
  const group = {
    organizerId: organizer.uid,
    organizerName: organizer.displayName,
    title: 'Responsive test outing with a deliberately long title for small screens',
    description: 'Temporary automated test group. It is deleted when the test ends.',
    mood: 'culture',
    city: 'Riyadh',
    dateTime: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
    maxParticipants: 5,
    meetingPlace: { name: 'Test meeting place', address: 'Test street, Riyadh', category: 'entertainment.museum', lat: 24.64, lon: 46.71 },
    memberIds: [organizer.uid],
    memberNames: [organizer.displayName],
    status: 'active',
    createdAt: SERVER_TIME,
  };
  const plan = {
    userId: organizer.uid, placeId: 'resp-place', name: 'Test saved place with a long name', localName: 'متحف تجريبي',
    address: 'Test street, Riyadh', category: 'entertainment.museum', mood: 'culture', city: 'Riyadh', lat: 24.64, lon: 46.71,
    wikidataId: '', plannedDate: '2020-01-15', note: 'Old note', createdAt: SERVER_TIME,
  };
  const request = {
    groupId, userId: visitor.uid, organizerId: organizer.uid, displayName: visitor.displayName, city: 'Riyadh',
    favoriteMoods: ['relax', 'fun'], status: 'pending', createdAt: SERVER_TIME,
  };
  await commitWrites(organizer.idToken, [
    { path: `groups/${groupId}`, data: group },
    { path: `plans/${organizer.uid}_resp-place`, data: plan },
  ]);
  await commitWrites(visitor.idToken, [{ path: `joinRequests/${groupId}_${visitor.uid}`, data: request }]);
}

/** Pages to check, and the element that proves the page has finished loading. */
const PUBLIC_PAGES = [
  ['home', '/', '.destination-card'],
  ['login', '/login', '#email'],
  ['register', '/register', '#confirmPassword'],
  ['credits', '/credits', '.credits-list__image'],
  ['not-found', '/no-such-page', '.empty-state'],
];
const PRIVATE_PAGES = [
  ['explore', '/explore?mood=all&city=Riyadh', '.place-card'],
  ['groups', '/groups', '.group-card'],
  ['create-group', '/groups/new', '#group-title'],
  ['group-details', `/groups/${groupId}`, '.request-item'],
  ['profile', '/profile', '.created-card'],
];

const browser = await launchBrowser();
const pageErrors = [];

async function openSession(user) {
  const context = await browser.newContext({ viewport: { width: 1366, height: 900 }, reducedMotion: 'reduce' });
  const page = await context.newPage();
  page.on('pageerror', (error) => pageErrors.push(error.message));
  if (user) {
    await loginThroughUi(page, user.email);
    await page.waitForURL('**/explore', { timeout: 20000 });
  }
  return page;
}

/** Runs axe-core on the current page. Returns short descriptions of the problems. */
async function findAccessibilityProblems(page) {
  await page.addScriptTag({ path: AXE_PATH });
  const violations = await page.evaluate(async () => {
    const result = await window.axe.run(document, {
      runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'],
    });
    return result.violations.map((item) => `${item.id} (${item.nodes.length}x: ${item.nodes[0].target.join(' ')})`);
  });
  return violations;
}

async function checkPages(page, pages) {
  for (const [name, path, readySelector] of pages) {
    const overflowing = [];
    const problems = [];
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: width < 700 ? 844 : 900 });
      await page.goto(`${BASE_URL}${path}`);
      await page.waitForSelector(readySelector, { timeout: 30000 });
      await page.waitForTimeout(900);
      const extra = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      if (extra > 1) overflowing.push(`${width}px (+${extra})`);
      if (AXE_WIDTHS.includes(width)) {
        for (const problem of await findAccessibilityProblems(page)) problems.push(`${width}px: ${problem}`);
      }
      if (SHOTS_DIR) await page.screenshot({ path: `${SHOTS_DIR}/${name}-${width}.png`, fullPage: true });
    }
    check(`${name}: no horizontal overflow at ${WIDTHS.join('/')}px`, overflowing.length === 0, overflowing.join(', '));
    check(`${name}: no accessibility problems found by axe`, problems.length === 0, problems.join(' | '));
  }
}

const focusedId = (page) => page.evaluate(() => document.activeElement?.id || document.activeElement?.className);

try {
  await createSampleData();

  // ---------- Public pages ----------
  const guest = await openSession();
  await checkPages(guest, PUBLIC_PAGES);

  // ---------- Keyboard and navigation ----------
  await guest.setViewportSize({ width: 1366, height: 900 });
  await guest.goto(`${BASE_URL}/`);
  await guest.waitForSelector('.hero');
  await guest.keyboard.press('Tab');
  check('Keyboard: the first Tab stop is the skip link', (await focusedId(guest)) === 'skip-link');
  await guest.keyboard.press('Enter');
  await guest.keyboard.press('Tab');
  check('Keyboard: the skip link jumps past the navigation', await guest.evaluate(() => Boolean(document.activeElement.closest('main'))));
  check('Keyboard: focused controls show an outline',
    await guest.evaluate(() => parseFloat(getComputedStyle(document.activeElement).outlineWidth) >= 2));

  await guest.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await guest.click('.footer a[href="/credits"]');
  await guest.waitForSelector('.credits-list');
  check('A new page opens at the top', (await guest.evaluate(() => window.scrollY)) === 0);
  check('The browser tab title changes with the page', (await guest.title()) === 'Photo credits - VibeTrip', await guest.title());

  await guest.setViewportSize({ width: 390, height: 844 });
  await guest.goto(`${BASE_URL}/`);
  await guest.locator('.navbar__toggle').focus();
  await guest.keyboard.press('Enter');
  const opened = await guest.locator('#navbar-menu').isVisible();
  await guest.keyboard.press('Escape');
  check('Keyboard: Enter opens the mobile menu, Escape closes it',
    opened && !(await guest.locator('#navbar-menu').isVisible()) && /navbar__toggle/.test(await focusedId(guest)));

  await guest.goto(`${BASE_URL}/login`);
  await guest.click('button[type=submit]');
  await guest.waitForSelector('.form-field__error');
  check('Keyboard: an invalid login form focuses the first wrong field', (await focusedId(guest)) === 'email');

  // ---------- Redirect back with filters ----------
  await guest.goto(`${BASE_URL}/`);
  await guest.click('.mood-card--fun');
  await guest.waitForURL('**/login');
  await guest.fill('#email', visitor.email);
  await guest.fill('#password', visitor.password);
  await guest.click('button[type=submit]');
  await guest.waitForURL('**/explore**', { timeout: 20000 });
  await guest.waitForTimeout(500);
  check('A mood chosen before logging in is kept after login', guest.url().includes('mood=fun'), new URL(guest.url()).search);
  await guest.context().close();

  // ---------- Protected pages ----------
  const page = await openSession(organizer);
  await checkPages(page, PRIVATE_PAGES);

  // ---------- Place cards ----------
  await page.setViewportSize({ width: 1366, height: 900 });
  const scenes = new Set();
  const sizes = new Set();
  const badLabels = [];
  for (const mood of ['relax', 'adventure', 'fun', 'culture']) {
    await page.goto(`${BASE_URL}/explore?mood=${mood}&city=Riyadh`);
    await page.waitForSelector('.place-card', { timeout: 30000 });
    await page.waitForTimeout(2000); // verified photos load after the cards
    const images = await page.locator('.place-image').evaluateAll((elements) =>
      elements.map((element) => ({
        size: `${element.offsetWidth}x${element.offsetHeight}`,
        scene: element.dataset.scene || '',
        note: element.querySelector('.place-image__note')?.textContent || '',
        credit: element.querySelector('.photo-credit')?.textContent || '',
      }))
    );
    for (const image of images) {
      sizes.add(image.size);
      if (image.scene) scenes.add(image.scene);
      const labelled = image.scene ? /illustration · not a photo/.test(image.note) : /^Photo: .+ · .+/.test(image.credit);
      if (!labelled) badLabels.push(`${mood}: ${image.note || image.credit || 'no label'}`);
    }
  }
  check('All place images have the same size', sizes.size === 1, [...sizes].join(', '));
  check('Every illustration is labelled and every photo is credited', badLabels.length === 0, badLabels.join(', '));
  check('Different categories use different illustrations', scenes.size >= 8, `${scenes.size} scenes: ${[...scenes].join(', ')}`);

  // ---------- Saved plan with a past date ----------
  await page.goto(`${BASE_URL}/profile`);
  await page.waitForSelector('.plan-card', { timeout: 20000 });
  await page.click('.plan-card button:has-text("Edit")');
  await page.fill('.plan-card textarea', 'Discard me');
  await page.click('.plan-card button:has-text("Cancel")');
  await page.click('.plan-card button:has-text("Edit")');
  check('Cancelling a plan edit discards the typed text', (await page.inputValue('.plan-card textarea')) === 'Old note');
  await page.fill('.plan-card textarea', 'New note');
  await page.click('.plan-card button:has-text("Save plan")');
  await page.waitForSelector('.plan-card__note', { timeout: 10000 }).catch(() => {});
  check('A plan whose date has passed can still get a new note', /New note/.test(await page.locator('.plan-card').innerText()));

  check('No uncaught page errors', pageErrors.length === 0, pageErrors.join(' | '));
} catch (error) {
  check('Responsive test completed without exceptions', false, error.message.split('\n')[0]);
}

await browser.close();
await deleteTestUser(organizer); // first: also removes the group and the request to it
await deleteTestUser(visitor);
if (finish()) process.exitCode = 1;
