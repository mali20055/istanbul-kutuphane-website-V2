'use client';
// Oturum durumunu uygulamaya dağıtır. Oturum açılınca kitap dinleyicisini başlatır, kapanınca durdurur.
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { DATA_SOURCE } from '@/lib/firebase/config';
import { startBooks, stopBooks } from '@/lib/books/store';
import type { BooksSource } from '@/lib/data-source/types';
import { subscribeSession, type SessionUser } from './session';

type AuthState = { status: 'unknown' } | { status: 'signed-out' } | { status: 'signed-in'; user: SessionUser };

const AuthContext = createContext<AuthState>({ status: 'unknown' });

async function loadSource(): Promise<BooksSource> {
  if (process.env.NODE_ENV !== 'production' && DATA_SOURCE === 'fixture') {
    return (await import('@/lib/data-source/fixture-source')).fixtureBooksSource;
  }
  return (await import('@/lib/data-source/firestore-source')).firestoreBooksSource;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({ status: 'unknown' });

  useEffect(() => subscribeSession((u) => setState(u ? { status: 'signed-in', user: u } : { status: 'signed-out' })), []);

  const uid = state.status === 'signed-in' ? state.user.uid : null;
  useEffect(() => {
    if (!uid) return;
    let cancelled = false;
    void loadSource().then((source) => {
      if (!cancelled) startBooks(source);
    });
    return () => {
      cancelled = true;
      stopBooks();
    };
  }, [uid]);

  return <AuthContext.Provider value={state}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
