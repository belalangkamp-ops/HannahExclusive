import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyImageSizePreset,
  fitDimensionsInside,
  getPaperFormat,
  normalizeRotation,
  reorderZIndices,
  resizeRect,
} from './geometry';
import type { ImagePageElement } from '../types/studio';

test('getPaperFormat returns DIN A5 portrait dimensions', () => {
  const format = getPaperFormat('a5-portrait');
  assert.equal(format.widthMm, 148);
  assert.equal(format.heightMm, 210);
  assert.ok(format.heightPx > format.widthPx);
});

test('fitDimensionsInside keeps aspect ratio strictly', () => {
  const fitted = fitDimensionsInside(800, 400, 300, 300);
  assert.equal(fitted.width, 300);
  assert.equal(fitted.height, 150);
});

test('resizeRect with keepAspectRatio locks ratio on corner drag', () => {
  const next = resizeRect(
    { x: 100, y: 100, width: 200, height: 100 },
    'se',
    100,
    20,
    { keepAspectRatio: true, aspectRatio: 2 },
  );
  assert.equal(next.width, 300);
  assert.equal(next.height, 150);
  assert.equal(next.x, 100);
  assert.equal(next.y, 100);
});

test('resizeRect without keepAspectRatio allows free stretching', () => {
  const next = resizeRect(
    { x: 50, y: 50, width: 200, height: 100 },
    'e',
    80,
    0,
    { keepAspectRatio: false },
  );
  assert.equal(next.width, 280);
  assert.equal(next.height, 100);
});

test('normalizeRotation wraps into [-180, 180]', () => {
  assert.equal(normalizeRotation(370), 10);
  assert.equal(normalizeRotation(-190), 170);
  assert.equal(normalizeRotation(0), 0);
});

test('applyImageSizePreset centers full-page image inside DIN A5 margins', () => {
  const a5 = getPaperFormat('a5-portrait');
  const rect = applyImageSizePreset('full-page', a5, 800, 600, true);
  assert.ok(rect.x >= 32);
  assert.ok(rect.y >= 32);
  assert.ok(Math.abs(rect.width / rect.height - 800 / 600) < 0.02);
});

test('reorderZIndices moves layers correctly', () => {
  const base = (id: string, zIndex: number): ImagePageElement => ({
    id,
    type: 'image',
    mediaId: 'm1',
    x: 0,
    y: 0,
    width: 100,
    height: 100,
    rotation: 0,
    zIndex,
    keepAspectRatio: true,
    naturalWidth: 100,
    naturalHeight: 100,
    borderRadius: 0,
  });
  const list = [base('a', 1), base('b', 2), base('c', 3)];
  const moved = reorderZIndices(list, 'a', 'front').sort((x, y) => x.zIndex - y.zIndex);
  assert.deepEqual(
    moved.map((el) => el.id),
    ['b', 'c', 'a'],
  );
});
