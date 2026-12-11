'use client';
// Oturum durumunu uygulamaya dağıtır. Oturum açılınca kitap dinleyicisini başlatır, kapanınca durdurur.
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { startLibrary, stopLibrary } from '@/lib/books/store';
import { subscribeSession, type SessionUser } from './session';

type AuthState = { status: 'unknown' } | { status: 'signed-out' } | { status: 'signed-in'; user: SessionUser };

const AuthContext = createContext<AuthState>({ status: 'unknown' });

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({ status: 'unknown' });

  useEffect(() => subscribeSession((u) => setState(u ? { status: 'signed-in', user: u } : { status: 'signed-out' })), []);

  const uid = state.status === 'signed-in' ? state.user.uid : null;
  useEffect(() => {
    if (!uid) return;
    startLibrary();
    return () => stopLibrary();
  }, [uid]);

  return <AuthContext.Provider value={state}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
