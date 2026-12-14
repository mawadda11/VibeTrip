/**
 * Measures a production build so performance work can be compared with numbers.
 *
 * It serves the build with gzip (like a real host), opens pages in a fresh browser on a
 * simulated slow 4G phone (1.6 Mbit/s, 150 ms latency, 4x slower CPU) and reports the
 * download size, First / Largest Contentful Paint and layout shift (median of 3 runs).
 * With a filled-in .env it also signs in with a throwaway account and counts the
 * external API requests of a typical Explore session.
 *
 * Usage: npm run build && npm run measure      (or: node tests/perf/measure.mjs <folder>)
 */
import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';
import { gzipSync } from 'node:zlib';
import { createTestUser, deleteTestUser, launchBrowser, TEST_PASSWORD } from '../e2e/helpers.mjs';

const distDir = resolve(process.argv[2] || 'dist');
const PORT = 4199;
const BASE = `http://localhost:${PORT}`;
const RUNS = 3;
const PHONE = { width: 390, height: 844 };
const DESKTOP = { width: 1366, height: 900 };
const API_HOSTS = ['api.geoapify.com', 'api.openweathermap.org', 'www.wikidata.org', 'commons.wikimedia.org'];

const MIME = {
  '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2',
};
const COMPRESSED = ['.html', '.js', '.css', '.svg'];

/** Tiny static server: gzip for text files, index.html for app routes. */
function startServer() {
  const server = createServer((request, response) => {
    const path = decodeURIComponent(new URL(request.url, BASE).pathname);
    let file = join(distDir, path);
    if (!existsSync(file) || statSync(file).isDirectory()) file = join(distDir, 'index.html');
    const type = extname(file);
    const body = readFileSync(file);
    const headers = { 'Content-Type': MIME[type] || 'application/octet-stream' };
    if (COMPRESSED.includes(type)) headers['Content-Encoding'] = 'gzip';
    response.writeHead(200, headers);
    response.end(COMPRESSED.includes(type) ? gzipSync(body) : body);
  });
  return new Promise((done) => server.listen(PORT, 'localhost', () => done(server)));
}

const median = (values) => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];
const kb = (bytes) => Math.round(bytes / 1024);

/** Loads one page once in a fresh, throttled browser context. */
async function loadOnce(browser, path, viewport, pixelRatio) {
  const context = await browser.newContext({ viewport, deviceScaleFactor: pixelRatio });
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions', {
    offline: false, latency: 150, downloadThroughput: 200_000, uploadThroughput: 90_000,
  });
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });

  // Add up the bytes really sent over the network, per kind of file.
  const types = {};
  const bytes = { script: 0, image: 0, total: 0 };
  cdp.on('Network.responseReceived', (event) => { types[event.requestId] = event.type; });
  cdp.on('Network.loadingFinished', (event) => {
    const type = types[event.requestId];
    bytes.total += event.encodedDataLength;
    if (type === 'Script') bytes.script += event.encodedDataLength;
    if (type === 'Image') bytes.image += event.encodedDataLength;
  });

  await page.addInitScript(() => {
    window.perf = { lcp: 0, cls: 0 };
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) window.perf.lcp = entry.startTime;
    }).observe({ type: 'largest-contentful-paint', buffered: true });
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) if (!entry.hadRecentInput) window.perf.cls += entry.value;
    }).observe({ type: 'layout-shift', buffered: true });
  });
  await page.goto(`${BASE}${path}`, { timeout: 90_000 });
  // Wait until the page is really drawn: its heading, then every image that started loading.
  await page.waitForSelector('h1', { timeout: 90_000 });
  await page.waitForTimeout(500);
  await page.waitForLoadState('networkidle', { timeout: 90_000 });
  await page.waitForFunction(() => [...document.images].every((image) => image.complete || image.loading === 'lazy'), null, { timeout: 90_000 });
  await page.waitForTimeout(1500);
  const timing = await page.evaluate(() => ({
    fcp: performance.getEntriesByName('first-contentful-paint')[0]?.startTime || 0,
    ...window.perf,
  }));
  await context.close();
  return { ...timing, ...bytes };
}

async function measurePage(browser, label, path, viewport, pixelRatio) {
  const runs = [];
  for (let run = 0; run < RUNS; run += 1) runs.push(await loadOnce(browser, path, viewport, pixelRatio));
  const value = (name) => median(runs.map((run) => run[name]));
  return {
    page: label,
    'JS KB (gzip)': kb(value('script')),
    'Images KB': kb(value('image')),
    'Total KB': kb(value('total')),
    'FCP s': (value('fcp') / 1000).toFixed(2),
    'LCP s': (value('lcp') / 1000).toFixed(2),
    CLS: value('cls').toFixed(3),
  };
}

/** Counts external API requests while a signed-in user browses Explore. */
async function countApiRequests(browser) {
  const user = await createTestUser('perf');
  const context = await browser.newContext({ viewport: DESKTOP });
  const page = await context.newPage();
  let count = {};
  page.on('request', (request) => {
    const host = new URL(request.url()).hostname;
    if (API_HOSTS.includes(host)) count[host] = (count[host] || 0) + 1;
  });
  const rows = [];
  const endStep = async (step) => {
    await page.waitForTimeout(3500);
    rows.push({ step, requests: Object.values(count).reduce((sum, n) => sum + n, 0), ...count });
    count = {};
  };
  const chooseMood = (mood) => page.locator('.explore-filters__moods .chip', { hasText: mood }).click();

  try {
    await page.goto(`${BASE}/login`);
    await page.fill('#email', user.email);
    await page.fill('#password', TEST_PASSWORD);
    await page.click('button[type=submit]');
    await page.waitForSelector('.place-card', { timeout: 30_000 });
    await endStep('Open Explore (Riyadh, all moods)');
    await chooseMood('Culture');
    await endStep('Choose Culture');
    await chooseMood('All moods');
    await endStep('Back to All moods');
    await page.click('.navbar__link[href="/groups"]');
    await page.waitForTimeout(1000);
    await page.click('.navbar__link[href="/explore"]');
    await endStep('Visit Groups, return to Explore');
  } finally {
    await context.close();
    await deleteTestUser(user);
  }
  return rows;
}

const server = await startServer();
const browser = await launchBrowser();
try {
  console.log(`Build: ${distDir}\n`);
  console.table([
    await measurePage(browser, 'Home (phone)', '/', PHONE, 3),
    await measurePage(browser, 'Home (desktop)', '/', DESKTOP, 1),
    await measurePage(browser, 'Login (phone)', '/login', PHONE, 3),
  ]);
  console.table(await countApiRequests(browser));
} finally {
  await browser.close();
  server.close();
}
