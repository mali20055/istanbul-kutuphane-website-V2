'use client';
// Fixture modu oturumu (SADECE geliştirme): sessionStorage, gerçek kimlik doğrulama yok.
// Bu modül yalnızca NODE_ENV !== 'production' koruması altında dinamik içe aktarılır; üretim paketine girmez.
export const FIXTURE_PASSWORD = 'kitaplik';
const KEY = 'fixture-oturum';
const listeners = new Set<(u: { uid: string } | null) => void>();

function current() {
  return typeof window !== 'undefined' && window.sessionStorage.getItem(KEY) ? { uid: 'fixture-owner' } : null;
}

export function subscribe(cb: (u: { uid: string } | null) => void) {
  listeners.add(cb);
  cb(current());
  return () => listeners.delete(cb);
}

export async function signIn(password: string) {
  await new Promise((r) => setTimeout(r, 250));
  if (password !== FIXTURE_PASSWORD) return false;
  window.sessionStorage.setItem(KEY, '1');
  for (const l of listeners) l(current());
  return true;
}

export function signOut() {
  window.sessionStorage.removeItem(KEY);
  for (const l of listeners) l(current());
}
