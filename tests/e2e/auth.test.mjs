/**
 * Authentication regression test (real Firebase project).
 * Covers: guards, validation, register, session persistence, logout, login,
 * redirect-back, duplicate email, mobile menu, Firestore profile + ownership.
 * Usage: npm run dev (in another terminal), then: node tests/e2e/auth.test.mjs
 */
import {
  BASE_URL,
  createChecker,
  createTestUser,
  deleteTestUser,
  firestore,
  launchBrowser,
  signInTestUser,
  TEST_PASSWORD,
  uniqueEmail,
} from './helpers.mjs';

const { check, finish } = createChecker('Auth');
const userA = { name: 'E2E Tester', email: uniqueEmail('auth'), password: TEST_PASSWORD };
const path = (page) => new URL(page.url()).pathname;
const settle = (page) => page.waitForTimeout(1500);
let otherUser;

const browser = await launchBrowser();
const page = await browser.newPage();
const consoleErrors = [];
page.on('pageerror', (error) => consoleErrors.push(error.message));

try {
  await page.goto(`${BASE_URL}/profile`);
  await settle(page);
  check('Guest visiting /profile is redirected to /login', path(page) === '/login', path(page));

  await page.goto(`${BASE_URL}/register`);
  await page.click('button[type=submit]');
  check('Empty register form shows 4 inline errors', (await page.locator('.form-field__error').count()) === 4);

  await page.fill('#displayName', userA.name);
  await page.fill('#email', 'not-an-email');
  await page.fill('#password', 'abcdefgh');
  await page.fill('#confirmPassword', 'different1');
  await page.click('button[type=submit]');
  const errors = await page.locator('.form-field__error').allTextContents();
  check(
    'Invalid email, weak password (no numbers) and mismatch are reported',
    errors.length === 3 && errors.some((e) => /letters and numbers/.test(e)),
    errors.join(' | ')
  );

  await page.fill('#email', userA.email);
  await page.fill('#password', userA.password);
  await page.fill('#confirmPassword', userA.password);
  await page.click('button[type=submit]');
  await page.waitForURL('**/explore', { timeout: 20000 }).catch(() => {});
  check('Registration succeeds and redirects to /explore', path(page) === '/explore', path(page));
  check('Navbar shows the user name and Log out', (await page.locator('.navbar__user').innerText()).includes(userA.name));

  await page.click('.navbar__user');
  await page.waitForSelector('.profile-header', { timeout: 15000 });
  check('Profile shows the name right after sign-up', (await page.locator('.profile-header').innerText()).includes(userA.name));

  await page.reload();
  await page.waitForSelector('.profile-header', { timeout: 15000 });
  check('Session persists after reload', path(page) === '/profile');

  await page.goto(`${BASE_URL}/login`);
  await settle(page);
  check('Signed-in user visiting /login is redirected to /explore', path(page) === '/explore', path(page));

  await page.click('.navbar__logout');
  await settle(page);
  check('Logout returns to Home with Log in visible', path(page) === '/' && (await page.locator('.navbar__login').isVisible()));
  await page.goto(`${BASE_URL}/profile`);
  await settle(page);
  check('After logout /profile redirects to /login', path(page) === '/login');

  await page.fill('#email', userA.email);
  await page.fill('#password', 'WrongPass999');
  await page.click('button[type=submit]');
  await page.locator('.alert--error').waitFor({ timeout: 10000 }).catch(() => {});
  check('Wrong password shows a friendly error', /incorrect email or password/i.test(await page.locator('.alert--error').innerText().catch(() => '')));

  await page.fill('#password', userA.password);
  await page.click('button[type=submit]');
  await page.waitForURL('**/profile', { timeout: 15000 }).catch(() => {});
  check('Login redirects back to the requested page (/profile)', path(page) === '/profile', path(page));

  await page.click('.navbar__logout');
  await settle(page);
  await page.goto(`${BASE_URL}/register`);
  await page.fill('#displayName', 'Dup');
  await page.fill('#email', userA.email);
  await page.fill('#password', userA.password);
  await page.fill('#confirmPassword', userA.password);
  await page.click('button[type=submit]');
  await page.locator('.alert--error').waitFor({ timeout: 10000 }).catch(() => {});
  check('Duplicate email shows "already exists"', /already exists/i.test(await page.locator('.alert--error').innerText().catch(() => '')));

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`${BASE_URL}/`);
  await settle(page);
  const hiddenBefore = !(await page.locator('#navbar-menu').isVisible());
  await page.click('.navbar__toggle');
  check('Mobile menu is hidden, then opens with the menu button', hiddenBefore && (await page.locator('#navbar-menu').isVisible()));
} catch (error) {
  check('Browser test completed without exceptions', false, error.message);
}
await browser.close();

// Firestore checks through the REST API, as the real users.
const session = await signInTestUser(userA.email);
if (session.idToken) {
  const own = await firestore('GET', `users/${session.localId}`, session.idToken);
  const fields = own.body?.fields || {};
  check('Firestore profile document was created on sign-up', own.status === 200, `HTTP ${own.status}`);
  check(
    'Profile is private by default (isPublic=false, privacy settings off)',
    fields.isPublic?.booleanValue === false &&
      fields.privacy?.mapValue?.fields?.showCity?.booleanValue === false &&
      fields.privacy?.mapValue?.fields?.showFavoriteMoods?.booleanValue === false
  );
  otherUser = await createTestUser('auth-other');
  const other = await firestore('GET', `users/${session.localId}`, otherUser.idToken);
  check('Another user CANNOT read this profile', other.status === 403, `HTTP ${other.status}`);
} else {
  check('Could sign in via REST to verify Firestore', false, session.error?.message);
}

check('No uncaught page errors', consoleErrors.length === 0, consoleErrors.join(' | '));

await deleteTestUser(userA);
if (otherUser) await deleteTestUser(otherUser);
if (finish()) process.exitCode = 1; // keeps a cleanup failure (set in helpers) as well
