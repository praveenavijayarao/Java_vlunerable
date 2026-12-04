/** Severity + status vocabulary shared by data, UI and charts. */

export const SEVERITY_ORDER = ['critical', 'high', 'medium', 'low'];

export const SEVERITY_META = {
  critical: { label: 'Critical', rank: 0, slaDays: 7 },
  high: { label: 'High', rank: 1, slaDays: 14 },
  medium: { label: 'Medium', rank: 2, slaDays: 30 },
  low: { label: 'Low', rank: 3, slaDays: 90 },
};

/** CSS custom properties keep dark / light themes in sync for hand-drawn SVG. */
export const SEVERITY_COLOR = {
  critical: 'var(--critical)',
  high: 'var(--high)',
  medium: 'var(--medium)',
  low: 'var(--low)',
};

export const STATUSES = ['Open', 'In Progress', 'Fixed', 'Risk Accepted', 'False Positive'];

export const STATUS_TONE = {
  Open: 'open',
  'In Progress': 'info',
  Fixed: 'success',
  'Risk Accepted': 'medium',
  'False Positive': 'neutral',
};

const OPEN_STATUSES = new Set(['Open', 'In Progress', 'Risk Accepted']);

export function isOpenFinding(finding) {
  return OPEN_STATUSES.has(finding.status);
}

export function severityFromCvss(cvss) {
  if (cvss >= 9) return 'critical';
  if (cvss >= 7) return 'high';
  if (cvss >= 4) return 'medium';
  return 'low';
}

export function riskBand(score) {
  if (score >= 75) return { label: 'Critical exposure', tone: 'critical' };
  if (score >= 55) return { label: 'Elevated risk', tone: 'high' };
  if (score >= 35) return { label: 'Moderate risk', tone: 'medium' };
  return { label: 'Controlled', tone: 'success' };
}
