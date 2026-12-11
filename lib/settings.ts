'use client';
// Cihazda saklanan tercihler (tema, hareket, yazım, görünüm). localStorage + useSyncExternalStore.
import { useSyncExternalStore } from 'react';
import { SETTINGS_KEY as KEY } from './settings-script';

export type Settings = {
  theme: 'dark' | 'light' | 'system';
  reduceMotion: boolean;
  originalSpelling: boolean;
  compactGrid: boolean;
  uppercaseNew: boolean;
  view: 'izgara' | 'liste' | 'raf';
  installDismissedAt: number | null;
};

export const DEFAULT_SETTINGS: Settings = {
  theme: 'dark',
  reduceMotion: false,
  originalSpelling: false,
  compactGrid: false,
  uppercaseNew: true,
  view: 'izgara',
  installDismissedAt: null,
};

let current: Settings = DEFAULT_SETTINGS;
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === 'undefined') return;
  loaded = true;
  try {
    current = { ...DEFAULT_SETTINGS, ...(JSON.parse(window.localStorage.getItem(KEY) ?? '{}') as Partial<Settings>) };
  } catch {
    current = DEFAULT_SETTINGS;
  }
}

export function applyDocumentSettings(s: Settings) {
  if (typeof document === 'undefined') return;
  const dark = s.theme === 'system' ? window.matchMedia('(prefers-color-scheme: dark)').matches : s.theme === 'dark';
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  if (s.reduceMotion) document.documentElement.dataset.motion = 'reduce';
  else delete document.documentElement.dataset.motion;
  const meta = document.querySelector('meta[name="theme-color"]');
  meta?.setAttribute('content', dark ? '#140D08' : '#F5EDDF');
}

export function getSettings(): Settings {
  load();
  return current;
}

export function updateSettings(patch: Partial<Settings>) {
  load();
  current = { ...current, ...patch };
  try {
    window.localStorage.setItem(KEY, JSON.stringify(current));
  } catch {}
  applyDocumentSettings(current);
  for (const l of listeners) l();
}

export function useSettings(): Settings {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => {
        listeners.delete(l);
      };
    },
    getSettings,
    () => DEFAULT_SETTINGS,
  );
}

