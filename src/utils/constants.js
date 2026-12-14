/**
 * App-wide constants: moods, cities, filter options and limits.
 */

// Each mood maps to Geoapify place categories (https://apidocs.geoapify.com/docs/places/#categories).
// - categories: the main places for the mood, searched first.
// - fallbackCategories: used only when a city has too few main results
//   (e.g. small cities like AlUla), so the user still gets real suggestions.
// These lists were tested against Riyadh, Jeddah, Makkah, Madinah, Dammam, Abha, Taif and AlUla.
// Avoided on purpose: "tourism.attraction" (mostly street artwork in Saudi data),
// the generic "tourism.sights" (mostly religious landmarks) and "leisure.spa" (mis-tagged places);
// the first two are only used as Culture fallbacks.
export const MOODS = [
  {
    id: 'relax',
    label: 'Relax',
    description: 'Peaceful parks, gardens, waterfronts and cafés.',
    categories: 'leisure.park,natural.water,beach',
    fallbackCategories: 'catering.cafe',
  },
  {
    id: 'adventure',
    label: 'Adventure',
    description: 'Mountain ridges, nature reserves and active sports.',
    categories: [
      'natural.mountain',
      'natural.protected_area',
      'national_park',
      'camping',
      'entertainment.activity_park',
      'entertainment.water_park',
      'sport.sports_centre',
      'sport.stadium',
      'activity.sport_club',
    ].join(','),
    fallbackCategories: 'sport',
  },
  {
    id: 'fun',
    label: 'Fun',
    description: 'Theme parks, cinemas, bowling and lively spots.',
    categories: [
      'entertainment.theme_park',
      'entertainment.cinema',
      'entertainment.zoo',
      'entertainment.aquarium',
      'entertainment.bowling_alley',
      'entertainment.escape_game',
      'entertainment.amusement_arcade',
      'entertainment.miniature_golf',
    ].join(','),
    fallbackCategories: 'commercial.shopping_mall,catering.restaurant',
  },
  {
    id: 'culture',
    label: 'Culture',
    description: 'Museums, heritage quarters, theatres and historic sights.',
    categories: [
      'entertainment.museum',
      'entertainment.culture',
      'heritage',
      'building.historic',
      'tourism.sights.castle',
      'tourism.sights.fort',
      'tourism.sights.archaeological_site',
      'tourism.sights.ruines',
      'tourism.sights.memorial',
      'tourism.sights.city_gate',
    ].join(','),
    // Broader sights, only for cities with few main results (e.g. Abha).
    fallbackCategories: 'tourism.sights,tourism.attraction',
  },
];

export const MOOD_IDS = MOODS.map((mood) => mood.id);

/** Returns the mood object for an id, or undefined. */
export function getMoodById(id) {
  return MOODS.find((mood) => mood.id === id);
}

// Supported Saudi cities (all verified with Geoapify + OpenWeather).
export const CITIES = ['Riyadh', 'Jeddah', 'Makkah', 'Madinah', 'Dammam', 'Abha', 'Taif', 'AlUla'];
export const DEFAULT_CITY = 'Riyadh';

// Available-time filter. maxHours is compared with each place's ESTIMATED visit length;
// radius limits how far from the city centre we search (less time = closer places).
export const TIME_OPTIONS = [
  { id: 'any', label: 'Any length', maxHours: Infinity, radius: 20000 },
  { id: 'short', label: 'Up to 2 hours', maxHours: 2, radius: 10000 },
  { id: 'medium', label: '2–4 hours', maxHours: 4, radius: 20000 },
  { id: 'long', label: 'Half day or more', maxHours: Infinity, radius: 35000 },
];

// Budget filter, in SAR per person. Based on ESTIMATED cost tiers (see utils/placeInfo.js).
export const BUDGET_OPTIONS = [
  { id: 'any', label: 'Any budget', maxTier: 3 },
  { id: 'free', label: 'Free only', maxTier: 0 },
  { id: 'low', label: 'Up to 50 SAR', maxTier: 1 },
  { id: 'medium', label: 'Up to 150 SAR', maxTier: 2 },
];

// Group size limit from the proposal ("a group for up to 10 participants").
export const MAX_GROUP_SIZE = 10;
export const MIN_GROUP_SIZE = 2;

// Place search settings.
export const PLACES_RESULT_LIMIT = 20; // max places per mood search
export const PLACES_ALL_MOODS_LIMIT = 30; // max places when "All moods" is selected
export const PLACES_MIN_BEFORE_FALLBACK = 8; // fewer main results than this -> add fallback places

// Profile limits (also enforced in firestore.rules).
export const PROFILE_LIMITS = { nameMax: 50, bioMax: 200, cityMax: 50 };
export const PLAN_NOTE_MAX = 300;

// ---------- Groups (Phase 3) ----------

// Text limits for groups and join requests (also enforced in firestore.rules).
export const GROUP_LIMITS = {
  titleMin: 3,
  titleMax: 80,
  descriptionMin: 10,
  descriptionMax: 500,
  maxDaysAhead: 365, // outings can be planned up to one year ahead
};

// Group outings use Saudi time (UTC+3, no daylight saving) for every city we support.
export const SAUDI_TIME_ZONE = 'Asia/Riyadh';
export const SAUDI_UTC_OFFSET = '+03:00';

// Public meeting places suggested for each mood (Geoapify categories).
// Busy, well-known public venues only. Cafés and malls are the fallback: they are
// everywhere, so mixing them in first would hide the mood's own venues (e.g. museums).
export const MEETING_PLACE_CATEGORIES = {
  relax: 'leisure.park,beach',
  adventure: 'leisure.park,sport.sports_centre',
  fun: 'commercial.shopping_mall,entertainment.cinema,entertainment.bowling_alley',
  culture: 'entertainment.museum,entertainment.culture,heritage',
};
export const MEETING_PLACE_FALLBACK = 'commercial.shopping_mall,catering.cafe';
export const MEETING_PLACE_LIMIT = 8;

// Groups page filters.
export const DEFAULT_GROUP_FILTERS = { query: '', mood: 'all', city: 'all', date: 'upcoming', availability: 'any' };
export const GROUP_DATE_OPTIONS = [
  { id: 'upcoming', label: 'All upcoming' },
  { id: 'today', label: 'Today' },
  { id: 'week', label: 'Next 7 days' },
  { id: 'month', label: 'Next 30 days' },
  { id: 'past', label: 'Past outings' },
];
export const GROUP_AVAILABILITY_OPTIONS = [
  { id: 'any', label: 'Any availability' },
  { id: 'open', label: 'Spots available' },
  { id: 'full', label: 'Full' },
];
