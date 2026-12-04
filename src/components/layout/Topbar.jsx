import { useLocation } from 'react-router-dom';
import { useTheme, useUi } from '../../app/contexts';
import { pageTitle } from '../../app/navigation';
import Icon from '../ui/Icon';

export default function Topbar() {
  const { pathname } = useLocation();
  const { theme, toggleTheme } = useTheme();
  const { openPalette, toggleSidebar } = useUi();
  const nextTheme = theme === 'dark' ? 'light' : 'dark';

  return (
    <header className="topbar">
      <button
        type="button"
        className="btn btn--icon btn--ghost topbar__menu"
        onClick={toggleSidebar}
        aria-label="Toggle navigation"
        aria-controls="sidebar"
      >
        <Icon name="menu" size={17} />
      </button>

      <div className="topbar__crumb">
        <span>Workspace</span>
        <Icon name="chevronRight" size={12} />
        <strong>{pageTitle(pathname)}</strong>
      </div>

      <div className="topbar__actions">
        <span className="badge badge--success topbar__badge">
          <span className="badge__dot" aria-hidden="true" />
          Static demo
        </span>

        <button type="button" className="cmdk-trigger" onClick={openPalette} aria-label="Open quick search">
          <Icon name="search" size={14} />
          <span>Search or jump to…</span>
          <kbd className="kbd">Ctrl K</kbd>
        </button>

        <span className="topbar__divider" aria-hidden="true" />

        <button
          type="button"
          className="btn btn--icon btn--ghost"
          onClick={toggleTheme}
          aria-label={`Switch to ${nextTheme} theme`}
          title={`Switch to ${nextTheme} theme`}
        >
          <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={16} />
        </button>

        <span className="avatar" title="Security operations" aria-hidden="true">
          SO
        </span>
      </div>
    </header>
  );
}
