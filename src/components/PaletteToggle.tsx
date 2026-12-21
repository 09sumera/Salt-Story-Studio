'use client';

import { useEffect, useSyncExternalStore } from 'react';

type Palette = 'demo' | 'client';
const STORAGE_KEY = 'salt-story:palette';
const listeners = new Set<() => void>();

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => { listeners.delete(cb); };
}

function getSnapshot(): Palette {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    return saved === 'client' ? 'client' : 'demo';
  } catch {
    return 'demo';
  }
}

function getServerSnapshot(): Palette {
  return 'demo';
}

export function PaletteToggle() {
  const palette = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  useEffect(() => {
    document.documentElement.dataset.palette = palette;
  }, [palette]);

  const toggle = () => {
    const next: Palette = palette === 'demo' ? 'client' : 'demo';
    document.documentElement.dataset.palette = next;
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage denial.
    }
    listeners.forEach((cb) => cb());
  };

  return (
    <button
      type="button"
      className="palette-toggle"
      onClick={toggle}
      aria-label={`Switch colour palette. Currently showing ${palette === 'demo' ? 'Cinematic Noir (Obsidian / White / Ember Crimson)' : 'Original Client Palette (Buttermilk / Pastel Blue / Burgundy)'}.`}
    >
      <span className="palette-toggle__swatch" aria-hidden="true" />
      <span>{palette === 'demo' ? 'Noir edition · View original client palette' : 'Client palette · Back to noir edition'}</span>
    </button>
  );
}
