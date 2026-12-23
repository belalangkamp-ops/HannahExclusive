import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatBytes,
  sanitizeFilename,
  validateBackupPayload,
} from './backup';

test('sanitizeFilename converts German umlauts and spaces safely', () => {
  assert.equal(sanitizeFilename('Mein Bilderbuch – Frühling 2026!'), 'mein-bilderbuch-fruehling-2026');
  assert.equal(sanitizeFilename('   '), 'hannah-exclusive');
});

test('formatBytes formats German comma decimals cleanly', () => {
  assert.equal(formatBytes(0), '0 KB');
  assert.equal(formatBytes(1536), '1,5 KB');
  assert.equal(formatBytes(2 * 1024 * 1024), '2,00 MB');
});

test('validateBackupPayload accepts valid HannahExclusive v1 payload', () => {
  const result = validateBackupPayload({
    app: 'HannahExclusive',
    schemaVersion: 1,
    exportedAt: '2026-12-23T00:00:00.000Z',
    books: [],
    media: [],
    pages: [],
    ideas: [],
    palettes: [],
  });
  assert.equal(result.valid, true);
  assert.ok(result.backup);
});

test('validateBackupPayload rejects foreign JSON files cleanly', () => {
  const result = validateBackupPayload({ app: 'SomethingElse', schemaVersion: 1 });
  assert.equal(result.valid, false);
  assert.ok(result.error);
});
