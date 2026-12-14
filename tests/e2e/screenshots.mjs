/**
 * Captures every redesigned page at desktop and mobile sizes into test-results/screenshots/
 * so they can be compared with designs/. Usage: node tests/e2e/screenshots.mjs
 */
import { BASE_URL, createTestUser, deleteTestUser, ensureResultsDir, launchBrowser, loginThroughUi } from './helpers.mjs';

const VIEWPORTS = { desktop: { width: 1366, height: 900 }, mobile: { width: 390, height: 844 } };
const outDir = ensureResultsDir('screenshots');
const user = await createTestUser('shots');
const browser = await launchBrowser();

try {
  for (const [name, viewport] of Object.entries(VIEWPORTS)) {
    const context = await browser.newContext({ viewport });
    const page = await context.newPage();

    for (const path of ['/', '/login', '/register']) {
      await page.goto(`${BASE_URL}${path}`);
      await page.waitForTimeout(2500); // fonts, images and live weather
      const file = `${name}-${path === '/' ? 'home' : path.slice(1)}.png`;
      await page.screenshot({ path: `${outDir}/${file}`, fullPage: true });
      console.log('saved', file);
    }

    await loginThroughUi(page, user.email, user.password);
    await page.waitForURL('**/explore');
    await page.waitForSelector('.place-card', { timeout: 30000 });
    await page.waitForTimeout(2500);
    await page.screenshot({ path: `${outDir}/${name}-explore.png`, fullPage: true });
    console.log('saved', `${name}-explore.png`);

    // Save one place so the Profile page shows a real saved plan.
    if (name === 'desktop') await page.locator('.place-card__save').first().click();
    await page.waitForTimeout(1500);
    await page.goto(`${BASE_URL}/profile`);
    await page.waitForSelector('.profile-header', { timeout: 20000 });
    await page.waitForTimeout(1500);
    await page.screenshot({ path: `${outDir}/${name}-profile.png`, fullPage: true });
    console.log('saved', `${name}-profile.png`);

    await page.click('.navbar__logout').catch(async () => {
      await page.click('.navbar__toggle');
      await page.click('.navbar__logout');
    });
    await context.close();
  }
} finally {
  await browser.close();
  await deleteTestUser(user);
}
