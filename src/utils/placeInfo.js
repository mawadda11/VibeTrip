/**
 * ESTIMATED information for each kind of place: cost, typical visit length,
 * and whether it is indoor or outdoor.
 *
 * Geoapify does not provide prices or opening hours for most Saudi places,
 * so these values are general estimates per category. The UI always labels
 * them as "Est." so users are never misled.
 *
 * Pure functions with no imports, so they are easy to unit test.
 */

// Cost tiers (SAR per person, estimated).
export const COST_TIERS = [
  { tier: 0, label: 'Free' },
  { tier: 1, label: 'Under 50 SAR' },
  { tier: 2, label: '50–150 SAR' },
  { tier: 3, label: '150+ SAR' },
];

// Ordered from most specific to least specific - the first matching prefix wins.
// group: used for the category filter chips.
const CATEGORY_RULES = [
  { prefix: 'entertainment.theme_park', label: 'Theme park', group: 'Entertainment', cost: 3, hours: 4, indoor: false },
  { prefix: 'entertainment.water_park', label: 'Water park', group: 'Entertainment', cost: 3, hours: 4, indoor: false },
  { prefix: 'entertainment.activity_park', label: 'Activity park', group: 'Sports & active', cost: 3, hours: 3, indoor: false },
  { prefix: 'entertainment.aquarium', label: 'Aquarium', group: 'Entertainment', cost: 2, hours: 2.5, indoor: true },
  { prefix: 'entertainment.zoo', label: 'Zoo', group: 'Entertainment', cost: 1, hours: 2.5, indoor: false },
  { prefix: 'entertainment.cinema', label: 'Cinema', group: 'Entertainment', cost: 2, hours: 2.5, indoor: true },
  { prefix: 'entertainment.bowling_alley', label: 'Bowling', group: 'Entertainment', cost: 2, hours: 1.5, indoor: true },
  { prefix: 'entertainment.escape_game', label: 'Escape room', group: 'Entertainment', cost: 2, hours: 1.5, indoor: true },
  { prefix: 'entertainment.amusement_arcade', label: 'Arcade', group: 'Entertainment', cost: 2, hours: 1.5, indoor: true },
  { prefix: 'entertainment.miniature_golf', label: 'Mini golf', group: 'Entertainment', cost: 2, hours: 1.5, indoor: false },
  { prefix: 'entertainment.museum', label: 'Museum', group: 'Museums & arts', cost: 1, hours: 2, indoor: true },
  { prefix: 'entertainment.culture.theatre', label: 'Theatre', group: 'Museums & arts', cost: 2, hours: 2.5, indoor: true },
  { prefix: 'entertainment.culture', label: 'Arts & culture', group: 'Museums & arts', cost: 1, hours: 2, indoor: true },
  { prefix: 'tourism.sights.archaeological_site', label: 'Archaeological site', group: 'Heritage', cost: 1, hours: 2, indoor: false },
  { prefix: 'tourism.sights.castle', label: 'Castle', group: 'Heritage', cost: 1, hours: 1.5, indoor: false },
  { prefix: 'tourism.sights.fort', label: 'Fort', group: 'Heritage', cost: 1, hours: 1.5, indoor: false },
  { prefix: 'tourism.sights.ruines', label: 'Ruins', group: 'Heritage', cost: 0, hours: 1, indoor: false },
  { prefix: 'tourism.sights.city_gate', label: 'Historic gate', group: 'Heritage', cost: 0, hours: 0.5, indoor: false },
  { prefix: 'tourism.sights.memorial.aircraft', label: 'Aircraft exhibit', group: 'Museums & arts', cost: 1, hours: 1, indoor: false },
  { prefix: 'tourism.sights.memorial', label: 'Monument', group: 'Heritage', cost: 0, hours: 0.5, indoor: false },
  { prefix: 'tourism.attraction.artwork', label: 'Public art', group: 'Museums & arts', cost: 0, hours: 0.5, indoor: false },
  { prefix: 'tourism.attraction.viewpoint', label: 'Viewpoint', group: 'Parks & nature', cost: 0, hours: 1, indoor: false },
  { prefix: 'tourism', label: 'Sight', group: 'Heritage', cost: 0, hours: 1, indoor: false },
  { prefix: 'heritage', label: 'Heritage site', group: 'Heritage', cost: 0, hours: 1.5, indoor: false },
  { prefix: 'building.historic', label: 'Historic building', group: 'Heritage', cost: 0, hours: 1, indoor: false },
  { prefix: 'leisure.park', label: 'Park', group: 'Parks & nature', cost: 0, hours: 1.5, indoor: false },
  { prefix: 'beach', label: 'Beach', group: 'Parks & nature', cost: 0, hours: 2, indoor: false },
  { prefix: 'natural.water', label: 'Waterfront', group: 'Parks & nature', cost: 0, hours: 1, indoor: false },
  { prefix: 'natural.mountain', label: 'Mountain', group: 'Parks & nature', cost: 0, hours: 3, indoor: false },
  { prefix: 'natural.protected_area', label: 'Nature reserve', group: 'Parks & nature', cost: 0, hours: 3, indoor: false },
  { prefix: 'national_park', label: 'National park', group: 'Parks & nature', cost: 0, hours: 4, indoor: false },
  { prefix: 'natural', label: 'Nature', group: 'Parks & nature', cost: 0, hours: 2, indoor: false },
  { prefix: 'camping', label: 'Camp site', group: 'Parks & nature', cost: 1, hours: 5, indoor: false },
  { prefix: 'sport.stadium', label: 'Stadium', group: 'Sports & active', cost: 2, hours: 3, indoor: false },
  { prefix: 'sport.sports_centre', label: 'Sports centre', group: 'Sports & active', cost: 1, hours: 1.5, indoor: true },
  { prefix: 'sport.pitch', label: 'Sports pitch', group: 'Sports & active', cost: 1, hours: 1.5, indoor: false },
  { prefix: 'sport.fitness', label: 'Gym', group: 'Sports & active', cost: 1, hours: 1.5, indoor: true },
  { prefix: 'sport.swimming_pool', label: 'Swimming pool', group: 'Sports & active', cost: 1, hours: 1.5, indoor: true },
  { prefix: 'activity.sport_club', label: 'Sports club', group: 'Sports & active', cost: 1, hours: 1.5, indoor: true },
  { prefix: 'sport', label: 'Sports', group: 'Sports & active', cost: 1, hours: 1.5, indoor: true },
  { prefix: 'catering.cafe', label: 'Café', group: 'Cafés & food', cost: 1, hours: 1, indoor: true },
  { prefix: 'catering', label: 'Restaurant', group: 'Cafés & food', cost: 2, hours: 1.5, indoor: true },
  { prefix: 'commercial.shopping_mall', label: 'Shopping mall', group: 'Shopping', cost: 0, hours: 2, indoor: true },
];

const DEFAULT_INFO = { label: 'Place', group: 'Other', cost: 1, hours: 1.5, indoor: false };

/**
 * Returns estimated info for a Geoapify category such as "entertainment.cinema".
 * @returns {{label:string, group:string, cost:number, hours:number, indoor:boolean}}
 */
export function getPlaceInfo(category = '') {
  const rule = CATEGORY_RULES.find(
    (item) => category === item.prefix || category.startsWith(`${item.prefix}.`)
  );
  return rule ? { ...rule } : { ...DEFAULT_INFO };
}

export function getCostLabel(tier) {
  return COST_TIERS.find((item) => item.tier === tier)?.label || '';
}

/** Formats estimated hours, e.g. 1.5 -> "1.5 h", 0.5 -> "30 min". */
export function formatHours(hours) {
  return hours < 1 ? `${Math.round(hours * 60)} min` : `${hours} h`;
}
