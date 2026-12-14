/**
 * Shared helpers for the end-to-end tests.
 *
 * - Keys are read from the local .env file at runtime: no credentials are stored in tests.
 * - Test accounts are created with unique emails (@example.com) and deleted afterwards.
 * - Requires the dev server: run `npm run dev` first (or set E2E_BASE_URL).
 */
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');

export const BASE_URL = process.env.E2E_BASE_URL || 'http://localhost:5173';
export const RESULTS_DIR = resolve(ROOT, 'test-results');
export const TEST_PASSWORD = 'Test1234pass';

/** Reads VITE_* values from .env (never printed). */
export function loadEnv() {
  const file = resolve(ROOT, '.env');
  if (!existsSync(file)) throw new Error('Missing .env file - copy .env.example and add your keys.');
  return Object.fromEntries(
    readFileSync(file, 'utf8')
      .split(/\r?\n/)
      .map((line) => line.match(/^\s*([A-Z_]+)\s*=(.*)$/))
      .filter(Boolean)
      .map((match) => [match[1], match[2].trim()])
  );
}

const env = loadEnv();
const FIREBASE_KEY = env.VITE_FIREBASE_API_KEY;
export const PROJECT_ID = env.VITE_FIREBASE_PROJECT_ID;

/**
 * Current time on Google's servers, in ms. Firestore rules compare dates with the server
 * clock, so tests that wait for a date to pass must not trust this computer's clock.
 */
export async function getServerTime() {
  const response = await fetch('https://firestore.googleapis.com/', { method: 'HEAD' });
  return new Date(response.headers.get('date')).getTime();
}

/** Launches a local browser. Uses Edge on Windows, Chrome elsewhere (override with E2E_BROWSER). */
export async function launchBrowser() {
  const channel = process.env.E2E_BROWSER || (process.platform === 'win32' ? 'msedge' : 'chrome');
  return chromium.launch({ channel, headless: process.env.E2E_HEADED !== '1' });
}

