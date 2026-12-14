// Unit tests for the "is this really a photo of this place?" rules. Run: npm run test:unit
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { choosePhotoFile, isSamePlace, looksLikePhoto, toFileName } from '../../src/utils/photoRules.js';

const MASMAK = { lat: 24.6312, lon: 46.7134, photoFile: '' };
const claim = (value) => [{ mainsnak: { datavalue: { value } } }];
const at = (latitude, longitude) => claim({ latitude, longitude });

test('a Wikidata item at the same position is the same place', () => {
  const entity = { claims: { P625: at(24.6311, 46.7133), P18: claim('Masmak_castle.jpg') } };
  assert.equal(choosePhotoFile(MASMAK, entity), 'Masmak castle.jpg');
});

test('an item far away is not the same place', () => {
  assert.equal(isSamePlace({ claims: { P625: at(26.5, 37.9) } }, MASMAK), false);
});

test('an aircraft model (no position, no country) is not the aircraft on display', () => {
  assert.equal(choosePhotoFile(MASMAK, { claims: { P18: claim('Some airline Boeing 707.jpg') } }), '');
});

test('a landmark without a position is accepted only in Saudi Arabia', () => {
  assert.equal(isSamePlace({ claims: { P17: claim({ id: 'Q851' }) } }, MASMAK), true);
  assert.equal(isSamePlace({ claims: { P17: claim({ id: 'Q30' }) } }, MASMAK), false);
});

test('historic events never provide a photo, even at the same position', () => {
  const battle = { claims: { P625: at(24.6312, 46.7134), P585: claim({ time: '+0625-03-23' }), P18: claim('Battle.jpg') } };
  assert.equal(choosePhotoFile(MASMAK, battle), '');
});

test('paintings, manuscripts, maps and drawings are not photos', () => {
  for (const name of ['The Prophet at a battle.jpg', 'Old painting of a fort.jpg', 'City map.png', 'Hand written Quran.jpg', 'Plan.svg', '']) {
    assert.equal(looksLikePhoto(name), false, name);
  }
  assert.equal(looksLikePhoto('Bab Jadid, Jeddah 1.jpg'), true);
  assert.equal(looksLikePhoto('البلد جدة.jpg'), true);
});

test('a file tagged on the map entry is preferred; categories are ignored', () => {
  assert.equal(toFileName('File:Bab_Jadid.jpg'), 'Bab Jadid.jpg');
  assert.equal(toFileName('Category:Mosques'), '');
  assert.equal(toFileName(undefined), '');
  const entity = { claims: { P625: at(24.6312, 46.7134), P18: claim('Other.jpg') } };
  assert.equal(choosePhotoFile({ ...MASMAK, photoFile: 'Tagged.jpg' }, entity), 'Tagged.jpg');
});

test('no links, no photo', () => {
  assert.equal(choosePhotoFile(MASMAK, undefined), '');
});
