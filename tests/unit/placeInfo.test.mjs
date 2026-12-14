// Unit tests for estimated place info and client-side filters. Run: npm run test:unit
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { filterPlaces, getCategoryGroups, normalizeText, sortForWeather } from '../../src/utils/placeFilters.js';
import { formatHours, getCostLabel, getPlaceInfo } from '../../src/utils/placeInfo.js';

test('most specific category rule wins', () => {
  assert.equal(getPlaceInfo('entertainment.culture.theatre').label, 'Theatre');
  assert.equal(getPlaceInfo('entertainment.culture.gallery').label, 'Arts & culture');
  assert.equal(getPlaceInfo('catering.cafe.coffee_shop').label, 'Café');
  assert.equal(getPlaceInfo('catering.restaurant.pizza').label, 'Restaurant');
  assert.equal(getPlaceInfo('natural.mountain.peak').label, 'Mountain');
});

test('prefix match does not match partial words', () => {
  // "sports" must not match the "sport" rule by accident
  assert.equal(getPlaceInfo('sportsx').label, 'Place');
});

test('unknown categories fall back to a neutral default', () => {
  const info = getPlaceInfo('something.unknown');
  assert.equal(info.label, 'Place');
  assert.equal(info.group, 'Other');
});

test('estimates are sensible', () => {
  assert.equal(getPlaceInfo('leisure.park').cost, 0);
  assert.equal(getPlaceInfo('entertainment.theme_park').cost, 3);
  assert.equal(getPlaceInfo('entertainment.cinema').indoor, true);
  assert.equal(getPlaceInfo('beach').indoor, false);
});

test('pitches are outdoor, gyms are indoor, and exhibits have their own labels', () => {
  assert.deepEqual([getPlaceInfo('sport.pitch').label, getPlaceInfo('sport.pitch').indoor], ['Sports pitch', false]);
  assert.deepEqual([getPlaceInfo('sport.fitness.fitness_centre').label, getPlaceInfo('sport.fitness').indoor], ['Gym', true]);
  assert.equal(getPlaceInfo('tourism.sights.memorial.aircraft').label, 'Aircraft exhibit');
  assert.equal(getPlaceInfo('tourism.sights.memorial.monument').label, 'Monument');
  assert.equal(getPlaceInfo('tourism.attraction.artwork.mural').label, 'Public art');
});

test('labels and formatting', () => {
  assert.equal(getCostLabel(0), 'Free');
  assert.equal(getCostLabel(2), '50–150 SAR');
  assert.equal(formatHours(0.5), '30 min');
  assert.equal(formatHours(2.5), '2.5 h');
});

const place = (name, category, extra = {}) => ({
  name, localName: '', address: '', info: getPlaceInfo(category), ...extra,
});
const PLACES = [
  place('Al Futah Park', 'leisure.park'),
  place('Muvi Cinemas', 'entertainment.cinema'),
  place('Theme World', 'entertainment.theme_park'),
  place('Masmak', 'tourism.sights.castle', { localName: 'قَلْعَة المصمك' }),
];

test('search matches English, Arabic (ignoring diacritics) and is case-insensitive', () => {
  assert.deepEqual(filterPlaces(PLACES, { query: 'PARK' }).map((p) => p.name), ['Al Futah Park']); // name/address only
  assert.deepEqual(filterPlaces(PLACES, { query: 'muvi' }).map((p) => p.name), ['Muvi Cinemas']);
  assert.deepEqual(filterPlaces(PLACES, { query: 'قلعة' }).map((p) => p.name), ['Masmak']);
  assert.equal(normalizeText('  قَلْعَة '), 'قلعة');
});

test('budget, time and category filters', () => {
  assert.deepEqual(filterPlaces(PLACES, { maxCostTier: 0 }).map((p) => p.name), ['Al Futah Park']);
  assert.ok(filterPlaces(PLACES, { maxHours: 2 }).every((p) => p.info.hours <= 2));
  assert.deepEqual(filterPlaces(PLACES, { group: 'Heritage' }).map((p) => p.name), ['Masmak']);
  assert.deepEqual(getCategoryGroups(PLACES), ['Entertainment', 'Heritage', 'Parks & nature']);
});

test('indoor places come first on an indoor day only', () => {
  assert.equal(sortForWeather(PLACES, 'indoor')[0].name, 'Muvi Cinemas');
  assert.equal(sortForWeather(PLACES, 'outdoor')[0].name, 'Al Futah Park');
});
