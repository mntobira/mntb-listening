import { useEffect } from 'react';
import { useLatest } from './useLatest';

/** Arrow keys turn quiz pages without interfering with answers or shortcuts. */
export function useQuizKeyboardNavigation(next: () => void, previous: () => void) {
  const actions = useLatest({ next, previous });

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const active = document.activeElement;
      if (active?.matches('input, textarea, select') || (active instanceof HTMLElement && active.isContentEditable)) return;

      if (event.key === 'ArrowRight') {
        event.preventDefault();
        actions.current.next();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        actions.current.previous();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [actions]);
}
