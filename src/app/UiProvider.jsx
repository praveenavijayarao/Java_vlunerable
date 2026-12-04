import { useCallback, useMemo, useState } from 'react';
import { UiContext } from './contexts';
import { useHotkey } from '../hooks/useHotkey';

/** Cross-cutting UI state: overlays and the mobile navigation drawer. */
export function UiProvider({ children }) {
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeFindingId, setActiveFindingId] = useState(null);

  const openPalette = useCallback(() => setPaletteOpen(true), []);
  const closePalette = useCallback(() => setPaletteOpen(false), []);
  const openSidebar = useCallback(() => setSidebarOpen(true), []);
  const closeSidebar = useCallback(() => setSidebarOpen(false), []);
  const toggleSidebar = useCallback(() => setSidebarOpen((open) => !open), []);
  const openFinding = useCallback((id) => setActiveFindingId(id), []);
  const closeFinding = useCallback(() => setActiveFindingId(null), []);

  useHotkey(
    'k',
    () => {
      setPaletteOpen((open) => !open);
    },
    { meta: true },
  );

  const value = useMemo(
    () => ({
      paletteOpen,
      openPalette,
      closePalette,
      sidebarOpen,
      openSidebar,
      closeSidebar,
      toggleSidebar,
      activeFindingId,
      openFinding,
      closeFinding,
    }),
    [paletteOpen, openPalette, closePalette, sidebarOpen, openSidebar, closeSidebar, toggleSidebar, activeFindingId, openFinding, closeFinding],
  );

  return <UiContext.Provider value={value}>{children}</UiContext.Provider>;
}
