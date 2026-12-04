import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Donut from '../components/charts/Donut';
import RiskGauge from '../components/charts/RiskGauge';
import TrendChart from '../components/charts/TrendChart';
import Icon from '../components/ui/Icon';
import StatCard from '../components/ui/StatCard';
import { EmptyState } from '../components/ui/States';
import { useData, useUi } from '../app/contexts';
import { downloadCsv } from '../utils/csv';
import { formatCvss, formatDate, formatNumber, formatRelative, formatShortDate, isPast } from '../utils/format';
import { SEVERITY_COLOR, SEVERITY_META, SEVERITY_ORDER, isOpenFinding, riskBand } from '../utils/severity';

const RANGES = [7, 30];

export default function OverviewPage() {
  const { findings, assets, metrics, trend, generatedAt, lastSweepAt } = useData();
  const { openFinding } = useUi();
  const [range, setRange] = useState(30);

  const points = useMemo(() => {
    const sliced = trend.slice(-range).map((point) => ({ ...point }));
    if (sliced.length > 0) {
      sliced[sliced.length - 1] = { ...sliced[sliced.length - 1], value: metrics.riskScore };
    }
    return sliced;
  }, [trend, range, metrics.riskScore]);

  const donutItems = useMemo(
    () =>
      SEVERITY_ORDER.map((key) => ({
        key,
        label: SEVERITY_META[key].label,
        value: metrics.bySeverityOpen[key],
        color: SEVERITY_COLOR[key],
      })),
    [metrics.bySeverityOpen],
  );

  const criticalFindings = useMemo(
    () =>
      findings
        .filter((finding) => finding.severity === 'critical' && isOpenFinding(finding))
        .sort((a, b) => Date.parse(b.discoveredAt) - Date.parse(a.discoveredAt))
        .slice(0, 5),
    [findings],
  );

  const categories = metrics.categories.slice(0, 6);
  const maxCategory = categories[0]?.open ?? 1;
  const maxAssetRisk = assets[0]?.riskScore || 1;
  const band = riskBand(metrics.riskScore);

  const handleExport = () => {
    const rows = findings.filter(isOpenFinding).map((finding) => [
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
      'sentinel-open-findings',
      ['ID', 'Severity', 'CVSS', 'Finding', 'Category', 'Asset', 'Environment', 'Status', 'Assignee', 'Discovered', 'Due'],
      rows,
    );
  };

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <span className="eyebrow">Security posture</span>
          <h1 className="page-head__title">Vulnerability overview</h1>
          <p className="page-head__sub">
            Snapshot built {formatRelative(generatedAt)} · last automated sweep {formatRelative(lastSweepAt)}
          </p>
        </div>

        <div className="page-head__actions">
          <button type="button" className="btn" onClick={handleExport}>
            <Icon name="download" size={15} />
            Export open findings
          </button>
          <Link className="btn btn--primary" to="/scans">
            <Icon name="play" size={14} />
            Run scan
          </Link>
        </div>
      </header>

      <section className="stat-grid" aria-label="Key security metrics">
        <StatCard
          label="Open findings"
          value={formatNumber(metrics.open)}
          icon="bug"
          delta={`+${metrics.newThisWeek}`}
          deltaTone="bad"
          hint="new in 7 days"
          series={metrics.openHistory}
        />
        <StatCard
          label="Critical open"
          value={formatNumber(metrics.bySeverityOpen.critical)}
          icon="alert"
          tone="critical"
          hint={`SLA ${SEVERITY_META.critical.slaDays} days`}
          series={metrics.criticalHistory}
        />
        <StatCard
          label="Risk score"
          value={metrics.riskScore}
          unit="/100"
          icon="gauge"
          tone="high"
          hint={band.label}
          series={trend.map((point) => point.value)}
        />
        <StatCard
          label="SLA compliance"
          value={metrics.slaCompliance}
          unit="%"
          icon="clock"
          tone={metrics.slaCompliance >= 90 ? 'success' : 'medium'}
          delta={`${metrics.overdue} overdue`}
          deltaTone={metrics.overdue > 0 ? 'bad' : 'good'}
        />
        <StatCard
          label="Fixed · 30 days"
          value={formatNumber(metrics.fixedLast30)}
          icon="checkCircle"
          tone="success"
          hint={`MTTR ${metrics.mttrDays.toFixed(1)} days`}
        />
        <StatCard
          label="Asset coverage"
          value={metrics.coverage}
          unit="%"
          icon="server"
          tone="low"
          hint={`${assets.length} assets monitored`}
        />
      </section>

      <div className="grid-12">
        <article className="card col-8">
          <div className="card__head">
            <div>
              <h2 className="card__title">Risk score trend</h2>
              <p className="card__hint">Average CVSS of open findings, weighted to the current snapshot.</p>
            </div>
            <div className="card__actions" role="group" aria-label="Trend range">
              {RANGES.map((option) => (
                <button
                  key={option}
                  type="button"
                  className="chip"
                  aria-pressed={range === option}
                  onClick={() => setRange(option)}
                >
                  {option}d
                </button>
              ))}
            </div>
          </div>

          <TrendChart points={points} label="Risk score" />
        </article>

        <article className="card col-4">
          <div className="card__head">
            <div>
              <h2 className="card__title">Severity mix</h2>
              <p className="card__hint">Open findings grouped by CVSS band.</p>
            </div>
          </div>

          <Donut items={donutItems} total={metrics.open} caption="Open findings" />
        </article>
      </div>

      <div className="grid-12">
        <article className="card col-4 risk-card">
          <div className="card__head">
            <div>
              <h2 className="card__title">Exposure gauge</h2>
              <p className="card__hint">Composite score from 0 (controlled) to 100 (critical).</p>
            </div>
          </div>

          <RiskGauge score={metrics.riskScore} />

          <div className="risk-card__meta">
            <div className="risk-card__row">
              <span>Average CVSS</span>
              <strong>{formatCvss(metrics.avgCvss)}</strong>
            </div>
            <div className="risk-card__row">
              <span>Overdue findings</span>
              <strong className={metrics.overdue > 0 ? 'text-danger' : undefined}>{metrics.overdue}</strong>
            </div>
            <div className="risk-card__row">
              <span>Mean time to fix</span>
              <strong>{metrics.mttrDays.toFixed(1)} d</strong>
            </div>
          </div>
        </article>

        <article className="card col-8">
          <div className="card__head">
            <div>
              <h2 className="card__title">Top exposed assets</h2>
              <p className="card__hint">Ranked by open risk score across the inventory.</p>
            </div>
            <Link className="card__link" to="/assets">
              Inventory
              <Icon name="arrowRight" size={12} />
            </Link>
          </div>

          <ol className="rank">
            {assets.slice(0, 6).map((asset, index) => (
              <li key={asset.id} className="rank__item">
                <span className="rank__index">{String(index + 1).padStart(2, '0')}</span>
                <div className="rank__main">
                  <div className="rank__row">
                    <Link className="rank__name" to={`/findings?asset=${asset.id}`}>
                      {asset.name}
                    </Link>
                    <span className="rank__value">{asset.riskScore}</span>
                  </div>
                  <div className="rank__meter" aria-hidden="true">
                    <span style={{ width: `${Math.round((asset.riskScore / maxAssetRisk) * 100)}%` }} />
                  </div>
                  <p className="rank__meta">
                    {asset.type} · {asset.open} open · {asset.counts.critical} critical
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </article>
      </div>

      <div className="grid-12">
        <article className="card card--flush col-7">
          <div className="card__head">
            <div>
              <h2 className="card__title">Critical findings awaiting action</h2>
              <p className="card__hint">Newest critical issues with an open status.</p>
            </div>
            <Link className="card__link" to="/findings">
              View all
              <Icon name="arrowRight" size={12} />
            </Link>
          </div>

          <div className="table-scroll">
            <table className="table">
              <caption className="sr-only">Most recent critical open findings</caption>
              <thead>
                <tr>
                  <th scope="col">Finding</th>
                  <th scope="col">Asset</th>
                  <th scope="col">CVSS</th>
                  <th scope="col">Due</th>
                </tr>
              </thead>
              <tbody>
                {criticalFindings.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="table__empty">
                      <EmptyState icon="checkCircle" title="No critical findings open" description="Every critical issue is fixed or accepted." />
                    </td>
                  </tr>
                ) : (
                  criticalFindings.map((finding) => {
                    const overdue = isPast(finding.dueAt);

                    return (
                      <tr key={finding.id}>
                        <td>
                          <button type="button" className="row-link" onClick={() => openFinding(finding.id)}>
                            {finding.title}
                          </button>
                          <span className="table__sub">
                            <span className="mono">{finding.id}</span>
                            <span className="dot" aria-hidden="true" />
                            <span>{finding.cwe}</span>
                          </span>
                        </td>
                        <td className="mono">{finding.asset.name}</td>
                        <td>
                          <span className="cvss">{formatCvss(finding.cvss)}</span>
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
        </article>

        <article className="card col-5">
          <div className="card__head">
            <div>
              <h2 className="card__title">Open findings by category</h2>
              <p className="card__hint">Top {categories.length} categories, stacked by severity.</p>
            </div>
          </div>

          <div className="bars">
            {categories.map((item) => (
              <div key={item.category}>
                <div className="bars__head">
                  <span className="truncate">{item.category}</span>
                  <span className="bars__count">{item.open}</span>
                </div>
                <div className="bars__track" aria-hidden="true">
                  {SEVERITY_ORDER.map((severity) =>
                    item[severity] > 0 ? (
                      <span
                        key={severity}
                        style={{
                          width: `${(item[severity] / maxCategory) * 100}%`,
                          background: SEVERITY_COLOR[severity],
                        }}
                      />
                    ) : null,
                  )}
                </div>
              </div>
            ))}
          </div>
        </article>
      </div>
    </div>
  );
}
