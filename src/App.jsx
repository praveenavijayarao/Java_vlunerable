import { lazy, Suspense } from 'react';
import { HashRouter, Route, Routes } from 'react-router-dom';
import ErrorBoundary from './components/ErrorBoundary';
import CommandPalette from './components/CommandPalette';
import FindingDrawer from './components/FindingDrawer';
import AppShell from './components/layout/AppShell';
import { PageLoader } from './components/ui/States';
import { DataProvider } from './app/DataProvider';
import { ThemeProvider } from './app/ThemeProvider';
import { UiProvider } from './app/UiProvider';

const OverviewPage = lazy(() => import('./pages/OverviewPage'));
const FindingsPage = lazy(() => import('./pages/FindingsPage'));
const AssetsPage = lazy(() => import('./pages/AssetsPage'));
const ScansPage = lazy(() => import('./pages/ScansPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

function wrap(element) {
  return <Suspense fallback={<PageLoader />}>{element}</Suspense>;
}

function skipToContent(event) {
  const main = document.getElementById('main');
  if (!main) return;

  event.preventDefault();
  main.focus();
  main.scrollIntoView({ block: 'start' });
}

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <DataProvider>
          <HashRouter>
            <UiProvider>
              <a className="skip-link" href="#main" onClick={skipToContent}>
                Skip to content
              </a>

              <Routes>
                <Route element={<AppShell />}>
                  <Route index element={wrap(<OverviewPage />)} />
                  <Route path="findings" element={wrap(<FindingsPage />)} />
                  <Route path="assets" element={wrap(<AssetsPage />)} />
                  <Route path="scans" element={wrap(<ScansPage />)} />
                  <Route path="*" element={wrap(<NotFoundPage />)} />
                </Route>
              </Routes>

              <FindingDrawer />
              <CommandPalette />
            </UiProvider>
          </HashRouter>
        </DataProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
