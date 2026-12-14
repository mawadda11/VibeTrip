/**
 * Explore page test (live Geoapify + OpenWeather + Firestore).
 * Covers: loading state, weather card, mood/city/search/category/budget/time filters,
 * data-quality rules, saving plans, error handling, indoor-day sorting, mobile layout.
 * Set E2E_FULL=1 to also check all 4 moods x 8 cities.
 */
import {
  createChecker,
  createTestUser,
  deleteTestUser,
  launchBrowser,
  loginThroughUi,
  queryCollection,
} from './helpers.mjs';

const { check, finish } = createChecker('Explore');
const user = await createTestUser('explore');
const browser = await launchBrowser();
const page = await browser.newPage({ viewport: { width: 1366, height: 900 } });
const pageErrors = [];
page.on('pageerror', (error) => pageErrors.push(error.message));

const cards = () => page.locator('.place-card');
const RADIUS_BY_TIME = { any: 20000, short: 10000, medium: 20000, long: 35000 };
/** Waits until the results on screen belong to the currently selected city, mood and time. */
const waitForResults = async () => {
  await page
    .waitForFunction(
      (radiusByTime) => {
        const city = document.querySelector('#city')?.value;
        const pressed = document.querySelector('.explore-filters__moods .chip[aria-pressed="true"]');
        const label = pressed?.textContent.trim().toLowerCase();
        const mood = label === 'all moods' ? 'all' : label;
        const radius = radiusByTime[document.querySelector('#time')?.value];
        const results = document.querySelector('.explore-results');
        return results?.getAttribute('aria-busy') === 'false' && results.dataset.loadedFor === `${city}|${mood}|${radius}`;
      },
      RADIUS_BY_TIME,
      { timeout: 30000 }
    )
    .catch(() => {});
  await page.waitForTimeout(200);
};
const attrs = (name) => cards().evaluateAll((els, n) => els.map((el) => el.getAttribute(n)), name);
const names = () => cards().locator('.place-card__name').allTextContents();
const chip = (label) => page.locator('.explore-filters__moods .chip', { hasText: label });

