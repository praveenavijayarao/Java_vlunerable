import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { useUi } from '../../app/contexts';
import { pageTitle } from '../../app/navigation';
import AppFooter from './AppFooter';
import Sidebar from './Sidebar';
import Topbar from './Topbar';

export default function AppShell() {
  const { pathname } = useLocation();
  const { sidebarOpen, closeSidebar } = useUi();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [pathname]);

  useEffect(() => {
    document.title = `${pageTitle(pathname)} · Sentinel`;
  }, [pathname]);

  useEffect(() => {
    if (!sidebarOpen) return undefined;

    const onKeyDown = (event) => {
      if (event.key === 'Escape') closeSidebar();
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [sidebarOpen, closeSidebar]);

  return (
    <div className="app">
      <Sidebar />

      {sidebarOpen ? (
        <button type="button" className="sidebar-scrim" aria-label="Close navigation" tabIndex={-1} onClick={closeSidebar} />
      ) : null}

      <div className="shell">
        <Topbar />
        <main id="main" className="content" tabIndex={-1}>
          <Outlet />
        </main>
        <AppFooter />
      </div>
    </div>
  );
}
