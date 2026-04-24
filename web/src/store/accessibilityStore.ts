import { create } from 'zustand';

interface AccessibilityState {
  highContrast: boolean;
  largeText: boolean;
  reducedMotion: boolean;
  toggleHighContrast: () => void;
  toggleLargeText: () => void;
  toggleReducedMotion: () => void;
}

// Load persisted preferences from localStorage
function loadPref(key: string): boolean {
  try { return localStorage.getItem(`vidyapath_a11y_${key}`) === 'true'; }
  catch { return false; }
}

function applyAccessibility(state: { highContrast: boolean; largeText: boolean; reducedMotion: boolean }) {
  const root = document.documentElement;

  // High Contrast
  if (state.highContrast) {
    root.classList.add('high-contrast');
  } else {
    root.classList.remove('high-contrast');
  }

  // Large Text (120%)
  if (state.largeText) {
    root.style.fontSize = '120%';
    root.classList.add('large-text');
  } else {
    root.style.fontSize = '';
    root.classList.remove('large-text');
  }

  // Reduced Motion
  if (state.reducedMotion) {
    root.classList.add('reduce-motion');
  } else {
    root.classList.remove('reduce-motion');
  }
}

export const useAccessibilityStore = create<AccessibilityState>((set, get) => {
  const initial = {
    highContrast: loadPref('highContrast'),
    largeText: loadPref('largeText'),
    reducedMotion: loadPref('reducedMotion'),
  };

  // Apply on initial load
  if (typeof window !== 'undefined') {
    // Defer to next tick so DOM is ready
    setTimeout(() => applyAccessibility(initial), 0);
  }

  return {
    ...initial,

    toggleHighContrast: () => {
      const next = !get().highContrast;
      localStorage.setItem('vidyapath_a11y_highContrast', String(next));
      set({ highContrast: next });
      applyAccessibility({ ...get(), highContrast: next });
    },

    toggleLargeText: () => {
      const next = !get().largeText;
      localStorage.setItem('vidyapath_a11y_largeText', String(next));
      set({ largeText: next });
      applyAccessibility({ ...get(), largeText: next });
    },

    toggleReducedMotion: () => {
      const next = !get().reducedMotion;
      localStorage.setItem('vidyapath_a11y_reducedMotion', String(next));
      set({ reducedMotion: next });
      applyAccessibility({ ...get(), reducedMotion: next });
    },
  };
});