try {
  // Loading state: slow down the first places request.
  await page.route('**/api.geoapify.com/v2/places**', async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 1500));
    await route.continue();
  });
  await loginThroughUi(page, user.email);
  await page.waitForURL('**/explore');
  await page.waitForTimeout(300);
  check('Loading indicator shows while places load', await page.locator('.loader').isVisible());
  await waitForResults();
  await page.unroute('**/api.geoapify.com/v2/places**');

  check('"All moods" shows live places by default', (await cards().count()) > 0, `${await cards().count()} places`);
  const moods = new Set(await attrs('data-mood'));
  check('"All moods" mixes several moods', moods.size >= 2, [...moods].join(','));
  await page.waitForSelector('.weather-card', { timeout: 15000 }).catch(() => {});
  check('Live weather card is shown for Riyadh', (await page.locator('.weather-card').innerText().catch(() => '')).includes('Riyadh'));

  // Mood chips
  for (const mood of ['Relax', 'Adventure', 'Fun', 'Culture']) {
    await chip(mood).click();
    await waitForResults();
    const values = await attrs('data-mood');
    check(`${mood} chip shows only ${mood} places`, values.length > 0 && values.every((v) => v === mood.toLowerCase()), `${values.length} places`);
  }
  check('Mood is kept in the URL', page.url().includes('mood=culture'));

  // City change updates places and weather
  await page.selectOption('#city', 'Jeddah');
  await waitForResults();
  await page.waitForFunction(() => document.querySelector('.weather-card')?.innerText.includes('Jeddah'), null, { timeout: 15000 }).catch(() => {});
  check('Changing city updates the weather card', (await page.locator('.weather-card').innerText().catch(() => '')).includes('Jeddah'));
  check('Data quality: no traffic roundabouts in Jeddah culture', !(await names()).some((n) => /roundabout|دوار/i.test(n)));

  // Search
  await chip('All moods').click();
  await waitForResults();
  const firstName = (await names())[0].split(' · ')[0];
  const term = firstName.split(' ').find((word) => word.length > 3) || firstName;
  await page.fill('#place-search', term);
  const searched = await names();
  check('Search filters results by name', searched.length > 0 && searched.every((n) => n.toLowerCase().includes(term.toLowerCase())), `"${term}" -> ${searched.length}`);
  await page.fill('#place-search', 'zzzz-no-such-place');
  check('No-match search shows an empty state', await page.locator('.empty-state').isVisible());
  await page.click('.empty-state button');
  check('Reset filters restores the results', (await cards().count()) > 0);

  // Category chips
  const groupChips = page.locator('.explore-filters__categories .chip');
  const groupLabel = (await groupChips.nth(1).innerText()).trim();
  await groupChips.nth(1).click();
  const groups = await attrs('data-group');
  check(`Category "${groupLabel}" shows only that category`, groups.length > 0 && groups.every((g) => g === groupLabel));
  await groupChips.first().click();

  // Budget and time (estimates)
  await page.selectOption('#budget', 'free');
  const costs = await attrs('data-cost');
  check('"Free only" budget keeps only free places', costs.length > 0 && costs.every((c) => c === '0'), `${costs.length} places`);
  await page.selectOption('#budget', 'any');
  await page.selectOption('#time', 'short');
  await waitForResults();
  const hours = await attrs('data-hours');
  check('"Up to 2 hours" keeps only short visits', hours.length > 0 && hours.every((h) => Number(h) <= 2), `${hours.length} places`);
  await page.selectOption('#time', 'any');
  await waitForResults();

  // Save and unsave a plan
  const saveButton = page.locator('.place-card__save').first();
  await saveButton.click();
  await page.waitForFunction(() => document.querySelector('.place-card__save')?.getAttribute('aria-pressed') === 'true', null, { timeout: 10000 }).catch(() => {});
  let stored = await queryCollection('plans', 'userId', user.uid, user.idToken);
  check('Bookmark saves the place to Firestore', (await saveButton.getAttribute('aria-pressed')) === 'true' && stored.body.filter((r) => r.document).length === 1);
  await saveButton.click();
  await page.waitForFunction(() => document.querySelector('.place-card__save')?.getAttribute('aria-pressed') === 'false', null, { timeout: 10000 }).catch(() => {});
  stored = await queryCollection('plans', 'userId', user.uid, user.idToken);
  check('Clicking again removes it from Firestore', stored.body.filter((r) => r.document).length === 0);

  // Data quality around the Holy Mosques
  await page.selectOption('#city', 'Makkah');
  await chip('Adventure').click();
  await waitForResults();
  check('Data quality: no Safa/Marwa/Kaaba mountains in Makkah adventure', !(await names()).some((n) => /safa|marwa|kaabah|الصفا|المروة|الكعبة/i.test(n)));
  await page.selectOption('#city', 'Madinah');
  await chip('Culture').click();
  await waitForResults();
  check("Data quality: no Prophet's Mosque doors in Madinah culture", !(await names()).some((n) => /gate\s*-?\s*\d|باب .*\d/i.test(n)));

  // Indoor day: simulate a dust storm (test fixture only)
  await page.route('**/api.openweathermap.org/**', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ main: { temp: 30, feels_like: 31, humidity: 10 }, wind: { speed: 4 }, weather: [{ main: 'Dust', description: 'dust', icon: '50d' }] }),
    })
  );
  await page.selectOption('#city', 'Dammam');
  await chip('All moods').click();
  await waitForResults();
  await page.waitForSelector('.weather-card', { timeout: 15000 });
  const indoor = await attrs('data-indoor');
  check('Indoor day shows a notice and puts indoor places first', (await page.locator('.alert', { hasText: 'Indoor day' }).count()) > 0 && indoor[0] === 'true');
  await page.unroute('**/api.openweathermap.org/**');

  // Error handling
  await page.route('**/api.openweathermap.org/**', (route) => route.abort());
  await page.selectOption('#city', 'Abha');
  await waitForResults();
  await page.waitForTimeout(800);
  check('Weather failure shows a message while places still load', /Live weather is unavailable/.test(await page.locator('.alert--info').allInnerTexts().then((t) => t.join(' '))) && (await cards().count()) > 0);
  await page.unroute('**/api.openweathermap.org/**');

  await page.route('**/api.geoapify.com/v2/places**', (route) => route.fulfill({ status: 429, body: 'rate limited' }));
  await chip('Fun').click();
  await waitForResults();
  check('Places API 429 shows "Too many requests"', /Too many requests/.test(await page.locator('.alert--error').innerText().catch(() => '')));
  await page.unroute('**/api.geoapify.com/v2/places**');

  if (process.env.E2E_FULL === '1') {
    const empty = [];
    for (const city of ['Riyadh', 'Jeddah', 'Makkah', 'Madinah', 'Dammam', 'Abha', 'Taif', 'AlUla']) {
      await page.selectOption('#city', city);
      for (const mood of ['Relax', 'Adventure', 'Fun', 'Culture']) {
        await chip(mood).click();
        await waitForResults();
        if ((await cards().count()) === 0) empty.push(`${mood}/${city}`);
      }
    }
    check('All 32 mood/city searches return places', empty.length === 0, empty.join(', ') || '32/32');
  }

  // Mobile layout
  await page.setViewportSize({ width: 390, height: 844 });
  await chip('Relax').click();
  await waitForResults();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
  check('No horizontal overflow on a 390px screen', !overflow);
  check('No uncaught page errors', pageErrors.length === 0, pageErrors.join(' | '));
} catch (error) {
  check('Explore test completed without exceptions', false, error.message);
}

await browser.close();
await deleteTestUser(user);
if (finish()) process.exitCode = 1; // keeps a cleanup failure (set in helpers) as well
