/**
 * Profile page test: profile editing, validation, privacy settings and saved plans
 * (save from Explore, add date + note, remove), checked in the UI and in Firestore.
 */
import {
  BASE_URL,
  createChecker,
  createTestUser,
  deleteTestUser,
  firestore,
  launchBrowser,
  loginThroughUi,
  queryCollection,
} from './helpers.mjs';

const { check, finish } = createChecker('Profile');
// Created via REST (no profile document yet) -> also tests that the app creates a missing profile.
const user = await createTestUser('profile');
const browser = await launchBrowser();
const page = await browser.newPage({ viewport: { width: 1366, height: 900 } });
const pageErrors = [];
page.on('pageerror', (error) => pageErrors.push(error.message));

const getProfileDoc = async () => (await firestore('GET', `users/${user.uid}`, user.idToken)).body?.fields || {};

try {
  await loginThroughUi(page, user.email);
  await page.waitForURL('**/explore');
  await page.goto(`${BASE_URL}/profile`);
  await page.waitForSelector('.profile-header', { timeout: 20000 });
  check('Profile page loads and creates a missing profile document', Boolean((await getProfileDoc()).email));
  check('Email is labelled as private', (await page.locator('.profile-header').innerText()).includes('only visible to you'));
  check('Empty saved-plans state is shown', await page.locator('.empty-state', { hasText: 'No saved plans yet' }).isVisible());
  check('No email-notification setting is shown (not implemented)', (await page.locator('text=/email notification/i').count()) === 0);

  // Edit profile: validation
  await page.click('button:has-text("Edit Profile")');
  await page.fill('#profile-name', '   ');
  await page.click('button:has-text("Save changes")');
  check('Empty name is rejected', /Name is required/.test(await page.locator('.form-field__error').innerText().catch(() => '')));

  // Edit profile: save
  await page.fill('#profile-name', 'Sara Test');
  await page.selectOption('#profile-city', 'Jeddah');
  await page.fill('#profile-bio', 'I love quiet cafés and heritage walks.');
  await page.click('.profile-edit__moods .chip:has-text("Relax")');
  await page.click('.profile-edit__moods .chip:has-text("Culture")');
  await page.click('button:has-text("Save changes")');
  await page.locator('.alert--success').waitFor({ timeout: 10000 }).catch(() => {});
  check('Saving shows a success message', /updated/.test(await page.locator('.alert--success').innerText().catch(() => '')));
  check('Navbar shows the new name', (await page.locator('.navbar__user').innerText()).includes('Sara Test'));

  await page.reload();
  await page.waitForSelector('.profile-header', { timeout: 20000 });
  const header = await page.locator('.profile-header').innerText();
  check('Changes persist after reload (name, city, bio, moods)',
    ['Sara Test', 'Jeddah', 'heritage walks', 'Relax', 'Culture'].every((text) => header.includes(text)), header.replace(/\s+/g, ' ').slice(0, 120));
  const doc = await getProfileDoc();
  check('Firestore profile has the new values',
    doc.displayName?.stringValue === 'Sara Test' && doc.city?.stringValue === 'Jeddah' &&
      doc.favoriteMoods?.arrayValue?.values?.length === 2);

  // Privacy toggles
  const cityToggle = page.locator('#privacy-city');
  check('Privacy settings are off by default', (await cityToggle.getAttribute('aria-checked')) === 'false');
  await cityToggle.click();
  await page.locator('.alert--success', { hasText: 'Privacy' }).waitFor({ timeout: 10000 }).catch(() => {});
  await page.reload();
  await page.waitForSelector('#privacy-city', { timeout: 20000 });
  check('Privacy toggle persists after reload', (await page.locator('#privacy-city').getAttribute('aria-checked')) === 'true');
  check('Firestore privacy.showCity is true', (await getProfileDoc()).privacy?.mapValue?.fields?.showCity?.booleanValue === true);

  // Saved plans: save on Explore, then edit and remove on Profile
  await page.goto(`${BASE_URL}/explore?mood=culture&city=Riyadh`);
  await page.waitForSelector('.place-card', { timeout: 30000 });
  const placeName = (await page.locator('.place-card__name').first().innerText()).split(' · ')[0];
  await page.locator('.place-card__save').first().click();
  await page.waitForFunction(() => document.querySelector('.place-card__save')?.getAttribute('aria-pressed') === 'true', null, { timeout: 10000 });

  await page.goto(`${BASE_URL}/profile`);
  await page.waitForSelector('.plan-card', { timeout: 20000 });
  check('Saved place appears on the Profile', (await page.locator('.plan-card').innerText()).includes(placeName), placeName);

  await page.click('.plan-card button:has-text("Add date & note")');
  await page.fill('.plan-card input[type=date]', '2030-01-15');
  await page.fill('.plan-card textarea', 'Meet at the main entrance.');
  await page.click('.plan-card button:has-text("Save plan")');
  await page.waitForSelector('.plan-card__note', { timeout: 10000 }).catch(() => {});
  await page.reload();
  await page.waitForSelector('.plan-card', { timeout: 20000 });
  const planText = await page.locator('.plan-card').innerText();
  check('Plan date and note are saved', planText.includes('15 Jan 2030') && planText.includes('Meet at the main entrance.'), planText.replace(/\s+/g, ' ').slice(0, 120));

  await page.click('.plan-card button:has-text("Remove")');
  await page.waitForSelector('.empty-state', { timeout: 10000 }).catch(() => {});
  const remaining = await queryCollection('plans', 'userId', user.uid, user.idToken);
  check('Removing a plan deletes it (UI and Firestore)',
    (await page.locator('.plan-card').count()) === 0 && remaining.body.filter((row) => row.document).length === 0);

  // Mobile layout
  await page.setViewportSize({ width: 390, height: 844 });
  await page.reload();
  await page.waitForSelector('.profile-header', { timeout: 20000 });
  check('No horizontal overflow on a 390px screen', !(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)));
  check('No uncaught page errors', pageErrors.length === 0, pageErrors.join(' | '));
} catch (error) {
  check('Profile test completed without exceptions', false, error.message);
}

await browser.close();
await deleteTestUser(user);
if (finish()) process.exitCode = 1; // keeps a cleanup failure (set in helpers) as well
