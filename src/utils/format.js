/**
 * Small formatting helpers shared by several components.
 */

/** First letters of the first two words, e.g. "Noura Ali" -> "NA". */
export function getInitials(name = '') {
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join('');
  return initials || '?';
}

/** "2026-12-18" -> "Fri, 18 Dec 2026" (dates are stored as plain YYYY-MM-DD text). */
export function formatPlanDate(isoDate) {
  if (!isoDate) return '';
  const [year, month, day] = isoDate.split('-').map(Number);
  return new Date(year, month - 1, day).toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

/** Today's date as YYYY-MM-DD in the user's time zone (for <input type="date" min>). */
export function todayIsoDate() {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60000;
  return new Date(now - offset).toISOString().slice(0, 10);
}
