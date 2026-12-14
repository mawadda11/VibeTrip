/**
 * Simple form validation helpers.
 * Each function returns an error message string, or '' when the value is valid.
 */
import { CITIES, GROUP_LIMITS, MAX_GROUP_SIZE, MIN_GROUP_SIZE, MOOD_IDS } from './constants.js'; // .js extension lets the Node unit tests import this file too
import { toSaudiDate } from './groupUtils.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateEmail(email) {
  if (!email.trim()) return 'Email is required.';
  if (!EMAIL_PATTERN.test(email)) return 'Please enter a valid email address.';
  return '';
}

export const PASSWORD_HINT = 'Use at least 8 characters with a mix of letters and numbers.';

export function validatePassword(password) {
  if (!password) return 'Password is required.';
  if (password.length < 8) return 'Password must be at least 8 characters.';
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    return 'Password must include both letters and numbers.';
  }
  return '';
}

/** Checks text length; returns an error message or ''. */
export function validateMaxLength(value, max, fieldName) {
  return value.length > max ? `${fieldName} must be ${max} characters or fewer.` : '';
}

export function validateRequired(value, fieldName) {
  if (!String(value ?? '').trim()) return `${fieldName} is required.`;
  return '';
}

/** Returns true when an errors object contains no messages. */
export function hasNoErrors(errors) {
  return Object.values(errors).every((message) => !message);
}

/**
 * Validates the create/edit group form. Mirrors the checks in firestore.rules.
 * @param {object} values { title, description, mood, city, date, time, maxParticipants, meetingPlace }
 * @param {{ memberCount?: number, now?: Date }} options memberCount = current participants (editing)
 * @returns {object} errors keyed by field name ('' when valid)
 */
export function validateGroup(values, { memberCount = 1, now = new Date() } = {}) {
  const errors = {};
  const title = values.title.trim();
  const description = values.description.trim();

  if (!title) errors.title = 'Group name is required.';
  else if (title.length < GROUP_LIMITS.titleMin) errors.title = `Group name must be at least ${GROUP_LIMITS.titleMin} characters.`;
  else errors.title = validateMaxLength(title, GROUP_LIMITS.titleMax, 'Group name');

  if (!description) errors.description = 'Description is required.';
  else if (description.length < GROUP_LIMITS.descriptionMin) {
    errors.description = `Description must be at least ${GROUP_LIMITS.descriptionMin} characters.`;
  } else errors.description = validateMaxLength(description, GROUP_LIMITS.descriptionMax, 'Description');

  errors.mood = MOOD_IDS.includes(values.mood) ? '' : 'Choose a mood.';
  errors.city = CITIES.includes(values.city) ? '' : 'Choose a supported city.';

  const when = toSaudiDate(values.date, values.time);
  const latest = now.getTime() + GROUP_LIMITS.maxDaysAhead * 24 * 60 * 60 * 1000;
  errors.date = values.date ? '' : 'Date is required.';
  errors.time = values.time ? '' : 'Start time is required.';
  if (values.date && values.time) {
    if (!when) errors.date = 'Enter a valid date and time.';
    else if (when <= now) errors.time = 'Choose a date and time in the future.';
    else if (when.getTime() > latest) errors.date = 'Outings can be planned up to one year ahead.';
  }

  const size = Number(values.maxParticipants);
  const minimum = Math.max(MIN_GROUP_SIZE, memberCount);
  if (!Number.isInteger(size) || size < MIN_GROUP_SIZE || size > MAX_GROUP_SIZE) {
    errors.maxParticipants = `Choose between ${MIN_GROUP_SIZE} and ${MAX_GROUP_SIZE} participants (including you).`;
  } else if (size < minimum) {
    errors.maxParticipants = `The group already has ${memberCount} participants, so the limit can't be lower.`;
  } else errors.maxParticipants = '';

  errors.meetingPlace = values.meetingPlace ? '' : 'Choose a public meeting place from the suggestions.';
  return errors;
}
