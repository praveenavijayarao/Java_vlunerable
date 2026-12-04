import { useEffect, useRef } from 'react';

/**
 * Binds a global shortcut. The handler is stored in a ref so consumers can pass
 * inline callbacks without re-registering the listener on every render.
 */
export function useHotkey(key, handler, { meta = false, shift = false } = {}) {
  const handlerRef = useRef(handler);

  useEffect(() => {
    handlerRef.current = handler;
  }, [handler]);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key.toLowerCase() !== key.toLowerCase()) return;

      const modifierMatches = meta ? event.metaKey || event.ctrlKey : !event.metaKey && !event.ctrlKey;
      if (!modifierMatches || event.shiftKey !== shift) return;

      event.preventDefault();
      handlerRef.current?.(event);
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [key, meta, shift]);
}
