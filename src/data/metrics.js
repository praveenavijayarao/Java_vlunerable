/** Pure selectors that turn raw findings into the numbers the dashboard shows. */

import { isOpenFinding } from '../utils/severity';

const DAY = 86_400_000;

function emptyCounts() {
  return { critical: 0, high: 0, medium: 0, low: 0 };
}

function groupCategories(openFindings) {
  const groups = new Map();

  for (const finding of openFindings) {
    let group = groups.get(finding.category);
    if (!group) {
      group = { category: finding.category, open: 0, ...emptyCounts() };
      groups.set(finding.category, group);
    }
    group.open += 1;
    group[finding.severity] += 1;
  }

  return [...groups.values()].sort((a, b) => b.open - a.open);
}

function groupEnvironments(openFindings) {
  const groups = new Map(
    ['Production', 'Staging', 'Development'].map((environment) => [environment, { environment, open: 0, critical: 0 }]),
  );

  for (const finding of openFindings) {
    const group = groups.get(finding.asset.environment);
    if (!group) continue;
    group.open += 1;
    if (finding.severity === 'critical') group.critical += 1;
  }

  return [...groups.values()];
}

/**
 * Open-finding count for each of the last `days` days. A finding counts once it
 * has been discovered and drops out when it is fixed or dismissed.
 */
export function buildHistory(findings, days, predicate = () => true) {
  const now = Date.now();

  return Array.from({ length: days }, (_, index) => {
    const at = now - (days - 1 - index) * DAY;

    return findings.reduce((total, finding) => {
      if (finding.status === 'False Positive' || !predicate(finding)) return total;
      if (Date.parse(finding.discoveredAt) > at) return total;
      if (finding.fixedAt && Date.parse(finding.fixedAt) <= at) return total;
      return total + 1;
    }, 0);
  });
}

export function buildMetrics(findings, assets) {
  const now = Date.now();
  const bySeverityAll = emptyCounts();
  const bySeverityOpen = emptyCounts();
  const statusCounts = {};
  const open = [];

  let fixedLast30 = 0;
  let newThisWeek = 0;
  let mttrTotalDays = 0;
  let mttrSamples = 0;
  let openCvssTotal = 0;

  for (const finding of findings) {
    bySeverityAll[finding.severity] += 1;
    statusCounts[finding.status] = (statusCounts[finding.status] ?? 0) + 1;

    const discoveredAt = Date.parse(finding.discoveredAt);
    if (now - discoveredAt <= 7 * DAY) newThisWeek += 1;

    if (finding.status === 'Fixed') {
      const fixedAt = finding.fixedAt ? Date.parse(finding.fixedAt) : discoveredAt;
      if (now - fixedAt <= 30 * DAY) fixedLast30 += 1;
      if (finding.fixedAt) {
        mttrTotalDays += (fixedAt - discoveredAt) / DAY;
        mttrSamples += 1;
      }
      continue;
    }

    if (!isOpenFinding(finding)) continue;

    open.push(finding);
    bySeverityOpen[finding.severity] += 1;
    openCvssTotal += finding.cvss;
  }

  const overdue = open.filter((finding) => Date.parse(finding.dueAt) < now).length;
  const coveredAssets = assets.filter((asset) => asset.lastScanHoursAgo <= 7 * 24).length;

  return {
    total: findings.length,
    open: open.length,
    fixed: statusCounts.Fixed ?? 0,
    bySeverityAll,
    bySeverityOpen,
    statusCounts,
    riskScore: open.length > 0 ? Math.round((openCvssTotal / open.length) * 10) : 0,
    avgCvss: open.length > 0 ? openCvssTotal / open.length : 0,
    overdue,
    slaCompliance: open.length > 0 ? Math.round(((open.length - overdue) / open.length) * 100) : 100,
    mttrDays: mttrSamples > 0 ? mttrTotalDays / mttrSamples : 0,
    fixedLast30,
    newThisWeek,
    coverage: assets.length > 0 ? Math.round((coveredAssets / assets.length) * 100) : 0,
    categories: groupCategories(open),
    environments: groupEnvironments(open),
    openHistory: buildHistory(findings, 14),
    criticalHistory: buildHistory(findings, 14, (finding) => finding.severity === 'critical'),
  };
}

/** Per-asset rollup used by the inventory grid and the overview ranking. */
export function buildAssetSummaries(assets, findings) {
  const rollup = new Map();

  for (const finding of findings) {
    let entry = rollup.get(finding.asset.id);
    if (!entry) {
      entry = { total: 0, open: 0, cvssTotal: 0, counts: emptyCounts() };
      rollup.set(finding.asset.id, entry);
    }

    entry.total += 1;
    if (!isOpenFinding(finding)) continue;

    entry.open += 1;
    entry.counts[finding.severity] += 1;
    entry.cvssTotal += finding.cvss;
  }

  return assets
    .map((asset) => {
      const entry = rollup.get(asset.id) ?? { total: 0, open: 0, cvssTotal: 0, counts: emptyCounts() };
      return {
        ...asset,
        total: entry.total,
        open: entry.open,
        counts: entry.counts,
        riskScore: entry.open > 0 ? Math.round((entry.cvssTotal / entry.open) * 10) : 0,
        lastScanAt: new Date(Date.now() - asset.lastScanHoursAgo * 3_600_000).toISOString(),
      };
    })
    .sort((a, b) => b.riskScore - a.riskScore || b.open - a.open);
}
