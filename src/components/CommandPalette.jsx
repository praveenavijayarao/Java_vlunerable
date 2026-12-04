import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import Icon from './ui/Icon';
import { useData, useUi } from '../app/contexts';
import { useFocusTrap } from '../hooks/useFocusTrap';
import { useScrollLock } from '../hooks/useScrollLock';
import { formatCvss } from '../utils/format';
import { SEVERITY_COLOR } from '../utils/severity';

const PAGE_ITEMS = [
  { key: 'page-overview', label: 'Overview dashboard', hint: 'Dashboard', icon: 'gauge', to: '/' },
  { key: 'page-findings', label: 'All findings', hint: 'Findings', icon: 'bug', to: '/findings' },
  { key: 'page-assets', label: 'Asset inventory', hint: 'Assets', icon: 'server', to: '/assets' },
  { key: 'page-scans', label: 'Scan orchestration', hint: 'Scans', icon: 'radar', to: '/scans' },
];

const FINDING_LIMIT = 6;
const ASSET_LIMIT = 5;

export default function CommandPalette() {
  const { paletteOpen } = useUi();

  if (!paletteOpen) return null;

  return createPortal(<PaletteDialog />, document.body);
}

function PaletteDialog() {
  const { closePalette, openFinding } = useUi();
  const { findings, assets } = useData();
  const navigate = useNavigate();
  const panelRef = useRef(null);
  const [query, setQuery] = useState('');
  const [cursor, setCursor] = useState(0);

  useScrollLock(true);
  useFocusTrap(panelRef, true);

  const groups = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const matches = (text) => !needle || text.toLowerCase().includes(needle);

    const pages = PAGE_ITEMS.filter((item) => matches(`${item.label} ${item.hint}`)).map((item) => ({
      ...item,
      action: () => {
        closePalette();
        navigate(item.to);
      },
    }));

    const findingItems = findings
      .filter((finding) => matches(`${finding.title} ${finding.id} ${finding.asset.name} ${finding.cwe}`))
      .sort((a, b) => b.cvss - a.cvss)
      .slice(0, FINDING_LIMIT)
      .map((finding) => ({
        key: finding.id,
        label: finding.title,
        hint: `${finding.asset.name} · CVSS ${formatCvss(finding.cvss)}`,
        icon: 'bug',
        severity: finding.severity,
        action: () => {
          closePalette();
          openFinding(finding.id);
        },
      }));

    const assetItems = assets
      .filter((asset) => matches(`${asset.name} ${asset.id} ${asset.type} ${asset.owner}`))
      .slice(0, ASSET_LIMIT)
      .map((asset) => ({
        key: asset.id,
        label: asset.name,
        hint: `${asset.type} · ${asset.open} open`,
        icon: 'server',
        action: () => {
          closePalette();
          navigate(`/findings?asset=${asset.id}`);
        },
      }));

    return [
      { title: 'Navigate', items: pages },
      { title: 'Findings', items: findingItems },
      { title: 'Assets', items: assetItems },
    ].filter((group) => group.items.length > 0);
  }, [query, findings, assets, navigate, openFinding, closePalette]);

  const flat = useMemo(() => groups.flatMap((group) => group.items), [groups]);
  const indexByKey = useMemo(() => new Map(flat.map((item, index) => [item.key, index])), [flat]);
  const activeIndex = flat.length > 0 ? Math.min(cursor, flat.length - 1) : -1;

  useEffect(() => {
    if (activeIndex < 0) return;
    panelRef.current?.querySelector('.palette__item.is-active')?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex]);

  const handleKeyDown = (event) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (flat.length === 0) return;

      setCursor((current) => {
        const safe = Math.min(current, flat.length - 1);
        const next = event.key === 'ArrowDown' ? safe + 1 : safe - 1;
        return (next + flat.length) % flat.length;
      });
      return;
    }

    if (event.key === 'Enter') {
      event.preventDefault();
      flat[activeIndex]?.action();
      return;
    }

    if (event.key === 'Escape') {
      event.preventDefault();
      closePalette();
    }
  };

  return (
    <div className="palette-wrap" onKeyDown={handleKeyDown}>
      <button type="button" className="scrim" aria-label="Close quick search" tabIndex={-1} onClick={closePalette} />

      <div ref={panelRef} className="palette" role="dialog" aria-modal="true" aria-label="Quick search">
        <div className="palette__search">
          <Icon name="search" size={16} />
          <input
            type="search"
            className="palette__input"
            placeholder="Search pages, findings, assets…"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setCursor(0);
            }}
            aria-label="Search dashboard"
          />
          <kbd className="kbd">Esc</kbd>
        </div>

        <div className="palette__list">
          {groups.length === 0 ? (
            <p className="palette__empty">No matches. Try an asset name, CVE id or page title.</p>
          ) : (
            groups.map((group) => (
              <div key={group.title}>
                <p className="palette__group">{group.title}</p>

                {group.items.map((item) => {
                  const index = indexByKey.get(item.key) ?? -1;

                  return (
                    <button
                      key={item.key}
                      type="button"
                      className={`palette__item${index === activeIndex ? ' is-active' : ''}`}
                      onMouseEnter={() => setCursor(index)}
                      onClick={item.action}
                    >
                      <Icon name={item.icon} size={15} />
                      {item.severity ? (
                        <span
                          className="palette__sev"
                          style={{ background: SEVERITY_COLOR[item.severity] }}
                          aria-hidden="true"
                        />
                      ) : null}
                      <span className="palette__label">{item.label}</span>
                      <span className="palette__hint">{item.hint}</span>
                    </button>
                  );
                })}
              </div>
            ))
          )}
        </div>

        <div className="palette__foot">
          <span>
            <kbd className="kbd">↑</kbd>
            <kbd className="kbd">↓</kbd> navigate
          </span>
          <span>
            <kbd className="kbd">Enter</kbd> open
          </span>
          <span>
            <kbd className="kbd">Esc</kbd> close
          </span>
        </div>
      </div>
    </div>
  );
}
