// Unit tests for group helpers (Saudi time, status, filters) and group form validation.
// Run: npm run test:unit
import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  filterGroups,
  formatGroupDate,
  getGroupStatus,
  getSpotsLeft,
  saudiToday,
  toSaudiDate,
  toSaudiInputs,
} from '../../src/utils/groupUtils.js';
import { hasNoErrors, validateGroup } from '../../src/utils/validators.js';

const NOW = new Date('2026-12-12T09:00:00Z'); // 12:00 in Riyadh
const DAY = 24 * 60 * 60 * 1000;

function makeGroup(overrides = {}) {
  return {
    id: 'g1',
    title: 'Sunset walk',
    description: 'Coffee and a walk at the waterfront',
    mood: 'relax',
    city: 'Riyadh',
    dateTime: new Date(NOW.getTime() + 2 * DAY),
    maxParticipants: 4,
    memberIds: ['a'],
    status: 'active',
    ...overrides,
  };
}

const validForm = {
  title: 'Sunset walk',
  description: 'Coffee and a walk at the waterfront',
  mood: 'relax',
  city: 'Riyadh',
  date: '2026-12-14',
  time: '18:30',
  maxParticipants: '4',
  meetingPlace: { name: 'Café', lat: 1, lon: 2 },
};

test('Saudi time conversion works both ways (UTC+3)', () => {
  const date = toSaudiDate('2026-12-14', '18:30');
  assert.equal(date.toISOString(), '2026-12-14T15:30:00.000Z');
  assert.deepEqual(toSaudiInputs(date), { date: '2026-12-14', time: '18:30' });
  assert.equal(toSaudiDate('', '18:30'), null);
  assert.equal(saudiToday(new Date('2026-12-12T22:30:00Z')), '2026-12-13'); // already the 13th in Riyadh
  assert.match(formatGroupDate(date), /Mon,? 14 Dec · 6:30\sPM/); // comma depends on the ICU version
});

test('group status: open, full, expired and cancelled', () => {
  assert.equal(getGroupStatus(makeGroup(), NOW), 'open');
  assert.equal(getGroupStatus(makeGroup({ memberIds: ['a', 'b', 'c', 'd'] }), NOW), 'full');
  assert.equal(getGroupStatus(makeGroup({ dateTime: new Date(NOW.getTime() - 1000) }), NOW), 'past');
  assert.equal(getGroupStatus(makeGroup({ status: 'cancelled', memberIds: ['a', 'b', 'c', 'd'] }), NOW), 'cancelled');
  assert.equal(getSpotsLeft(makeGroup({ memberIds: ['a', 'b'] })), 2);
});

test('group filters: search, mood, city, date and availability', () => {
  const groups = [
    makeGroup({ id: 'soon', dateTime: new Date(NOW.getTime() + 2 * 60 * 60 * 1000) }),
    makeGroup({ id: 'week', mood: 'culture', city: 'Jeddah', title: 'Al-Balad photo walk', description: 'Golden-hour photography in the old town', dateTime: new Date(NOW.getTime() + 5 * DAY) }),
    makeGroup({ id: 'full', memberIds: ['a', 'b', 'c', 'd'], dateTime: new Date(NOW.getTime() + 20 * DAY) }),
    makeGroup({ id: 'old', dateTime: new Date(NOW.getTime() - DAY) }),
  ];
  const ids = (filters) => filterGroups(groups, filters, NOW).map((group) => group.id);
  assert.deepEqual(ids({}), ['soon', 'week', 'full']); // upcoming, soonest first
  assert.deepEqual(ids({ query: 'BALAD' }), ['week']);
  assert.deepEqual(ids({ query: 'waterfront' }), ['soon', 'full']); // description search
  assert.deepEqual(ids({ mood: 'culture' }), ['week']);
  assert.deepEqual(ids({ city: 'Riyadh' }), ['soon', 'full']);
  assert.deepEqual(ids({ date: 'today' }), ['soon']);
  assert.deepEqual(ids({ date: 'week' }), ['soon', 'week']);
  assert.deepEqual(ids({ date: 'past' }), ['old']);
  assert.deepEqual(ids({ availability: 'full' }), ['full']);
  assert.deepEqual(ids({ availability: 'open' }), ['soon', 'week']);
});

test('valid group form has no errors', () => {
  assert.ok(hasNoErrors(validateGroup(validForm, { now: NOW })));
});

test('group form validation rejects bad values', () => {
  const errors = (changes, options = {}) => validateGroup({ ...validForm, ...changes }, { now: NOW, ...options });
  assert.match(errors({ title: '' }).title, /required/);
  assert.match(errors({ title: 'Hi' }).title, /at least 3/);
  assert.match(errors({ title: 'x'.repeat(81) }).title, /80 characters/);
  assert.match(errors({ description: 'short' }).description, /at least 10/);
  assert.match(errors({ description: 'x'.repeat(501) }).description, /500 characters/);
  assert.match(errors({ mood: 'party' }).mood, /mood/);
  assert.match(errors({ city: 'Paris' }).city, /supported city/);
  assert.match(errors({ date: '2026-12-11' }).time, /future/);
  assert.match(errors({ date: '2028-01-01' }).date, /one year/);
  assert.match(errors({ maxParticipants: '11' }).maxParticipants, /between 2 and 10/);
  assert.match(errors({ maxParticipants: '1' }).maxParticipants, /between 2 and 10/);
  assert.match(errors({ maxParticipants: '2.5' }).maxParticipants, /between 2 and 10/);
  assert.match(errors({ maxParticipants: '3' }, { memberCount: 4 }).maxParticipants, /already has 4/);
  assert.match(errors({ meetingPlace: null }).meetingPlace, /meeting place/);
});
