const YEAR = new Date().getFullYear();

export default function AppFooter() {
  return (
    <footer className="app-footer">
      <p>
        <span>Sentinel · Vulnerability Scanner Dashboard</span>
        <span className="dot" aria-hidden="true" />
        <span>{YEAR}</span>
      </p>
      <p>
        <span>Static dataset · no network requests</span>
        <span className="dot" aria-hidden="true" />
        <span className="mono">React 19 · Vite</span>
      </p>
    </footer>
  );
}
