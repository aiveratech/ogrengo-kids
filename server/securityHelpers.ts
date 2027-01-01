const SAFE_PROP_KEY_RE = /^[a-zA-Z0-9_.-]{1,40}$/;
const BLOCKED_PROP_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

export type SafeTelemetryValue = string | number | boolean | null;

/**
 * Sanitizes client-supplied telemetry properties before persisting to Postgres.
 * Drops nested objects/arrays, blocks prototype-pollution keys, caps key count,
 * truncates strings, and guarantees total serialized JSON stays <= 1024 bytes.
 */
export function sanitizeTelemetryProperties(
  raw: unknown,
  opts?: { maxKeys?: number; maxStringLen?: number; maxBytes?: number }
): Record<string, SafeTelemetryValue> {
  const maxKeys = opts?.maxKeys ?? 16;
  const maxStringLen = opts?.maxStringLen ?? 120;
  const maxBytes = opts?.maxBytes ?? 1024;

  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return {};
  }

  const out: Record<string, SafeTelemetryValue> = {};
  let count = 0;

  for (const [key, val] of Object.entries(raw as Record<string, unknown>)) {
    if (count >= maxKeys) break;
    if (BLOCKED_PROP_KEYS.has(key) || !SAFE_PROP_KEY_RE.test(key)) continue;

    let cleanVal: SafeTelemetryValue | undefined;
    if (val === null) {
      cleanVal = null;
    } else if (typeof val === 'boolean') {
      cleanVal = val;
    } else if (typeof val === 'number' && Number.isFinite(val)) {
      cleanVal = Math.round(val * 1000) / 1000;
    } else if (typeof val === 'string') {
      cleanVal = val.replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, maxStringLen);
    }

    if (cleanVal === undefined) continue;

    const candidate = { ...out, [key]: cleanVal };
    if (Buffer.byteLength(JSON.stringify(candidate), 'utf8') > maxBytes) {
      break;
    }
    out[key] = cleanVal;
    count += 1;
  }

  return out;
}

/**
 * Bounds in-memory rate-limit maps by evicting expired entries first and,
 * if still above maxKeys, dropping oldest inserted keys.
 */
export function pruneRateMap(
  map: Map<string, number[]>,
  now = Date.now(),
  windowMs = 60_000,
  maxKeys = 10_000
): number {
  if (map.size <= maxKeys) return 0;

  let removed = 0;
  for (const [k, timestamps] of map.entries()) {
    const active = timestamps.filter((ts) => now - ts < windowMs);
    if (active.length === 0) {
      map.delete(k);
      removed += 1;
    } else if (active.length !== timestamps.length) {
      map.set(k, active);
    }
  }

  while (map.size > maxKeys) {
    const oldestKey = map.keys().next().value;
    if (oldestKey === undefined) break;
    map.delete(oldestKey);
    removed += 1;
  }

  return removed;
}
