/**
 * Geoapify integration: find a city's coordinates, then nearby places for a mood.
 * All results come live from the Geoapify API (no hardcoded places).
 */
import {
  GEOAPIFY_API_KEY,
  GEOAPIFY_GEOCODE_URL,
  GEOAPIFY_PLACES_URL,
} from '../config/apiConfig';
import {
  MEETING_PLACE_CATEGORIES,
  MEETING_PLACE_FALLBACK,
  MEETING_PLACE_LIMIT,
  MOODS,
  PLACES_ALL_MOODS_LIMIT,
  PLACES_MIN_BEFORE_FALLBACK,
  PLACES_RESULT_LIMIT,
} from '../utils/constants';
import { distanceKm } from '../utils/geo';
import { toFileName } from '../utils/photoRules';
import { getPlaceInfo } from '../utils/placeInfo';
import { createRequestCache } from '../utils/requestCache';
import { fetchJson } from './apiClient';

// Places and city positions rarely change: reuse answers for 10 minutes instead of asking again.
const cachedRequest = createRequestCache(10 * 60 * 1000);
const cachedFetch = (url) => cachedRequest(url, () => fetchJson(url));

// ---------- Data-quality rules (documented in IMPLEMENTATION_PLAN.md) ----------

// Inside the two Holy Mosques, OpenStreetMap tags sacred features as "mountains"
// (Safa, Marwa) or "city gates" (mosque doors). They are not leisure outings,
// so we skip non-museum places inside these zones.
const HOLY_MOSQUE_ZONES = [
  { name: 'Masjid al-Haram', lat: 21.4225, lon: 39.8262, radiusKm: 1.2 },
  { name: "Prophet's Mosque", lat: 24.4672, lon: 39.6112, radiusKm: 0.8 },
];

// Names that show a mis-tagged or non-visitable place (traffic roundabouts,
// hospitals, toilets). English and Arabic.
const EXCLUDED_NAME_PATTERN = /roundabout|hospital|toilet|دوار|مستشفى|دورة مياه|دورات مياه/i;

// Extra rules for group MEETING places (stricter than Explore):
// - children's playgrounds are not suitable meeting points for adult groups,
// - places OpenStreetMap marks as private or restricted access are skipped.
const UNSUITABLE_MEETING_NAME_PATTERN = /playground|kids|ملعب أطفال|ملعب اطفال|ملاهي أطفال/i;
const RESTRICTED_ACCESS_CATEGORIES = ['no_access', 'access_limited', 'access.no', 'access.private'];

// ---------- Helpers ----------

function ensureApiKey() {
  if (!GEOAPIFY_API_KEY) {
    throw new Error('Geoapify API key is missing. Add VITE_GEOAPIFY_API_KEY to your .env file.');
  }
}

function isInHolyMosqueZone(lat, lon) {
  return HOLY_MOSQUE_ZONES.some((zone) => distanceKm(lat, lon, zone.lat, zone.lon) <= zone.radiusKm);
}

/** Splits "a,b,c" into ["a","b","c"]. */
const splitCategories = (categories) => categories.split(',').filter(Boolean);

/** Finds the place's category that matched our search, e.g. "entertainment.cinema". */
function getMatchedCategory(placeCategories, searchedCategories) {
  const matches = placeCategories.filter((category) =>
    searchedCategories.some((searched) => category === searched || category.startsWith(`${searched}.`))
  );
  // The most specific match has the most dot-separated parts.
  matches.sort((a, b) => b.split('.').length - a.split('.').length);
  return matches[0] || placeCategories[0] || '';
}

/** Which mood does a category belong to? Main categories win over fallbacks. */
function getMoodForCategory(category) {
  const matches = (list) =>
    splitCategories(list).some((item) => category === item || category.startsWith(`${item}.`));
  const mainMatch = MOODS.find((mood) => matches(mood.categories));
  const fallbackMatch = MOODS.find((mood) => matches(mood.fallbackCategories));
  return (mainMatch || fallbackMatch || MOODS[0]).id;
}

/** Should this raw Geoapify place be skipped? strict = meeting-place rules. */
function isExcluded(properties, matchedCategory, strict = false) {
  const categories = properties.categories || [];
  if (strict) {
    if (categories.some((category) => RESTRICTED_ACCESS_CATEGORIES.includes(category))) return true;
    if (UNSUITABLE_MEETING_NAME_PATTERN.test(properties.name || '')) return true;
  }
  if (categories.includes('populated_place')) return true; // whole regions/areas
  if (categories.some((category) => category.startsWith('religion'))) return true; // places of worship
  if (EXCLUDED_NAME_PATTERN.test(properties.name || '')) return true;
  if (!matchedCategory.startsWith('entertainment.museum') && isInHolyMosqueZone(properties.lat, properties.lon)) {
    return true;
  }
  return false;
}

/** Converts a raw Geoapify place into the small object the UI uses. */
function toPlace(properties, category) {
  const englishName = properties.name_international?.en;
  return {
    id: properties.place_id,
    name: englishName || properties.name,
    // Keep the local (often Arabic) name when it differs from the English one.
    localName: englishName && englishName !== properties.name ? properties.name : '',
    address: properties.address_line2 || properties.formatted || '',
    category,
    mood: getMoodForCategory(category),
    info: getPlaceInfo(category), // estimated cost / time / indoor (see utils/placeInfo.js)
    distanceKm: typeof properties.distance === 'number' ? properties.distance / 1000 : null,
    // Links to photos of this exact place (checked again in utils/photoRules.js).
    wikidataId: properties.wiki_and_media?.wikidata || '',
    photoFile:
      toFileName(properties.wiki_and_media?.wikimedia_commons) || toFileName(properties.wiki_and_media?.image),
    lat: properties.lat,
    lon: properties.lon,
  };
}

