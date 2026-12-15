'use client';
// Kapanış haritasının durumu (dönem, seçili yer). Sahne (harita) ile perde (kart) ayrı ağaçlarda; ikisi de buradan okur.
import { useSyncExternalStore } from 'react';
import { placeOf, type AtlasState, type EraId } from '@/lib/tarih/atlas';

let state: AtlasState = { era: 'konstantinopolis', place: null };
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());

function subscribe(f: () => void) {
  subs.add(f);
  return () => subs.delete(f);
}
const get = () => state;

export function useAtlas(): AtlasState {
  return useSyncExternalStore(subscribe, get, get);
}

export function setEra(era: EraId) {
  if (state.era === era && !state.place) return;
  state = { era, place: null };
  emit();
}

/** Haritadaki bir yere dokunulunca (ya da listeden seçilince); aynı yere ikinci dokunuş seçimi kaldırır. */
export function pickPlace(id: string | null) {
  const p = placeOf(id);
  const next = p && state.place !== p.id ? { era: p.era, place: p.id } : { era: state.era, place: null };
  if (next.era === state.era && next.place === state.place) return;
  state = next;
  emit();
}
