// ISBN ve raf girişinin kipi (K-58): `?raf=` yoksa soru, `sec` raf seçimi, `yok` rafsız giriş, başka değer raf kimliği.
/** Son kullanılan kip (bu cihazda): `yok` ya da raf kimliği. */
export const LAST_MODE_KEY = 'isbn-giris:kip';

export function rememberMode(v: string) {
  try {
    localStorage.setItem(LAST_MODE_KEY, v);
  } catch {
    // özel mod: önemli değil
  }
}

export const entryHref = (raf: string | null) => (raf ? `/panel/isbn?raf=${encodeURIComponent(raf)}` : '/panel/isbn');
