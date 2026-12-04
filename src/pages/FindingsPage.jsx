import { useCallback, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { EnvironmentBadge, SeverityBadge, StatusBadge } from '../components/ui/Badge';
import Icon from '../components/ui/Icon';
import Pagination from '../components/ui/Pagination';
import { EmptyState } from '../components/ui/States';
import { useData, useUi } from '../app/contexts';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import { downloadCsv } from '../utils/csv';
import { formatCvss, formatDate, formatNumber, formatShortDate, isPast } from '../utils/format';
import { SEVERITY_META, SEVERITY_ORDER, STATUSES, isOpenFinding } from '../utils/severity';

const PAGE_SIZE = 12;

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'cvss', label: 'Highest CVSS' },
  { value: 'due', label: 'Due soonest' },
];

export default function FindingsPage() {
  const { findings, assets, metrics } = useData();
  const { openFinding } = useUi();
  const [searchParams, setSearchParams] = useSearchParams();

  const [query, setQuery] = useState('');
  const debouncedQuery = useDebouncedValue(query, 180);
  const [severities, setSeverities] = useState([]);
  const [status, setStatus] = useState('all');
  const [category, setCategory] = useState('all');
  const [environment, setEnvironment] = useState('all');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);

  const assetFilter = searchParams.get('asset') ?? '';
  const assetName = assets.find((asset) => asset.id === assetFilter)?.name ?? assetFilter;

  const categories = useMemo(() => [...new Set(findings.map((finding) => finding.category))].sort(), [findings]);

  const setAssetFilter = useCallback(
    (value) => {
      setSearchParams(
        (current) => {
          const next = new URLSearchParams(current);
          if (value) next.set('asset', value);
          else next.delete('asset');
          return next;
        },
        { replace: true },
      );
      setPage(1);
    },
    [setSearchParams],
  );

  const toggleSeverity = (key) => {
    setSeverities((current) =>
      current.includes(key) ? current.filter((severity) => severity !== key) : [...current, key],
    );
    setPage(1);
  };

  const resetFilters = () => {
    setQuery('');
    setSeverities([]);
    setStatus('all');
    setCategory('all');
    setEnvironment('all');
    setSort('newest');
    setPage(1);
    setAssetFilter('');
  };

  const filtered = useMemo(() => {
    const needle = debouncedQuery.trim().toLowerCase();

    return findings.filter((finding) => {
      if (assetFilter && finding.asset.id !== assetFilter) return false;
      if (severities.length > 0 && !severities.includes(finding.severity)) return false;
      if (status !== 'all' && finding.status !== status) return false;
      if (category !== 'all' && finding.category !== category) return false;
      if (environment !== 'all' && finding.asset.environment !== environment) return false;
      if (!needle) return true;

      const haystack = `${finding.title} ${finding.id} ${finding.cwe} ${finding.cve ?? ''} ${finding.asset.name}`;
      return haystack.toLowerCase().includes(needle);
    });
  }, [findings, assetFilter, severities, status, category, environment, debouncedQuery]);

  const sorted = useMemo(() => {
    const list = [...filtered];

    switch (sort) {
      case 'cvss':
        list.sort((a, b) => b.cvss - a.cvss);
        break;
      case 'oldest':
        list.sort((a, b) => Date.parse(a.discoveredAt) - Date.parse(b.discoveredAt));
        break;
      case 'due':
        list.sort((a, b) => Date.parse(a.dueAt) - Date.parse(b.dueAt));
        break;
      default:
        list.sort((a, b) => Date.parse(b.discoveredAt) - Date.parse(a.discoveredAt));
    }

    return list;
  }, [filtered, sort]);

  const pageCount = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const start = (currentPage - 1) * PAGE_SIZE;
  const visible = sorted.slice(start, start + PAGE_SIZE);
  const hasFilters =
    query !== '' || severities.length > 0 || status !== 'all' || category !== 'all' || environment !== 'all' || assetFilter !== '';

  const rangeLabel =
    sorted.length === 0
      ? 'No matching findings'
      : `${formatNumber(start + 1)}–${formatNumber(Math.min(start + PAGE_SIZE, sorted.length))} of ${formatNumber(sorted.length)}`;

  const handleExport = () => {
    const rows = sorted.map((finding) => [
      finding.id,
      SEVERITY_META[finding.severity].label,
      formatCvss(finding.cvss),
      finding.title,
      finding.category,
      finding.asset.name,
      finding.asset.environment,
      finding.status,
      finding.assignee,
      formatDate(finding.discoveredAt),
      formatDate(finding.dueAt),
    ]);

    downloadCsv(
      `sentinel-findings${assetFilter ? `-${assetFilter}` : ''}`,
      ['ID', 'Severity', 'CVSS', 'Finding', 'Category', 'Asset', 'Environment', 'Status', 'Assignee', 'Discovered', 'Due'],
      rows,
    );
  };

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <span className="eyebrow">Findings register</span>
          <h1 className="page-head__title">Vulnerabilities</h1>
          <p className="page-head__sub">
            {formatNumber(findings.length)} findings across {formatNumber(assets.length)} assets ·{' '}
            {formatNumber(metrics.open)} currently open
          </p>
        </div>

        <div className="page-head__actions">
          <button type="button" className="btn" onClick={handleExport} disabled={sorted.length === 0}>
            <Icon name="download" size={15} />
            Export CSV
          </button>
          <Link className="btn btn--primary" to="/scans">
            <Icon name="scan" size={15} />
            New scan
          </Link>
        </div>
      </header>

      {assetFilter ? (
        <div className="callout callout--spaced">
          <Icon name="filter" size={15} />
          <p>
            Scoped to <strong>{assetName}</strong> <span className="mono muted">({assetFilter})</span>.{' '}
            <button type="button" className="btn btn--sm" onClick={() => setAssetFilter('')}>
              Clear asset filter
            </button>
          </p>
        </div>
      ) : null}

      <section className="card toolbar findings-toolbar" aria-label="Finding filters">
        <div className="toolbar__row">
          <div className="search">
            <span className="search__icon">
              <Icon name="search" size={15} />
            </span>
            <input
              type="search"
              className="input"
              placeholder="Search title, CVE, CWE or asset…"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setPage(1);
              }}
              aria-label="Search findings"
            />
            {query ? (
              <button type="button" className="search__clear" onClick={() => setQuery('')} aria-label="Clear search">
                <Icon name="close" size={13} />
              </button>
            ) : null}
          </div>

          <div className="toolbar__chips" role="group" aria-label="Filter by severity">
            {SEVERITY_ORDER.map((key) => (
              <button
                key={key}
                type="button"
                className={`chip chip--${key}`}
                aria-pressed={severities.includes(key)}
                onClick={() => toggleSeverity(key)}
              >
                <span className="chip__dot" aria-hidden="true" />
                {SEVERITY_META[key].label}
                <span className="muted">{metrics.bySeverityAll[key]}</span>
              </button>
            ))}
          </div>

          <div className="toolbar__spacer" />

          <span className="toolbar__count">{rangeLabel}</span>

          {hasFilters ? (
            <button type="button" className="btn btn--sm" onClick={resetFilters}>
              <Icon name="refresh" size={13} />
              Reset
            </button>
          ) : null}
        </div>

        <div className="toolbar__row">
          <label className="field">
            <span className="field__label">Status</span>
            <select
              className="select"
              value={status}
              onChange={(event) => {
                setStatus(event.target.value);
                setPage(1);
              }}
            >
              <option value="all">All statuses</option>
              {STATUSES.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            <span className="field__label">Category</span>
            <select
              className="select"
              value={category}
              onChange={(event) => {
                setCategory(event.target.value);
                setPage(1);
              }}
            >
              <option value="all">All categories</option>
              {categories.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            <span className="field__label">Environment</span>
            <select
              className="select"
              value={environment}
              onChange={(event) => {
                setEnvironment(event.target.value);
                setPage(1);
              }}
            >
              <option value="all">All environments</option>
              <option value="Production">Production</option>
              <option value="Staging">Staging</option>
              <option value="Development">Development</option>
            </select>
          </label>

          <label className="field">
            <span className="field__label">Sort</span>
            <select
              className="select"
              value={sort}
              onChange={(event) => {
                setSort(event.target.value);
                setPage(1);
              }}
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </section>

      <article className="card card--flush">
        <div className="table-scroll">
          <table className="table">
            <caption className="sr-only">Vulnerability findings matching the active filters</caption>
            <thead>
              <tr>
                <th scope="col">Severity</th>
                <th scope="col">Finding</th>
                <th scope="col">Asset</th>
                <th scope="col">CVSS</th>
                <th scope="col">Status</th>
                <th scope="col">Due</th>
              </tr>
            </thead>
            <tbody>
              {visible.length === 0 ? (
                <tr>
                  <td colSpan={6} className="table__empty">
                    <EmptyState
                      icon="search"
                      title="No findings match these filters"
                      description="Adjust the search, severity chips or dropdowns to widen the result set."
                      action={
                        <button type="button" className="btn" onClick={resetFilters}>
                          <Icon name="refresh" size={14} />
                          Reset filters
                        </button>
                      }
                    />
                  </td>
                </tr>
              ) : (
                visible.map((finding) => {
                  const overdue = isOpenFinding(finding) && isPast(finding.dueAt);

                  return (
                    <tr key={finding.id}>
                      <td>
                        <SeverityBadge severity={finding.severity} />
                      </td>
                      <td>
                        <button type="button" className="row-link" onClick={() => openFinding(finding.id)}>
                          {finding.title}
                        </button>
                        <span className="table__sub">
                          <span className="mono">{finding.id}</span>
                          <span className="dot" aria-hidden="true" />
                          <span>{finding.category}</span>
                          <span>{finding.cwe}</span>
                          {finding.cve ? <span className="mono">{finding.cve}</span> : null}
                        </span>
                      </td>
                      <td>
                        <span className="table__primary mono">{finding.asset.name}</span>
                        <span className="table__sub">
                          <EnvironmentBadge environment={finding.asset.environment} />
                        </span>
                      </td>
                      <td>
                        <span className="cvss">{formatCvss(finding.cvss)}</span>
                      </td>
                      <td>
                        <StatusBadge status={finding.status} />
                      </td>
                      <td className={overdue ? 'sla-overdue' : undefined}>
                        {formatShortDate(finding.dueAt)}
                        {overdue ? <span className="sr-only"> (overdue)</span> : null}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <Pagination page={currentPage} pageCount={pageCount} onPageChange={setPage} rangeLabel={rangeLabel} />
      </article>
    </div>
  );
}
