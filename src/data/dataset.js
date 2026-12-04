/**
 * Deterministic dataset builder.
 *
 * `mulberry32` gives the demo a stable seed, so every reload produces the same
 * findings, scores and trend line — no hydration drift, no random UI jumps.
 */

import { ASSETS, ASSIGNEES, ENGINES, ENDPOINTS, SCAN_PROFILES, TEMPLATES } from './catalog';
import { SEVERITY_META, severityFromCvss } from '../utils/severity';

const MINUTE = 60_000;
const HOUR = 3_600_000;
const DAY = 86_400_000;

const FINDING_COUNT = 168;
const STATUS_POOL = [
  'Open',
  'Open',
  'Open',
  'Open',
  'Open',
  'Open',
  'In Progress',
  'In Progress',
  'Fixed',
  'Fixed',
  'Fixed',
  'Risk Accepted',
  'False Positive',
];

const HTTP_METHODS = ['GET', 'POST', 'PUT', 'DELETE'];
const CONFIDENCE_POOL = ['Confirmed', 'Confirmed', 'High', 'Medium'];

function mulberry32(seed) {
  let state = seed;
  return function random() {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function buildDataset() {
  const now = Date.now();
  const random = mulberry32(20261204);
  const between = (min, max) => min + Math.floor(random() * (max - min + 1));
  const pick = (list) => list[Math.floor(random() * list.length)];

  const findings = Array.from({ length: FINDING_COUNT }, (_, index) => {
    const template = TEMPLATES[index % TEMPLATES.length];
    const asset = ASSETS[(index * 7 + 3) % ASSETS.length];
    const severity = severityFromCvss(template.cvss);
    const status = pick(STATUS_POOL);
    const discoveredAt = now - between(1, 86) * DAY - between(0, 22) * HOUR;
    const slaDays = SEVERITY_META[severity].slaDays;
    const isHttp = asset.type === 'Web App' || asset.type === 'API';
    const endpoints = ENDPOINTS[asset.type] ?? ENDPOINTS['Web App'];
    const fixedAt = status === 'Fixed' ? Math.min(now - HOUR, discoveredAt + between(1, Math.max(2, slaDays)) * DAY) : null;

    return {
      id: `FND-${1200 + index}`,
      title: template.title,
      category: template.category,
      severity,
      cvss: template.cvss,
      vector: template.vector,
      cwe: template.cwe,
      cve: template.cve ?? null,
      asset,
      endpoint: pick(endpoints),
      method: isHttp ? pick(HTTP_METHODS) : null,
      status,
      discoveredAt: new Date(discoveredAt).toISOString(),
      dueAt: new Date(discoveredAt + slaDays * DAY).toISOString(),
      fixedAt: fixedAt ? new Date(fixedAt).toISOString() : null,
      lastSeenAt: new Date(now - between(0, 32) * HOUR).toISOString(),
      assignee: pick(ASSIGNEES),
      confidence: pick(CONFIDENCE_POOL),
      exploitAvailable: severity === 'critical' || (severity === 'high' && random() < 0.35),
      patchAvailable: random() < 0.72,
      impact: template.impact,
      remediation: template.remediation,
      evidence: template.evidence,
      references: template.refs,
    };
  });

  const scans = Array.from({ length: 16 }, (_, index) => {
    const asset = ASSETS[(index * 5 + 1) % ASSETS.length];
    const failed = index === 6;
    return {
      id: `SCN-${3100 + index}`,
      target: asset.name,
      assetId: asset.id,
      profile: pick(SCAN_PROFILES),
      engine: pick(ENGINES).name,
      status: failed ? 'Failed' : 'Completed',
      startedAt: new Date(now - (index * 19 + 2) * HOUR).toISOString(),
      durationSec: between(52, 540),
      findings: between(1, 24),
      critical: between(0, 4),
      note: failed ? 'TLS handshake timed out after 90s' : null,
    };
  });

  let score = 74;
  const trend = Array.from({ length: 30 }, (_, index) => {
    score = Math.min(88, Math.max(44, score - 0.65 + (random() - 0.5) * 5.2));
    return {
      date: new Date(now - (29 - index) * DAY).toISOString(),
      value: Math.round(score),
    };
  });

  return {
    generatedAt: new Date(now).toISOString(),
    assets: ASSETS,
    findings,
    scans,
    engines: ENGINES,
    trend,
    scanProfiles: SCAN_PROFILES,
    lastSweepAt: new Date(now - 138 * MINUTE).toISOString(),
  };
}

/** Shape a finished interactive scan into the same record used by history. */
export function createScanRecord({ id, target, profile, startedAt, durationSec, findings, critical }) {
  return {
    id,
    target,
    assetId: null,
    profile,
    engine: 'DAST',
    status: 'Completed',
    startedAt,
    durationSec,
    findings,
    critical,
    note: null,
  };
}
