import { NavLink } from 'react-router-dom';
import { useData, useUi } from '../../app/contexts';
import { NAV_ITEMS } from '../../app/navigation';
import Icon from '../ui/Icon';

export default function Sidebar() {
  const { metrics } = useData();
  const { sidebarOpen, closeSidebar } = useUi();
  const criticalOpen = metrics.bySeverityOpen.critical;

  return (
    <aside id="sidebar" className={sidebarOpen ? 'sidebar sidebar--open' : 'sidebar'} aria-label="Workspace navigation">
      <NavLink to="/" className="sidebar__brand" onClick={closeSidebar}>
        <span className="brand-mark" aria-hidden="true">
          <Icon name="shieldCheck" size={19} strokeWidth={1.8} />
        </span>
        <span className="brand-text">
          <strong>Sentinel</strong>
          <span>Vulnerability scanner</span>
        </span>
      </NavLink>

      <nav className="sidebar__nav" aria-label="Dashboard sections">
        <span className="nav-group__label eyebrow">Workspace</span>

        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={closeSidebar}
            className={({ isActive }) => (isActive ? 'nav-link is-active' : 'nav-link')}
          >
            <Icon name={item.icon} size={16} />
            <span>{item.label}</span>
            {item.to === '/findings' && criticalOpen > 0 ? (
              <span className="nav-link__badge">
                {criticalOpen}
                <span className="sr-only"> critical findings</span>
              </span>
            ) : null}
          </NavLink>
        ))}
      </nav>

      <div className="side-status">
        <p className="side-status__row">
          <span className="pulse" aria-hidden="true" />
          All scanners online
        </p>
        <p className="side-status__meta">{metrics.coverage}% of assets scanned in the last 7 days.</p>
        <div
          className="progress"
          role="progressbar"
          aria-label="Weekly asset scan coverage"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={metrics.coverage}
        >
          <span className="progress__fill" style={{ width: `${metrics.coverage}%` }} />
        </div>
      </div>

      <div className="sidebar__foot">
        <span>v2.4.0</span>
        <span>Static demo</span>
      </div>
    </aside>
  );
}
