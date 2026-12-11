// Etkin arka ucu döndürür. Fixture yalnızca geliştirmede, NODE_ENV korumasıyla tembel yüklenir.
import { DATA_SOURCE } from '@/lib/firebase/config';
import type { Backend } from './types';

let cached: Promise<Backend> | null = null;

export function getBackend(): Promise<Backend> {
  if (cached) return cached;
  if (process.env.NODE_ENV !== 'production' && DATA_SOURCE === 'fixture') {
    cached = import('./fixture-backend').then((m) => m.fixtureBackend);
  } else {
    cached = import('./firestore-backend').then((m) => m.firestoreBackend);
  }
  return cached;
}