// ---------- Firebase Auth REST (test setup / cleanup) ----------
export async function identityToolkit(endpoint, body) {
  const response = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:${endpoint}?key=${FIREBASE_KEY}`,
    { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }
  );
  return response.json();
}

export function uniqueEmail(label) {
  return `vibetrip.e2e.${label}.${Date.now()}.${Math.floor(Math.random() * 1e6)}@example.com`;
}

/**
 * Creates a test account via REST. Returns { email, password, uid, idToken, displayName }.
 * Pass { displayName } to give the account a name (like the Register form does).
 */
export async function createTestUser(label, { displayName = '' } = {}) {
  const email = uniqueEmail(label);
  const result = await identityToolkit('signUp', { email, password: TEST_PASSWORD, returnSecureToken: true });
  if (result.error) throw new Error(`Could not create test user: ${result.error.message}`);
  let idToken = result.idToken;
  if (displayName) {
    const updated = await identityToolkit('update', { idToken, displayName, returnSecureToken: true });
    if (updated.error) throw new Error(`Could not set display name: ${updated.error.message}`);
    idToken = updated.idToken || idToken;
  }
  return { email, password: TEST_PASSWORD, uid: result.localId, idToken, displayName };
}

export async function signInTestUser(email, password = TEST_PASSWORD) {
  return identityToolkit('signInWithPassword', { email, password, returnSecureToken: true });
}

// ---------- Firestore REST (verification / cleanup) ----------
const FIRESTORE = () => `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents`;

/** Converts a plain JS value into Firestore REST format. */
export function toFirestoreValue(value) {
  if (value === null) return { nullValue: null };
  if (typeof value === 'boolean') return { booleanValue: value };
  if (typeof value === 'number') return Number.isInteger(value) ? { integerValue: String(value) } : { doubleValue: value };
  if (typeof value === 'string') return { stringValue: value };
  if (value instanceof Date) return { timestampValue: value.toISOString() };
  if (Array.isArray(value)) return { arrayValue: { values: value.map(toFirestoreValue) } };
  return { mapValue: { fields: Object.fromEntries(Object.entries(value).map(([k, v]) => [k, toFirestoreValue(v)])) } };
}

/** Use as a field value to store the server time, like serverTimestamp() in the app. */
export const SERVER_TIME = Symbol('serverTime');

/** Reads a REST response as JSON when possible. */
async function readResponse(response) {
  const text = await response.text();
  try {
    return { status: response.status, body: JSON.parse(text) };
  } catch {
    return { status: response.status, body: text };
  }
}

/** Builds one REST "commit" write. SERVER_TIME fields become REQUEST_TIME transforms. */
function buildWrite({ path, data, updateMask }) {
  const timeFields = Object.keys(data).filter((key) => data[key] === SERVER_TIME);
  const plainData = Object.fromEntries(Object.entries(data).filter(([, value]) => value !== SERVER_TIME));
  const write = {
    update: {
      name: `projects/${PROJECT_ID}/databases/(default)/documents/${path}`,
      fields: toFirestoreValue(plainData).mapValue.fields,
    },
    updateTransforms: timeFields.map((fieldPath) => ({ fieldPath, setToServerValue: 'REQUEST_TIME' })),
  };
  if (updateMask) write.updateMask = { fieldPaths: updateMask.filter((field) => !timeFields.includes(field)) };
  return write;
}

/**
 * Commits several writes atomically (all succeed or none), like a batch/transaction
 * in the app. writes: [{ path, data, updateMask? }]
 */
export async function commitWrites(idToken, writes) {
  const response = await fetch(`${FIRESTORE()}:commit`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${idToken}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ writes: writes.map(buildWrite) }),
  });
  return readResponse(response);
}

/** Writes a document whose data contains SERVER_TIME fields (same as serverTimestamp()). */
function writeWithServerTime(path, idToken, data, updateMask) {
  return commitWrites(idToken, [{ path, data, updateMask }]);
}

/** Calls the Firestore REST API as a given user. Returns { status, body }. */
export async function firestore(method, path, idToken, data, { updateMask } = {}) {
  if (method === 'PATCH' && data && Object.values(data).includes(SERVER_TIME)) {
    return writeWithServerTime(path, idToken, data, updateMask);
  }
  let url = `${FIRESTORE()}/${path}`;
  if (updateMask) url += `?${updateMask.map((f) => `updateMask.fieldPaths=${encodeURIComponent(f)}`).join('&')}`;
  const response = await fetch(url, {
    method,
    headers: { Authorization: `Bearer ${idToken}`, 'Content-Type': 'application/json' },
    body: data ? JSON.stringify({ fields: toFirestoreValue(data).mapValue.fields }) : undefined,
  });
  return readResponse(response);
}

/**
 * Runs a query with one or more "field == value" filters as a user.
 * filters: [['groupId', 'abc'], ['organizerId', uid]]
 */
export async function queryWhere(collectionId, filters, idToken) {
  const fieldFilters = filters.map(([field, value]) => ({
    fieldFilter: { field: { fieldPath: field }, op: 'EQUAL', value: toFirestoreValue(value) },
  }));
  const where = fieldFilters.length === 1 ? fieldFilters[0] : { compositeFilter: { op: 'AND', filters: fieldFilters } };
  const response = await fetch(`${FIRESTORE()}:runQuery`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${idToken}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ structuredQuery: { from: [{ collectionId }], where } }),
  });
  return { status: response.status, body: await response.json() };
}

/** Runs a single "field == value" query (e.g. plans where userId == uid) as a user. */
export function queryCollection(collectionId, field, value, idToken) {
  return queryWhere(collectionId, [[field, value]], idToken);
}

/** Documents returned by a query (or [] when the query was denied). */
export function queryDocs(result) {
  return Array.isArray(result.body) ? result.body.filter((row) => row.document).map((row) => row.document) : [];
}

/** Last part of a document name, e.g. ".../groups/abc" -> "abc". */
export const docId = (document) => document.name.split('/').pop();

async function deleteDocument(document, idToken) {
  await fetch(`https://firestore.googleapis.com/v1/${document.name}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${idToken}` },
  });
}

