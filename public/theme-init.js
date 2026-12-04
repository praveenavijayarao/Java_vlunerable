/**
 * Runs before first paint so the stored theme never flashes.
 * Kept as an external file (not inline) so a strict CSP can stay `script-src 'self'`.
 */
(function () {
  var THEME_KEY = 'sentinel.theme';
  var root = document.documentElement;

  try {
    var stored = window.localStorage.getItem(THEME_KEY);
    var prefersLight = window.matchMedia('(prefers-color-scheme: light)').matches;
    root.dataset.theme = stored === 'light' || stored === 'dark' ? stored : prefersLight ? 'light' : 'dark';
  } catch {
    root.dataset.theme = 'dark';
  }
})();
