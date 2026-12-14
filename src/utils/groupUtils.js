/**
 * Helpers for social outing groups: Saudi-time dates, group status and
 * the Groups page filters. Pure functions (no Firebase) - easy to unit test.
 */
import { SAUDI_TIME_ZONE, SAUDI_UTC_OFFSET } from './constants.js'; // .js extensions let the Node unit tests import this file
import { normalizeText } from './placeFilters.js';

const DAY_MS = 24 * 60 * 60 * 1000;

/** "2026-12-18" + "16:30" (Saudi time) -> Date. Returns null for missing/invalid input. */
export function toSaudiDate(date, time) {
  if (!date || !time) return null;
  const result = new Date(`${date}T${time}:00${SAUDI_UTC_OFFSET}`);
  return Number.isNaN(result.getTime()) ? null : result;
}

/** Date -> { date: "2026-12-18", time: "16:30" } in Saudi time (for form inputs). */
export function toSaudiInputs(dateValue) {
  // Saudi Arabia is always UTC+3, so shifting by 3 hours gives the local clock time.
  const shifted = new Date(dateValue.getTime() + 3 * 60 * 60 * 1000).toISOString();
  return { date: shifted.slice(0, 10), time: shifted.slice(11, 16) };
}

/** Today's date (YYYY-MM-DD) in Saudi Arabia - used as the date picker minimum. */
export function saudiToday(now = new Date()) {
  return toSaudiInputs(now).date;
}

/** "Fri, 18 Dec · 4:30 pm" in Saudi time. */
export function formatGroupDate(dateValue, { withYear = false } = {}) {
  const day = dateValue.toLocaleDateString('en-GB', {
    timeZone: SAUDI_TIME_ZONE,
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    ...(withYear ? { year: 'numeric' } : {}),
  });
  const time = dateValue.toLocaleTimeString('en-US', {
    timeZone: SAUDI_TIME_ZONE,
    hour: 'numeric',
    minute: '2-digit',
  });
  return `${day} · ${time}`;
}

/** Number of free places (the organizer counts as a participant). */
export function getSpotsLeft(group) {
  return Math.max(0, group.maxParticipants - group.memberIds.length);
}

/**
 * Group status shown in the UI:
 * 'cancelled' (organizer cancelled), 'past' (date has passed), 'full' or 'open'.
 */
export function getGroupStatus(group, now = new Date()) {
  if (group.status === 'cancelled') return 'cancelled';
  if (group.dateTime <= now) return 'past';
  if (getSpotsLeft(group) === 0) return 'full';
  return 'open';
}

export const GROUP_STATUS_LABELS = {
  open: 'Open',
  full: 'Full',
  past: 'Expired',
  cancelled: 'Cancelled',
};

/** Does the group's date match the chosen date filter? */
function matchesDate(group, dateFilter, now) {
  const time = group.dateTime.getTime();
  const isUpcoming = time > now.getTime();
  switch (dateFilter) {
    case 'past':
      return !isUpcoming;
    case 'today':
      return isUpcoming && saudiToday(group.dateTime) === saudiToday(now);
    case 'week':
      return isUpcoming && time <= now.getTime() + 7 * DAY_MS;
    case 'month':
      return isUpcoming && time <= now.getTime() + 30 * DAY_MS;
    default: // 'upcoming'
      return isUpcoming;
  }
}

/**
 * Filters groups for the Groups page and sorts them by date
 * (soonest first; most recent first for past outings).
 */
export function filterGroups(groups, { query = '', mood = 'all', city = 'all', date = 'upcoming', availability = 'any' }, now = new Date()) {
  const search = normalizeText(query.trim());
  const result = groups.filter((group) => {
    if (mood !== 'all' && group.mood !== mood) return false;
    if (city !== 'all' && group.city !== city) return false;
    if (!matchesDate(group, date, now)) return false;
    if (availability === 'open' && getSpotsLeft(group) === 0) return false;
    if (availability === 'full' && getSpotsLeft(group) > 0) return false;
    if (search) {
      const text = normalizeText(`${group.title} ${group.description}`);
      if (!text.includes(search)) return false;
    }
    return true;
  });
  const direction = date === 'past' ? -1 : 1;
  return result.sort((a, b) => direction * (a.dateTime - b.dateTime));
}
