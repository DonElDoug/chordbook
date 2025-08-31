import { useEffect } from 'react';

export const useKeyboardShortcuts = (callbacks: {
  onTransposeUp: () => void;
  onTransposeDown: () => void;
  onToggleMode: () => void;
  onAddSection: () => void;
}) => {
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      // Only trigger if not typing in input fields
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) {
        return;
      }

      if (e.ctrlKey || e.metaKey) {
        switch (e.key) {
          case 'ArrowUp':
            e.preventDefault();
            callbacks.onTransposeUp();
            break;
          case 'ArrowDown':
            e.preventDefault();
            callbacks.onTransposeDown();
            break;
          case 't':
            e.preventDefault();
            callbacks.onToggleMode();
            break;
          case 'n':
            e.preventDefault();
            callbacks.onAddSection();
            break;
        }
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [callbacks]);
};
