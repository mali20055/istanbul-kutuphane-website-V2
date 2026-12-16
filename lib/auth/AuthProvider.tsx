'use client';
// Oturum durumunu uygulamaya dağıtır ve kitaplığı oturuma uygun modda açar.
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { startLibrary, stopLibrary } from '@/lib/books/store';
import { subscribeSession, type SessionUser } from './session';
import { ownerHint } from './owner-hint';
import { DATA_SOURCE, canReadLive } from '@/lib/firebase/config';

type AuthState = { status: 'unknown' } | { status: 'signed-out' } | { status: 'signed-in'; user: SessionUser };

const UNKNOWN: AuthState = { status: 'unknown' };
const SIGNED_OUT: AuthState = { status: 'signed-out' };
const AuthContext = createContext<AuthState>(UNKNOWN);

/** Oturumun kendisi gereken sayfalar: burada Auth her zaman yüklenir. */
const AUTH_PATHS = ['/giris', '/panel'];

const NEED_LIBRARY_EVENT = 'kitaplik:kitaplik-gerek';
/** Kitaplık ertelenmiş bir sayfada (belgesel) kataloğa ihtiyaç doğunca: ör. "Bul" penceresi açıldı. */
export function needLibrary() {
  window.dispatchEvent(new Event(NEED_LIBRARY_EVENT));
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  // Ziyaretçi Firebase Auth indirmesin (Paket C): oturum dinleyicisi yalnız giriş/panel sayfalarında ya da bu
  // cihazda sahip girişi bilindiğinde açılır (owner-hint.ts). Açıldıktan sonra sayfa boyunca açık kalır.
  const [hint, setHint] = useState<boolean | null>(null);
  const [session, setSession] = useState<AuthState | null>(null);
  useEffect(() => {
    let live = true;
    void ownerHint().then((h) => {
      if (live) setHint(h);
    });
    return () => {
      live = false;
    };
  }, []);
  const authPage = AUTH_PATHS.some((p) => pathname === p || !!pathname?.startsWith(p + '/'));
  const authOn = authPage || hint === true || session !== null;
  useEffect(() => {
    if (!authOn) return;
    return subscribeSession((u) => setSession(u ? { status: 'signed-in', user: u } : SIGNED_OUT));
  }, [authOn]);
  // Auth açıkken kesin cevap gelene dek 'unknown' (panel yükleme ekranı gösterir, yönlendirmez);
  // kapalıyken bu cihazda sahip yoksa doğrudan ziyaretçi.
  const state: AuthState = authOn ? (session ?? UNKNOWN) : hint === false ? SIGNED_OUT : UNKNOWN;

  // Oturum bilinince kitaplık açılır: sahip tam veriyi, ziyaretçi herkese açık kopyayı okur (K-26).
  // Firebase ayarı olmayan bir derlemede (ör. yerel e2e) ziyaretçi kitaplığı açılmaz; sayfa yine çizilir.
  const readable = DATA_SOURCE !== 'live' || canReadLive();
  const mode = state.status === 'signed-in' ? 'owner' : state.status === 'signed-out' && readable ? 'public' : null;
  // Belgesel (/tarih) açıkken katalog (2.300 kitap + arama dizini) yüklenmez: sunumun ilk saniyelerinde ağı ve
  // işlemciyi paylaşmasın (K-39). Sayfadan çıkınca ya da "Bul" açılınca başlar.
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
