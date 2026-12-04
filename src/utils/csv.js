/**
 * Client-side CSV export.
 *
 * Cells are quoted and prefixed with an apostrophe when they start with a
 * spreadsheet formula character, which neutralises CSV injection (CWE-1236).
 */

const FORMULA_TRIGGER = /^[=+\-@\t\r]/;

function escapeCell(value) {
  const raw = value === null || value === undefined ? '' : String(value);
  const guarded = FORMULA_TRIGGER.test(raw) ? `'${raw}` : raw;
  return `"${guarded.replace(/"/g, '""')}"`;
}

function safeFilename(filename) {
  return filename.replace(/[^\w.-]+/g, '-').replace(/^-+|-+$/g, '').toLowerCase();
}

/** @returns {boolean} false when there is nothing to export. */
export function downloadCsv(filename, headers, rows) {
  if (!Array.isArray(rows) || rows.length === 0) return false;

  const content = [headers, ...rows].map((row) => row.map(escapeCell).join(',')).join('\r\n');
  const blob = new Blob(['\ufeff', content], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = safeFilename(filename.endsWith('.csv') ? filename : `${filename}.csv`);
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  link.remove();

  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return true;
}
