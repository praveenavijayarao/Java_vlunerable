import { useCallback, useEffect, useMemo, useState } from 'react';
import { ThemeContext } from './contexts';

const STORAGE_KEY = 'sentinel.theme';
const THEME_COLOR = { dark: '#05080e', light: '#f5f7fb' };

/**
 * The initial value comes from `public/theme-init.js`, which runs before first
 * paint. This provider only keeps the DOM, storage and context in sync.
 */
export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => (document.documentElement.dataset.theme === 'light' ? 'light' : 'dark'));

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLOR[theme]);

    try {
      window.localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      /* Storage can be blocked in private mode; the theme still applies. */
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((current) => (current === 'dark' ? 'light' : 'dark'));
  }, []);

  const value = useMemo(() => ({ theme, setTheme, toggleTheme }), [theme, toggleTheme]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
