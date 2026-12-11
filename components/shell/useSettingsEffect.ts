'use client';
import { useEffect } from 'react';
import { applyDocumentSettings, getSettings, useSettings } from '@/lib/settings';

/** Tema "sistem" iken işletim sistemi değişimini izler; ayarı belgeye uygular. */
export function useSettingsEffect() {
  const s = useSettings();
  useEffect(() => {
    applyDocumentSettings(s);
    if (s.theme !== 'system') return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const on = () => applyDocumentSettings(getSettings());
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, [s]);
}
