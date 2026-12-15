'use client';
// Oturum durumunu uygulamaya dağıtır ve kitaplığı oturuma uygun modda açar.
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { startLibrary, stopLibrary } from '@/lib/books/store';
import { subscribeSession, type SessionUser } from './session';
import { DATA_SOURCE, canReadLive } from '@/lib/firebase/config';

type AuthState = { status: 'unknown' } | { status: 'signed-out' } | { status: 'signed-in'; user: SessionUser };

const AuthContext = createContext<AuthState>({ status: 'unknown' });

const NEED_LIBRARY_EVENT = 'kitaplik:kitaplik-gerek';
/** Kitaplık ertelenmiş bir sayfada (belgesel) kataloğa ihtiyaç doğunca: ör. "Bul" penceresi açıldı. */
export function needLibrary() {
  window.dispatchEvent(new Event(NEED_LIBRARY_EVENT));
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({ status: 'unknown' });

  useEffect(() => subscribeSession((u) => setState(u ? { status: 'signed-in', user: u } : { status: 'signed-out' })), []);

  // Oturum bilinince kitaplık açılır: sahip tam veriyi, ziyaretçi herkese açık kopyayı okur (K-26).
  // Firebase ayarı olmayan bir derlemede (ör. yerel e2e) ziyaretçi kitaplığı açılmaz; sayfa yine çizilir.
  const readable = DATA_SOURCE !== 'live' || canReadLive();
  const mode = state.status === 'signed-in' ? 'owner' : state.status === 'signed-out' && readable ? 'public' : null;
  // Belgesel (/tarih) açıkken katalog (2.300 kitap + arama dizini) yüklenmez: sunumun ilk saniyelerinde ağı ve
  // işlemciyi paylaşmasın (K-39). Sayfadan çıkınca ya da "Bul" açılınca başlar.
  const pathname = usePathname();
  const [wanted, setWanted] = useState(false);
  const deferred = !wanted && !!pathname?.startsWith('/tarih');
  useEffect(() => {
    const on = () => setWanted(true);
    window.addEventListener(NEED_LIBRARY_EVENT, on);
    return () => window.removeEventListener(NEED_LIBRARY_EVENT, on);
  }, []);
  useEffect(() => {
    if (!mode || deferred) return;
    startLibrary(mode);
  }, [mode, deferred]);
  useEffect(() => () => stopLibrary(), []);

  return <AuthContext.Provider value={state}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}

/** Yönetim yetkisi: düzenleme öğeleri yalnız sahibe görünür (gerçek koruma Firestore kurallarındadır). */
export function useIsOwner() {
  return useContext(AuthContext).status === 'signed-in';
}
