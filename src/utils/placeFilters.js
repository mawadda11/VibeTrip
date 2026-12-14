/**
 * Client-side filters for place results (search text, category, budget, time)
 * and weather-aware sorting. Pure functions - easy to test.
 */

/** Lowercases and removes Arabic diacritics so searches match more easily. */
export function normalizeText(text = '') {
  return text
    .toLowerCase()
    .replace(/[\u064B-\u0652\u0640]/g, '') // Arabic tashkeel + tatweel
    .trim();
}

/**
 * @param {Array} places Places with { name, localName, address, info }
 * @param {{query?:string, group?:string, maxCostTier?:number, maxHours?:number}} filters
 */
export function filterPlaces(places, { query = '', group = 'all', maxCostTier = 3, maxHours = Infinity } = {}) {
  const search = normalizeText(query);

  return places.filter((place) => {
    const text = normalizeText(`${place.name} ${place.localName} ${place.address}`);
    if (search && !text.includes(search)) return false;
    if (group !== 'all' && place.info.group !== group) return false;
    if (place.info.cost > maxCostTier) return false;
    if (place.info.hours > maxHours) return false;
    return true;
  });
}

/** Unique category groups in the results, for the filter chips. */
export function getCategoryGroups(places) {
  return [...new Set(places.map((place) => place.info.group))].sort();
}

/**
 * On an "indoor day" (bad weather), indoor places are moved to the top.
 * Otherwise the original order (closest first) is kept.
 */
export function sortForWeather(places, setting) {
  if (setting !== 'indoor') return places;
  return [...places].sort((a, b) => Number(b.info.indoor) - Number(a.info.indoor));
}