/** Removes duplicates: same id, or the same name (e.g. two branches of a chain). */
function removeDuplicates(places) {
  const seen = new Set();
  return places.filter((place) => {
    const key = place.name.trim().toLowerCase();
    if (seen.has(place.id) || seen.has(key)) return false;
    seen.add(place.id);
    seen.add(key);
    return true;
  });
}

// ---------- Public API ----------

/** Returns { name, lat, lon } for a city name. Saudi cities are preferred. */
export async function getCityCoordinates(city) {
  ensureApiKey();
  const params = new URLSearchParams({
    text: city,
    type: 'city',
    format: 'json',
    limit: '1',
    bias: 'countrycode:sa', // prefer Saudi results, but still allow other countries
    apiKey: GEOAPIFY_API_KEY,
  });

  const data = await cachedFetch(`${GEOAPIFY_GEOCODE_URL}?${params}`);
  const result = data.results?.[0];
  if (!result) throw new Error(`We could not find the city "${city}".`);

  // Show the name the user chose (Geoapify may spell it differently, e.g. "Al-Ula").
  return { name: city, lat: result.lat, lon: result.lon };
}

/**
 * Returns cleaned places around the given coordinates.
 * @param {{lat:number, lon:number}} coords
 * @param {string} categories Geoapify categories (comma separated)
 * @param {{radius:number, limit?:number, strict?:boolean}} options strict = meeting-place rules
 */
export async function getPlacesNearby(coords, categories, { radius, limit = PLACES_RESULT_LIMIT, strict = false }) {
  ensureApiKey();
  const params = new URLSearchParams({
    categories,
    filter: `circle:${coords.lon},${coords.lat},${radius}`,
    bias: `proximity:${coords.lon},${coords.lat}`, // closest places first
    conditions: 'named', // only places that have a name
    // Ask for extra results because some are removed by the data-quality rules.
    limit: String(limit + 10),
    apiKey: GEOAPIFY_API_KEY,
  });

  const data = await cachedFetch(`${GEOAPIFY_PLACES_URL}?${params}`);
  const searched = splitCategories(categories);

  return (data.features || [])
    .map((feature) => feature.properties)
    .map((properties) => ({ properties, category: getMatchedCategory(properties.categories || [], searched) }))
    .filter(({ properties, category }) => !isExcluded(properties, category, strict))
    .map(({ properties, category }) => toPlace(properties, category));
}

/**
 * Main helper used by the Explore page: city coordinates + mood -> places.
 * moodId "all" searches the main categories of every mood together.
 * For one mood, the fallback categories top up cities with few main results.
 */
export async function getPlacesForMood(coords, moodId, radius) {
  if (moodId === 'all') {
    const allCategories = MOODS.map((mood) => mood.categories).join(',');
    const places = await getPlacesNearby(coords, allCategories, { radius, limit: PLACES_ALL_MOODS_LIMIT });
    return removeDuplicates(places).slice(0, PLACES_ALL_MOODS_LIMIT);
  }

  const mood = MOODS.find((item) => item.id === moodId);
  // Remove duplicates first, so a city with many duplicates still gets fallback places.
  let places = removeDuplicates(await getPlacesNearby(coords, mood.categories, { radius }));

  if (places.length < PLACES_MIN_BEFORE_FALLBACK && mood.fallbackCategories) {
    const extraPlaces = await getPlacesNearby(coords, mood.fallbackCategories, { radius });
    places = [...places, ...extraPlaces];
  }

  // Places found through this mood's search belong to this mood.
  return removeDuplicates(places)
    .slice(0, PLACES_RESULT_LIMIT)
    .map((place) => ({ ...place, mood: moodId }));
}

/**
 * Public meeting place suggestions for a group (Phase 3): busy public venues
 * (cafés, malls, parks, museums...) near the city centre that fit the mood.
 * Data comes live from Geoapify/OpenStreetMap - we never invent places, and the
 * UI reminds organizers to check opening hours and access themselves.
 */
export async function getMeetingPlaces(city, moodId) {
  const coords = await getCityCoordinates(city);
  const options = { radius: 15000, limit: MEETING_PLACE_LIMIT, strict: true };
  // Remove duplicates first (one venue can have several map entries), then count.
  let places = removeDuplicates(
    await getPlacesNearby(coords, MEETING_PLACE_CATEGORIES[moodId] || MEETING_PLACE_FALLBACK, options)
  );

  // Few venues for the mood (e.g. small cities): add busy malls and cafés.
  if (places.length < 4) {
    places = removeDuplicates([...places, ...(await getPlacesNearby(coords, MEETING_PLACE_FALLBACK, options))]);
  }
  return places.slice(0, MEETING_PLACE_LIMIT);
}

/** OpenStreetMap link for a place (free, no API key). */
export function getMapUrl(place) {
  return `https://www.openstreetmap.org/?mlat=${place.lat}&mlon=${place.lon}#map=17/${place.lat}/${place.lon}`;
}
