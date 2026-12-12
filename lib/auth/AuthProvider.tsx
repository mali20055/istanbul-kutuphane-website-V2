'use client';
// Oturum durumunu uygulamaya dağıtır ve kitaplığı oturuma uygun modda açar.
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { startLibrary, stopLibrary } from '@/lib/books/store';
import { subscribeSession, type SessionUser } from './session';
import { DATA_SOURCE, canReadLive } from '@/lib/firebase/config';

type AuthState = { status: 'unknown' } | { status: 'signed-out' } | { status: 'signed-in'; user: SessionUser };

const AuthContext = createContext<AuthState>({ status: 'unknown' });

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({ status: 'unknown' });

  useEffect(() => subscribeSession((u) => setState(u ? { status: 'signed-in', user: u } : { status: 'signed-out' })), []);

  // Oturum bilinince kitaplık açılır: sahip tam veriyi, ziyaretçi herkese açık kopyayı okur (K-26).
  // Firebase ayarı olmayan bir derlemede (ör. yerel e2e) ziyaretçi kitaplığı açılmaz; sayfa yine çizilir.
  const readable = DATA_SOURCE !== 'live' || canReadLive();
  const mode = state.status === 'signed-in' ? 'owner' : state.status === 'signed-out' && readable ? 'public' : null;
  useEffect(() => {
    if (!mode) return;
    startLibrary(mode);
  }, [mode]);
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
