'use client';
// Oturum işlemleri: giriş, çıkış, oturum dinleme. Veri kaynağına göre Firebase Auth veya fixture.
// Not: geliştirme dalları `process.env.NODE_ENV !== 'production'` ile ÇAĞRI YERİNDE korunur; derleyici
// üretimde bu dalları (ve dinamik içe aktarılan fixture modülünü) pakete hiç koymaz.
import { DATA_SOURCE, LIBRARY_LOGIN_EMAIL, missingLiveConfig } from '@/lib/firebase/config';
import { stopLibrary } from '@/lib/books/store';
import { markOwnerDevice } from './owner-hint';

export type SessionUser = { uid: string };

export class AuthError extends Error {
  constructor(public code: string) {
    super(code);
  }
}

export function canSignIn(): { ok: true } | { ok: false; missing: string[] } {
  if (DATA_SOURCE !== 'live') return { ok: true };
  const missing = missingLiveConfig();
  return missing.length ? { ok: false, missing } : { ok: true };
}

export function subscribeSession(listener: (u: SessionUser | null) => void): () => void {
  let unsub: (() => void) | null = null;
  let cancelled = false;
  // Her bildirimde cihaz işareti güncellenir: bir sonraki açılışta ziyaretçiye Auth yüklenmez (owner-hint.ts).
  const cb = (u: SessionUser | null) => {
    markOwnerDevice(!!u);
    listener(u);
  };
  if (process.env.NODE_ENV !== 'production' && DATA_SOURCE === 'fixture') {
    void import('./fixture-session').then((m) => {
      if (!cancelled) unsub = m.subscribe(cb);
    });
  } else if (DATA_SOURCE === 'live' && missingLiveConfig().length) {
    cb(null);
  } else {
    void import('@/lib/firebase/auth-ops').then((ops) => {
      if (!cancelled) unsub = ops.watchUser(cb);
    });
  }
  return () => {
    cancelled = true;
    unsub?.();
  };
}

export async function signIn(password: string): Promise<void> {
  if (!password) throw new AuthError('auth/missing-password');
  if (process.env.NODE_ENV !== 'production' && DATA_SOURCE === 'fixture') {
    const ok = await (await import('./fixture-session')).signIn(password);
    if (!ok) throw new AuthError('auth/invalid-credential');
    return;
  }
  if (!canSignIn().ok) throw new AuthError('app/config-missing');
  const ops = await import('@/lib/firebase/auth-ops');
  const email =
    process.env.NODE_ENV !== 'production' && DATA_SOURCE === 'emulator'
      ? LIBRARY_LOGIN_EMAIL || 'kitaplik@example.test'
      : LIBRARY_LOGIN_EMAIL;
  try {
    await ops.signInWithPassword(email, password);
  } catch (e) {
    throw new AuthError((e as { code?: string }).code ?? 'unknown');
  }
}

/** Çıkışta gönderilmemiş değişiklik var: çıkış yapılırsa bu cihazdaki kuyruk silinir (H2). */
export class PendingWritesError extends Error {
  constructor() {
    super('pending-writes');
    this.name = 'PendingWritesError';
  }
}

/**
 * Çıkış (ARCHITECTURE.md §6): dinleyiciler kapanır, bellek boşalır, Firestore sonlandırılıp
 * IndexedDB önbelleği silinir (cihazda kitap verisi kalmasın), sonra oturum kapanır.
 * Önbellekle birlikte gönderilmemiş yazma kuyruğu da silineceği için önce kuyruğa bakılır: doluysa
 * `PendingWritesError` fırlar ve arayüz onay ister. `force` yalnız kullanıcı açıkça "yine de çık" deyince.
 */
export async function signOut(opts: { force?: boolean } = {}): Promise<void> {
  if (!opts.force && !(process.env.NODE_ENV !== 'production' && DATA_SOURCE === 'fixture')) {
    const ops = await import('@/lib/firebase/auth-ops');
    // waitForPendingWrites bu oturumun ve önceki oturumların kuyruğunu kapsar; bağlantı varsa kısa süre bekler.
    if (await ops.unsyncedWritesRemain()) throw new PendingWritesError();
  }
  stopLibrary();
  if (process.env.NODE_ENV !== 'production' && DATA_SOURCE === 'fixture') {
    (await import('./fixture-session')).signOut();
    return;
  }
  await (await import('@/lib/firebase/auth-ops')).signOutAndClear();
}
