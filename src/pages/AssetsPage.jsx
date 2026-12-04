import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../components/ui/Icon';
import { EmptyState } from '../components/ui/States';
import { EnvironmentBadge } from '../components/ui/Badge';
import { useData } from '../app/contexts';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import { downloadCsv } from '../utils/csv';
import { formatNumber, formatRelative } from '../utils/format';
import { SEVERITY_COLOR, SEVERITY_META, SEVERITY_ORDER } from '../utils/severity';

const TYPE_ICON = {
  'Web App': 'globe',
  API: 'code',
  Database: 'database',
  Server: 'server',
  'Cloud Storage': 'layers',
  'CI/CD': 'refresh',
  Container: 'package',
  Endpoint: 'terminal',
};

const ENVIRONMENTS = ['All', 'Production', 'Staging', 'Development'];

export default function AssetsPage() {
  const { assets, metrics } = useData();
  const [query, setQuery] = useState('');
  const [environment, setEnvironment] = useState('All');
  const debouncedQuery = useDebouncedValue(query, 160);

  const productionCount = useMemo(
    () => assets.filter((asset) => asset.environment === 'Production').length,
    [assets],
  );

  const filtered = useMemo(() => {
    const needle = debouncedQuery.trim().toLowerCase();

    return assets.filter((asset) => {
      if (environment !== 'All' && asset.environment !== environment) return false;
      if (!needle) return true;

      return `${asset.name} ${asset.id} ${asset.type} ${asset.owner} ${asset.exposure}`.toLowerCase().includes(needle);
    });
  }, [assets, environment, debouncedQuery]);

  const handleExport = () => {
    const rows = filtered.map((asset) => [
      asset.id,
      asset.name,
      asset.type,
      asset.environment,
      asset.exposure,
      asset.criticality,
      asset.owner,
      asset.open,
      asset.riskScore,
      formatRelative(asset.lastScanAt),
    ]);

    downloadCsv(
      'sentinel-asset-inventory',
      ['ID', 'Asset', 'Type', 'Environment', 'Exposure', 'Criticality', 'Owner', 'Open findings', 'Risk score', 'Last scan'],
      rows,
    );
  };

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <span className="eyebrow">Asset inventory</span>
          <h1 className="page-head__title">Monitored assets</h1>
          <p className="page-head__sub">
            {formatNumber(assets.length)} assets in scope · {formatNumber(productionCount)} production ·{' '}
            {metrics.coverage}% scanned this week
          </p>
        </div>

        <div className="page-head__actions">
          <button type="button" className="btn" onClick={handleExport} disabled={filtered.length === 0}>
            <Icon name="download" size={15} />
            Export inventory
          </button>
          <Link className="btn btn--primary" to="/scans">
            <Icon name="radar" size={15} />
            Schedule sweep
          </Link>
        </div>
      </header>

      <section className="card toolbar" aria-label="Asset filters">
        <div className="toolbar__row">
          <div className="search">
            <span className="search__icon">
              <Icon name="search" size={15} />
            </span>
            <input
              type="search"
              className="input"
              placeholder="Search asset, owner, type…"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              aria-label="Search assets"
            />
            {query ? (
              <button type="button" className="search__clear" onClick={() => setQuery('')} aria-label="Clear search">
                <Icon name="close" size={13} />
              </button>
            ) : null}
          </div>

          <div className="toolbar__chips" role="group" aria-label="Filter by environment">
            {ENVIRONMENTS.map((option) => (
              <button
                key={option}
                type="button"
                className="chip"
                aria-pressed={environment === option}
                onClick={() => setEnvironment(option)}
              >
                {option}
              </button>
            ))}
          </div>

          <div className="toolbar__spacer" />

          <span className="toolbar__count">
            {formatNumber(filtered.length)} of {formatNumber(assets.length)} assets
          </span>
        </div>
      </section>

      {filtered.length === 0 ? (
        <div className="card">
          <EmptyState
            icon="server"
            title="No assets match this view"
            description="Try a different environment or clear the search to see the full inventory."
            action={
              <button
                type="button"
                className="btn"
                onClick={() => {
                  setQuery('');
                  setEnvironment('All');
                }}
              >
                <Icon name="refresh" size={14} />
                Reset filters
              </button>
            }
          />
        </div>
      ) : (
        <section className="asset-grid" aria-label="Asset inventory">
          {filtered.map((asset) => {
            const total = asset.open > 0 ? asset.open : 1;

            return (
              <Link key={asset.id} to={`/findings?asset=${asset.id}`} className="card asset">
                <div className="asset__head">
                  <span className="asset__mark" aria-hidden="true">
                    <Icon name={TYPE_ICON[asset.type] ?? 'server'} size={15} />
                  </span>
                  <span className="asset__name">{asset.name}</span>
                  <span className="asset__env">
                    <EnvironmentBadge environment={asset.environment} />
                  </span>
                </div>

                <div className="asset__meta">
                  <span>{asset.type}</span>
                  <span className="dot" aria-hidden="true" />
                  <span>{asset.criticality} criticality</span>
                  <span className="dot" aria-hidden="true" />
                  <span>{asset.exposure}</span>
                </div>

                <div className="asset__risk">
                  <span>Open risk</span>
                  <span className="asset__score">{asset.riskScore}/100</span>
                </div>

                <div className="meter" aria-hidden="true">
                  {SEVERITY_ORDER.map((severity) =>
                    asset.counts[severity] > 0 ? (
                      <span
                        key={severity}
                        style={{
                          width: `${(asset.counts[severity] / total) * 100}%`,
                          background: SEVERITY_COLOR[severity],
                        }}
                      />
                    ) : null,
                  )}
                </div>

                <div className="asset__counts">
                  {SEVERITY_ORDER.map((severity) => (
                    <span key={severity} className="count">
                      <span
                        className="count__dot"
                        style={{ background: SEVERITY_COLOR[severity] }}
                        aria-hidden="true"
                      />
                      <span className="sr-only">{SEVERITY_META[severity].label}: </span>
                      {asset.counts[severity]}
                    </span>
                  ))}
                </div>

                <div className="asset__foot">
                  <span>Last scan {formatRelative(asset.lastScanAt)}</span>
                  <span className="card__link">
                    {asset.open} open
                    <Icon name="arrowRight" size={11} />
                  </span>
                </div>
              </Link>
            );
          })}
        </section>
      )}
    </div>
  );
}