/**
 * Removes a user's groups (cancel -> delete its join requests -> delete the group)
 * and the join requests they sent. Firestore rules only allow deleting cancelled groups.
 */
async function deleteUserGroupData(uid, idToken) {
  for (const group of queryDocs(await queryWhere('groups', [['organizerId', uid]], idToken))) {
    const groupId = docId(group);
    if (group.fields.status?.stringValue === 'active') {
      await firestore('PATCH', `groups/${groupId}`, idToken, { status: 'cancelled', updatedAt: SERVER_TIME }, {
        updateMask: ['status', 'updatedAt'],
      });
    }
    const requests = await queryWhere('joinRequests', [['groupId', groupId], ['organizerId', uid]], idToken);
    for (const request of queryDocs(requests)) await deleteDocument(request, idToken);
    await firestore('DELETE', `groups/${groupId}`, idToken);
  }
  for (const request of queryDocs(await queryWhere('joinRequests', [['userId', uid]], idToken))) {
    await deleteDocument(request, idToken);
  }
}

/**
 * Deletes a test user's groups, join requests, plans, profile and account,
 * then verifies that nothing is left. Safe to call twice.
 * Delete group ORGANIZERS first: their cleanup also removes other users' requests to their groups.
 */
export async function deleteTestUser(user) {
  const session = await signInTestUser(user.email, user.password);
  if (session.error) return;
  const { localId: uid, idToken } = session;

  await deleteUserGroupData(uid, idToken);
  for (const plan of queryDocs(await queryCollection('plans', 'userId', uid, idToken))) await deleteDocument(plan, idToken);
  await firestore('DELETE', `users/${uid}`, idToken);

  // Verify nothing is left before the account (and its access) disappears.
  const left = {
    plans: queryDocs(await queryCollection('plans', 'userId', uid, idToken)).length,
    groups: queryDocs(await queryWhere('groups', [['organizerId', uid]], idToken)).length,
    requests: queryDocs(await queryWhere('joinRequests', [['userId', uid]], idToken)).length,
  };
  const profileLeft = await firestore('GET', `users/${uid}`, idToken);
  await identityToolkit('delete', { idToken });
  const accountLeft = await signInTestUser(user.email, user.password);

  const clean = left.plans === 0 && left.groups === 0 && left.requests === 0
    && profileLeft.status === 404 && Boolean(accountLeft.error);
  console.log(`${clean ? 'CLEANUP OK  ' : 'CLEANUP FAIL'}  test account, profile, plans, groups and requests removed`
    + (clean ? '' : ` (left: ${JSON.stringify(left)}, profile HTTP ${profileLeft.status}, account deleted: ${Boolean(accountLeft.error)})`));
  if (!clean) process.exitCode = 1;
}

// ---------- Tiny test runner ----------
export function createChecker(suiteName) {
  const results = [];
  return {
    check(name, ok, detail = '') {
      results.push({ name, ok: Boolean(ok), detail });
      console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? `  — ${detail}` : ''}`);
    },
    finish() {
      const failed = results.filter((result) => !result.ok).length;
      console.log(`\n${suiteName}: ${results.length - failed}/${results.length} checks passed`);
      return failed;
    },
  };
}

/** Logs in through the real login form. */
export async function loginThroughUi(page, email, password = TEST_PASSWORD) {
  await page.goto(`${BASE_URL}/login`);
  await page.fill('#email', email);
  await page.fill('#password', password);
  await page.click('button[type=submit]');
}

export function ensureResultsDir(sub = '') {
  const dir = resolve(RESULTS_DIR, sub);
  mkdirSync(dir, { recursive: true });
  return dir;
}
