// Unit tests for the indoor/outdoor recommendation. Run: npm run test:unit
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getActivityAdvice } from '../../src/utils/weatherAdvice.js';

const advice = (main, feelsLike, windSpeed = 3) => getActivityAdvice({ main, feelsLike, windSpeed }).setting;

test('pleasant weather is an outdoor day, including the exact limits', () => {
  assert.equal(advice('Clear', 25), 'outdoor');
  assert.equal(advice('Clouds', 35, 10), 'outdoor');
  assert.equal(advice('Clear', 12), 'outdoor');
  assert.equal(advice('Haze', 25), 'outdoor');
  assert.equal(advice('Mist', 20), 'outdoor');
});

test('heat, cold and wind make it an indoor day', () => {
  assert.equal(advice('Clear', 36), 'indoor');
  assert.equal(advice('Clear', 46), 'indoor');
  assert.equal(advice('Clear', 11), 'indoor');
  assert.equal(advice('Clear', 25, 10.5), 'indoor');
});

test('bad conditions make it an indoor day', () => {
  for (const main of ['Thunderstorm', 'Drizzle', 'Rain', 'Snow', 'Dust', 'Sand', 'Smoke', 'Ash', 'Squall', 'Tornado']) {
    assert.equal(advice(main, 25), 'indoor', main);
  }
});

test('every result has a reason', () => {
  assert.match(getActivityAdvice({ main: 'Dust', feelsLike: 30, windSpeed: 2 }).reason, /dust/);
  assert.match(getActivityAdvice({ main: 'Clear', feelsLike: 44, windSpeed: 2 }).reason, /44°C/);
});
