import test from 'node:test';
import assert from 'node:assert/strict';
import { filterCatalogImages, normalizeGermanText } from './search';
import type { CatalogImage } from '../types/studio';

const sample: CatalogImage[] = [
  {
    id: '1',
    title: 'Kätzchen auf der Wiese',
    category: 'Tiere',
    tags: ['katze', 'garten', 'blumen', 'süß'],
    width: 800,
    height: 600,
    dataUrl: 'data:image/svg+xml,<svg/>',
    isSvg: true,
    creditLabel: 'Test',
  },
  {
    id: '2',
    title: 'Märchenschloss in den Wolken',
    category: 'Fantasie',
    tags: ['schloss', 'wolken', 'märchen'],
    width: 600,
    height: 800,
    dataUrl: 'data:image/svg+xml,<svg/>',
    isSvg: true,
    creditLabel: 'Test',
  },
  {
    id: '3',
    title: 'Sternenhimmel mit Planeten',
    category: 'Weltall',
    tags: ['sterne', 'mond', 'planet'],
    width: 800,
    height: 800,
    dataUrl: 'data:image/svg+xml,<svg/>',
    isSvg: true,
    creditLabel: 'Test',
  },
];

test('normalizeGermanText folds umlauts and eszett', () => {
  assert.equal(normalizeGermanText('Märchenschloß Größe'), 'maerchenschloss groesse');
});

test('filterCatalogImages matches German query regardless of umlaut spelling', () => {
  const result = filterCatalogImages(sample, 'Maerchenschloss');
  assert.equal(result.length, 1);
  assert.equal(result[0].id, '2');
});

test('filterCatalogImages returns all items on empty query', () => {
  assert.equal(filterCatalogImages(sample, '').length, 3);
});

test('filterCatalogImages matches tags and category together', () => {
  const result = filterCatalogImages(sample, 'katze', 'Tiere');
  assert.equal(result.length, 1);
  assert.equal(result[0].id, '1');
});
