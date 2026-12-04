import { useEffect, useRef, useState } from 'react';
import Icon from './ui/Icon';
import { EnvironmentBadge, SeverityBadge, StatusBadge } from './ui/Badge';
import { useData, useUi } from '../app/contexts';
import { useFocusTrap } from '../hooks/useFocusTrap';
import { useScrollLock } from '../hooks/useScrollLock';
import { formatCvss, formatDate, formatRelative } from '../utils/format';
import { SEVERITY_META, STATUSES } from '../utils/severity';

export default function FindingDrawer() {
  const { findings, setFindingStatus } = useData();
  const { activeFindingId, closeFinding, paletteOpen } = useUi();
  const finding = activeFindingId ? findings.find((item) => item.id === activeFindingId) : null;
  const open = Boolean(finding);
  const panelRef = useRef(null);
  const [copiedId, setCopiedId] = useState(null);

  useScrollLock(open);
  useFocusTrap(panelRef, open);

  useEffect(() => {
    if (!open || paletteOpen) return undefined;

    const onKeyDown = (event) => {
      if (event.key === 'Escape') closeFinding();
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, paletteOpen, closeFinding]);

  useEffect(() => {
    if (copiedId === null) return undefined;

    const timer = setTimeout(() => setCopiedId(null), 1600);
    return () => clearTimeout(timer);
  }, [copiedId]);

  if (!finding) return null;

  const copied = copiedId === finding.id;
  const severity = SEVERITY_META[finding.severity];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(finding.evidence);
      setCopiedId(finding.id);
    } catch {
      setCopiedId(null);
    }
  };

  return (
    <>
      <button type="button" className="scrim" aria-label="Close finding details" tabIndex={-1} onClick={closeFinding} />

      <aside ref={panelRef} className="drawer" role="dialog" aria-modal="true" aria-labelledby="finding-title">
        <header className="drawer__head">
          <div className="drawer__topline">
            <span className="mono muted">{finding.id}</span>
            <button type="button" className="btn btn--icon btn--ghost drawer__close" onClick={closeFinding} aria-label="Close details">
              <Icon name="close" size={16} />
            </button>
          </div>

          <div className="drawer__meta">
            <SeverityBadge severity={finding.severity} />
            <StatusBadge status={finding.status} />
            <EnvironmentBadge environment={finding.asset.environment} />
            {finding.cve ? <span className="badge badge--neutral mono">{finding.cve}</span> : null}
          </div>

          <h2 id="finding-title" className="drawer__title">
            {finding.title}
          </h2>
        </header>

        <div className="drawer__body">
          <section className="detail-section" aria-label="Finding facts">
            <div className="detail-grid">
              {[
                ['CVSS', formatCvss(finding.cvss)],
                ['CWE', finding.cwe],
                ['Asset', finding.asset.name],
                ['Owner', finding.assignee],
                ['Discovered', formatDate(finding.discoveredAt)],
                ['Due', formatDate(finding.dueAt)],
                ['Last seen', formatRelative(finding.lastSeenAt)],
                ['SLA window', `${severity.slaDays} days`],
              ].map(([label, value]) => (
                <div key={label} className="detail-item">
                  <span className="detail-item__label">{label}</span>
                  <span className="detail-item__value">{value}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="detail-section">
            <h3 className="detail-section__title">CVSS vector</h3>
            <p className="mono">{finding.vector}</p>
          </section>

          <section className="detail-section">
            <h3 className="detail-section__title">Impact</h3>
            <p>{finding.impact}</p>
          </section>

          <section className="detail-section">
            <h3 className="detail-section__title">Remediation</h3>
            <p>{finding.remediation}</p>
          </section>

          <section className="detail-section">
            <div className="code__head">
              <h3 className="detail-section__title">Evidence</h3>
              <button type="button" className="btn btn--sm" onClick={handleCopy}>
                <Icon name={copied ? 'check' : 'copy'} size={13} />
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
            <pre className="code">
              <code>{finding.evidence}</code>
            </pre>
          </section>

          <section className="detail-section">
            <h3 className="detail-section__title">References</h3>
            <ul className="ref-list">
              {finding.references.map(([label, href]) => (
                <li key={href}>
                  <a href={href} target="_blank" rel="noopener noreferrer">
                    {label}
                    <Icon name="external" size={12} />
                  </a>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <footer className="drawer__foot">
          <label className="field">
            <span className="field__label">Update status</span>
            <select
              className="select"
              value={finding.status}
              onChange={(event) => setFindingStatus(finding.id, event.target.value)}
            >
              {STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </label>

          <button type="button" className="btn btn--sm" onClick={closeFinding}>
            <Icon name="close" size={13} />
            Close
          </button>

          <p className="drawer__note">Status changes are held in memory for this static demo and reset on reload.</p>
        </footer>
      </aside>
    </>
  );
}
