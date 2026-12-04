import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../components/ui/Icon';
import { useData } from '../app/contexts';
import { createScanRecord } from '../data/dataset';
import { formatDuration, formatNumber, formatRelative } from '../utils/format';
import { isOpenFinding } from '../utils/severity';

const TICK_MS = 170;
const STEP = 7;

export default function ScansPage() {
  const { assets, findings, scans, engines, scanProfiles, addScan } = useData();
  const [target, setTarget] = useState(() => assets[0]?.name ?? '');
  const [profile, setProfile] = useState(() => scanProfiles[0] ?? 'Full');
  const [job, setJob] = useState(null);
  const timerRef = useRef(null);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  const running = Boolean(job) && job.progress < 100;
  const complete = Boolean(job) && job.progress >= 100;

  const startScan = (event) => {
    event.preventDefault();
    if (running || !target) return;

    const startedAt = new Date().toISOString();
    const startedMs = Date.parse(startedAt);
    const scoped = findings.filter((finding) => finding.asset.name === target);
    const openScoped = scoped.filter(isOpenFinding);
    const criticalCount = openScoped.filter((finding) => finding.severity === 'critical').length;
    const scanId = `SCN-${4000 + scans.length}`;

    setJob({
      target,
      profile,
      progress: 0,
      startedAt,
      scanId: null,
      findings: openScoped.length,
      critical: criticalCount,
    });

    const tick = (currentProgress) => {
      timerRef.current = setTimeout(() => {
        const next = Math.min(100, currentProgress + STEP);

        if (next < 100) {
          setJob((current) => (current ? { ...current, progress: next } : current));
          tick(next);
          return;
        }

        addScan(
          createScanRecord({
            id: scanId,
            target,
            profile,
            startedAt,
            durationSec: Math.max(1, Math.round((Date.now() - startedMs) / 1000)),
            findings: openScoped.length,
            critical: criticalCount,
          }),
        );

        setJob((current) => (current ? { ...current, progress: 100, scanId } : current));
      }, TICK_MS);
    };

    tick(0);
  };

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <span className="eyebrow">Scan orchestration</span>
          <h1 className="page-head__title">Scanners &amp; sweeps</h1>
          <p className="page-head__sub">
            {formatNumber(scans.length)} scans recorded · six engines online · deterministic demo targets
          </p>
        </div>

        <div className="page-head__actions">
          <Link className="btn" to="/findings">
            <Icon name="bug" size={15} />
            Review findings
          </Link>
        </div>
      </header>

      <div className="grid-12">
        <article className="card col-7">
          <div className="card__head">
            <div>
              <h2 className="card__title">Launch a scan</h2>
              <p className="card__hint">Runs locally against the static dataset — no network requests.</p>
            </div>
          </div>

          <form className="scan-console" onSubmit={startScan}>
            <div className="form-grid">
              <label className="field">
                <span className="field__label">Target asset</span>
                <select
                  className="select"
                  value={target}
                  onChange={(event) => setTarget(event.target.value)}
                  disabled={running}
                >
                  {assets.map((asset) => (
                    <option key={asset.id} value={asset.name}>
                      {asset.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="field">
                <span className="field__label">Profile</span>
                <select
                  className="select"
                  value={profile}
                  onChange={(event) => setProfile(event.target.value)}
                  disabled={running}
                >
                  {scanProfiles.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </label>

              <button type="submit" className="btn btn--primary" disabled={running || !target}>
                <Icon name={running ? 'refresh' : 'play'} size={14} />
                {running ? `Scanning ${job.progress}%` : 'Start scan'}
              </button>
            </div>

            {job ? (
              <div className="scan-console">
                <div className="scan-console__row">
                  <span className="scan-console__label">target</span>
                  <span className="mono">{job.target}</span>
                  <span className="badge badge--neutral">{job.profile}</span>
                </div>

                <div className="scan-console__progress">
                  <div
                    className="progress"
                    role="progressbar"
                    aria-label="Scan progress"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={job.progress}
                  >
                    <span className="progress__fill" style={{ width: `${job.progress}%` }} />
                  </div>
                  <span className="scan-console__pct">{job.progress}%</span>
                </div>

                <div className="scan-console__row">
                  <span>Started {formatRelative(job.startedAt)}</span>
                  <span className="scan-console__label">job {job.scanId ?? 'pending'}</span>
                </div>

                {complete ? (
                  <div className="callout" role="status">
                    <Icon name="checkCircle" size={15} />
                    <p>
                      <strong>Scan {job.scanId} completed.</strong> {job.findings} open findings confirmed on{' '}
                      {job.target} ({job.critical} critical). History has been updated.
                    </p>
                  </div>
                ) : null}

                {complete ? (
                  <div className="scan-console__row">
                    <button type="button" className="btn btn--sm" onClick={() => setJob(null)}>
                      <Icon name="xCircle" size={13} />
                      Dismiss
                    </button>
                  </div>
                ) : null}
              </div>
            ) : (
              <p className="card__hint">
                Select an asset and profile, then start a scan. Progress is simulated in the browser so the demo
                stays fully static.
              </p>
            )}
          </form>
        </article>

        <article className="card col-5">
          <div className="card__head">
            <div>
              <h2 className="card__title">Engine coverage</h2>
              <p className="card__hint">Share of in-scope assets each engine has seen.</p>
            </div>
          </div>

          <div className="engine-grid">
            {engines.map((engine) => (
              <div key={engine.key} className="engine">
                <div className="engine__head">
                  <span className="engine__name">{engine.name}</span>
                  <span className="engine__pct">{engine.coverage}%</span>
                </div>
                <div
                  className="progress"
                  role="progressbar"
                  aria-label={`${engine.name} coverage`}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={engine.coverage}
                >
                  <span className="progress__fill" style={{ width: `${engine.coverage}%` }} />
                </div>
                <p className="engine__meta">
                  {engine.detail} · {engine.lastRunHoursAgo}h ago
                </p>
              </div>
            ))}
          </div>
        </article>
      </div>

      <article className="card card--flush">
        <div className="card__head">
          <div>
            <h2 className="card__title">Scan history</h2>
            <p className="card__hint">Newest first · simulated durations and findings counts.</p>
          </div>
          <Link className="card__link" to="/assets">
            Assets
            <Icon name="arrowRight" size={12} />
          </Link>
        </div>

        <div className="table-scroll">
          <table className="table">
            <caption className="sr-only">Recent scan jobs</caption>
            <thead>
              <tr>
                <th scope="col">Scan</th>
                <th scope="col">Target</th>
                <th scope="col">Profile</th>
                <th scope="col">Started</th>
                <th scope="col">Duration</th>
                <th scope="col">Findings</th>
                <th scope="col">Status</th>
              </tr>
            </thead>
            <tbody>
              {scans.map((scan) => {
                const failed = scan.status === 'Failed';

                return (
                  <tr key={scan.id}>
                    <td className="mono">{scan.id}</td>
                    <td>
                      <span className="table__primary mono">{scan.target}</span>
                      <span className="table__sub">{scan.engine}</span>
                    </td>
                    <td>{scan.profile}</td>
                    <td>{formatRelative(scan.startedAt)}</td>
                    <td className="tabular">{formatDuration(scan.durationSec)}</td>
                    <td>
                      <span className="tabular">{scan.findings}</span>
                      <span className="table__sub">{scan.critical} critical</span>
                    </td>
                    <td>
                      <span className={`badge badge--${failed ? 'critical' : 'success'}`}>
                        <span className="badge__dot" aria-hidden="true" />
                        {scan.status}
                      </span>
                      {scan.note ? <span className="table__sub">{scan.note}</span> : null}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </article>
    </div>
  );
}
