/** Locale-stable formatters. `en-US` keeps snapshots identical across machines. */

const numberFormatter = new Intl.NumberFormat('en-US');
const dateFormatter = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
const shortDateFormatter = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' });
const dateTimeFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
});

const MINUTE = 60_000;
const HOUR = 3_600_000;
const DAY = 86_400_000;

function toTimestamp(value) {
  if (typeof value === 'number') return value;
  return Date.parse(value);
}

export function formatNumber(value) {
  return numberFormatter.format(Number(value) || 0);
}

export function formatDate(value) {
  const timestamp = toTimestamp(value);
  return Number.isNaN(timestamp) ? '—' : dateFormatter.format(timestamp);
}

export function formatShortDate(value) {
  const timestamp = toTimestamp(value);
  return Number.isNaN(timestamp) ? '—' : shortDateFormatter.format(timestamp);
}

export function formatDateTime(value) {
  const timestamp = toTimestamp(value);
  return Number.isNaN(timestamp) ? '—' : dateTimeFormatter.format(timestamp);
}

export function formatRelative(value, now = Date.now()) {
  const timestamp = toTimestamp(value);
  if (Number.isNaN(timestamp)) return '—';

  const diff = timestamp - now;
  const magnitude = Math.abs(diff);
  if (magnitude < MINUTE) return 'just now';

  const unit = magnitude < HOUR ? 'min' : magnitude < DAY ? 'h' : 'd';
  const size = magnitude < HOUR ? Math.round(magnitude / MINUTE) : magnitude < DAY ? Math.round(magnitude / HOUR) : Math.round(magnitude / DAY);

  return diff < 0 ? `${size}${unit} ago` : `in ${size}${unit}`;
}

export function isPast(value) {
  const timestamp = toTimestamp(value);
  return !Number.isNaN(timestamp) && timestamp < Date.now();
}

export function formatDuration(totalSeconds) {
  const seconds = Math.max(0, Math.round(totalSeconds));
  const minutes = Math.floor(seconds / 60);
  const remainder = seconds % 60;
  return minutes > 0 ? `${minutes}m ${String(remainder).padStart(2, '0')}s` : `${remainder}s`;
}

export function formatCvss(value) {
  return Number(value).toFixed(1);
}

export function pluralize(count, singular, plural) {
  return count === 1 ? singular : plural ?? `${singular}s`;
}
