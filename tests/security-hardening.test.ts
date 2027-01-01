import assert from 'node:assert/strict';
import test from 'node:test';
import { pruneRateMap, sanitizeTelemetryProperties } from '../server/securityHelpers';

test('sanitizeTelemetryProperties keeps safe primitives and drops nested objects, arrays, and invalid keys', () => {
  const clean = sanitizeTelemetryProperties({
    lesson_id: 'pre-a1-greetings-1',
    score: 95.12345,
    completed: true,
    note: null,
    nested: { secret: 'value' },
    list: [1, 2, 3],
    'invalid key!': 'nope',
    constructor: 'bad',
    nanValue: Number.NaN,
    infValue: Number.POSITIVE_INFINITY,
  });

  assert.deepEqual(clean, {
    lesson_id: 'pre-a1-greetings-1',
    score: 95.123,
    completed: true,
    note: null,
  });
  assert.equal(Object.prototype.hasOwnProperty.call(clean, 'nested'), false);
  assert.equal(Object.prototype.hasOwnProperty.call(clean, 'list'), false);
});

test('sanitizeTelemetryProperties blocks prototype-pollution keys and enforces count, string, and byte limits', () => {
  const withProto = JSON.parse('{"__proto__":{"polluted":true},"ok":1}') as unknown;
  const protoClean = sanitizeTelemetryProperties(withProto);
  assert.deepEqual(protoClean, { ok: 1 });
  assert.equal(({} as Record<string, unknown>).polluted, undefined);

  const huge: Record<string, string> = {};
  for (let i = 0; i < 30; i += 1) {
    huge[`k_${i}`] = `v\u0000\u0007_${'x'.repeat(200)}`;
  }
  const clean = sanitizeTelemetryProperties(huge);
  const keys = Object.keys(clean);
  assert.ok(keys.length <= 16);
  assert.ok(String(clean.k_0).length <= 120);
  assert.equal(String(clean.k_0).includes('\u0000'), false);
  assert.ok(Buffer.byteLength(JSON.stringify(clean), 'utf8') <= 1024);
});

test('sanitizeTelemetryProperties returns empty object for non-object inputs', () => {
  assert.deepEqual(sanitizeTelemetryProperties(null), {});
  assert.deepEqual(sanitizeTelemetryProperties('string'), {});
  assert.deepEqual(sanitizeTelemetryProperties(['a', 'b']), {});
});

test('pruneRateMap removes expired entries first and enforces maxKeys upper bound', () => {
  const now = 1_000_000;
  const map = new Map<string, number[]>();
  map.set('expired-1', [now - 120_000]);
  map.set('expired-2', [now - 90_000]);
  map.set('active-1', [now - 10_000]);
  map.set('active-2', [now - 5_000]);
  map.set('active-3', [now - 1_000]);

  const removed = pruneRateMap(map, now, 60_000, 2);
  assert.equal(removed, 3);
  assert.equal(map.size, 2);
  assert.equal(map.has('expired-1'), false);
  assert.equal(map.has('active-2'), true);
  assert.equal(map.has('active-3'), true);
});
