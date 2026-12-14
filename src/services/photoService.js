/**
 * Verified place photos from Wikimedia Commons (free, no API key).
 *
 * A photo is only used when it is linked to THAT exact place, either by the map entry itself
 * (OpenStreetMap "wikimedia_commons" / "image" tag) or by the place's own Wikidata item.
 * utils/photoRules.js rejects links that point to something else. Places without a verified
 * photo get a labelled category illustration instead.
 */
import { choosePhotoFile } from '../utils/photoRules';
import { createRequestCache } from '../utils/requestCache';
import { fetchJson } from './apiClient';

const WIKIDATA_API = 'https://www.wikidata.org/w/api.php';
const COMMONS_API = 'https://commons.wikimedia.org/w/api.php';
// 500px is a standard Commons size. Other sizes (e.g. 640) are served as much larger files.
const THUMB_WIDTH = 500;
const MAX_PER_REQUEST = 50; // limit of both APIs

const cachedRequest = createRequestCache();
const cachedFetch = (url) => cachedRequest(url, () => fetchJson(url));

/** Removes HTML tags from Commons metadata (author names are often links). */
const stripHtml = (text = '') =>
  text
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^(.+?)\1$/, '$1'); // Commons sometimes repeats the text, e.g. "Unknown authorUnknown author"

/** Wikidata items (position, country, image...) keyed by id. */
async function getEntities(ids) {
  if (ids.length === 0) return {};
  const params = new URLSearchParams({
    action: 'wbgetentities',
    ids: ids.join('|'),
    props: 'claims',
    format: 'json',
    origin: '*', // allows the request from the browser (CORS)
  });
  return (await cachedFetch(`${WIKIDATA_API}?${params}`)).entities || {};
}

/** Thumbnail URL, author and licence for Commons files, keyed by file name. */
async function getFileInfo(fileNames) {
  if (fileNames.length === 0) return {};
  const params = new URLSearchParams({
    action: 'query',
    titles: fileNames.map((name) => `File:${name}`).join('|'),
    prop: 'imageinfo',
    iiprop: 'url|extmetadata',
    iiurlwidth: String(THUMB_WIDTH),
    format: 'json',
    origin: '*',
  });
  const pages = (await cachedFetch(`${COMMONS_API}?${params}`)).query?.pages || {};

  const infoByFile = {};
  for (const page of Object.values(pages)) {
    const image = page.imageinfo?.[0];
    const license = image?.extmetadata?.LicenseShortName?.value;
    if (!image?.thumburl || !license) continue; // never show a photo without a known licence
    infoByFile[page.title.replace(/^File:/, '').replace(/_/g, ' ')] = {
      url: image.thumburl,
      author: stripHtml(image.extmetadata?.Artist?.value) || 'Unknown author',
      license,
      sourceUrl: image.descriptionurl,
    };
  }
  return infoByFile;
}

/**
 * @param {Array} places places from placesService (with wikidataId, photoFile, lat, lon)
 * @returns {Promise<Record<string, {url, author, license, sourceUrl}>>} photos keyed by place id
 */
export async function getPlacePhotos(places) {
  const ids = [...new Set(places.map((place) => place.wikidataId).filter(Boolean))].slice(0, MAX_PER_REQUEST);
  const entities = await getEntities(ids);

  const fileByPlace = {};
  for (const place of places) {
    const fileName = choosePhotoFile(place, entities[place.wikidataId]);
    if (fileName) fileByPlace[place.id] = fileName;
  }
  const fileNames = [...new Set(Object.values(fileByPlace))].slice(0, MAX_PER_REQUEST);
  const infoByFile = await getFileInfo(fileNames);

  const photos = {};
  for (const [placeId, fileName] of Object.entries(fileByPlace)) {
    if (infoByFile[fileName]) photos[placeId] = infoByFile[fileName];
  }
  return photos;
}
