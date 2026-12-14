/**
 * Rules that decide whether a Wikimedia photo really shows a place.
 * Pure functions, tested in tests/unit/photoRules.test.mjs.
 *
 * Why they are needed: some map entries link to a Wikidata item that is NOT the place, e.g.
 * - an aircraft on display links to the aircraft MODEL (its photo shows another airline's plane),
 * - a historic battlefield links to the BATTLE (its image is an old painting of people).
 * Showing those would be inaccurate and could be offensive, so the rules are strict:
 * when in doubt, the card shows a labelled illustration instead.
 */
import { distanceKm } from './geo.js'; // .js extension lets the Node unit tests import this file

const MAX_DISTANCE_KM = 3; // large places (districts, mountains) can be mapped at another point
const SAUDI_ARABIA = 'Q851';

// Artworks, documents and drawings are not photos of a place.
const NOT_A_PHOTO_PATTERN =
  /prophet|muhammad|mohammed|mahomet|quran|qur'an|manuscript|miniature|painting|depiction|engraving|drawing|portrait|\bmap\b|\blogo\b|coat of arms|diagram|\.(svg|gif|pdf|tiff?|webm|ogv)$/i;

/** Value of the first statement for a Wikidata property, e.g. P18 = image. */
const firstValue = (entity, property) => entity?.claims?.[property]?.[0]?.mainsnak?.datavalue?.value;

/** "File:My_Photo.jpg" -> "My Photo.jpg"; anything else (e.g. "Category:...") -> ''. */
export function toFileName(value = '') {
  return /^File:/i.test(value) ? value.replace(/^File:/i, '').replace(/_/g, ' ').trim() : '';
}

export function looksLikePhoto(fileName = '') {
  return fileName !== '' && !NOT_A_PHOTO_PATTERN.test(fileName);
}

/** Is this Wikidata item the place itself (and not a person, an event or a product model)? */
export function isSamePlace(entity, place) {
  // Events (battles, sieges) have a "point in time" (P585) or a start time (P580).
  if (firstValue(entity, 'P585') || firstValue(entity, 'P580')) return false;

  const position = firstValue(entity, 'P625');
  if (position) {
    return distanceKm(place.lat, place.lon, position.latitude, position.longitude) <= MAX_DISTANCE_KM;
  }
  // No coordinates: accept only things located in Saudi Arabia (P17 = country).
  return firstValue(entity, 'P17')?.id === SAUDI_ARABIA;
}

/**
 * Chooses the Commons file for a place, or '' when there is no trustworthy photo.
 * A file tagged directly on the map entry is preferred; otherwise the Wikidata image (P18).
 */
export function choosePhotoFile(place, entity) {
  if (looksLikePhoto(place.photoFile)) return place.photoFile;
  if (!entity || !isSamePlace(entity, place)) return '';
  const fileName = (firstValue(entity, 'P18') || '').replace(/_/g, ' ');
  return looksLikePhoto(fileName) ? fileName : '';
}
