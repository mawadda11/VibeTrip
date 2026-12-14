// Unit tests for the API request cache and page titles. Run: npm run test:unit
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getPageTitle } from '../../src/utils/pageTitles.js';
import { createRequestCache } from '../../src/utils/requestCache.js';

test('simultaneous and repeated requests share one call', async () => {
  const request = createRequestCache();
  let calls = 0;
  const load = async () => { calls += 1; return calls; };
  const results = await Promise.all([request('a', load), request('a', load)]);
  assert.deepEqual([...results, await request('a', load)], [1, 1, 1]);
  assert.equal(await request('b', load), 2); // another key is another request
});

test('an answer is requested again after it expires', async () => {
  let time = 0;
  let calls = 0;
  const request = createRequestCache(1000, () => time);
  const load = async () => { calls += 1; return calls; };
  assert.equal(await request('a', load), 1);
  time = 999;
  assert.equal(await request('a', load), 1);
  time = 1000;
  assert.equal(await request('a', load), 2);
});

test('failed requests are not remembered', async () => {
  const request = createRequestCache();
  await assert.rejects(request('a', async () => { throw new Error('offline'); }));
  assert.equal(await request('a', async () => 'ok'), 'ok');
});

test('every route has a tab title', () => {
  assert.equal(getPageTitle('/explore'), 'Explore places - VibeTrip');
  assert.equal(getPageTitle('/groups/'), 'Outing groups - VibeTrip');
  assert.equal(getPageTitle('/groups/new'), 'Create a group - VibeTrip');
  assert.equal(getPageTitle('/groups/abc123'), 'Group details - VibeTrip');
  assert.equal(getPageTitle('/nope'), 'Page not found - VibeTrip');
});
