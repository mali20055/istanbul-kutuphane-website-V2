// Firebase web yapılandırması ve veri kaynağı seçimi.
// NEXT_PUBLIC_* değerleri derlemede satır içine gömülür; bu yüzden her biri açıkça yazılır
// (process.env[name] gibi dinamik erişim istemci paketinde çalışmaz).

export type DataSource = 'live' | 'emulator' | 'fixture';

/**
 * Veri kaynağı (docs/GECE_MODU.md §3.3):
 * - live: canlı proje (varsayılan)
 * - emulator: Firebase Emulator Suite (Auth + Firestore + Storage)
 * - fixture: bellek içi örnek veri (yazmalar bellekte kalır)
 * Üretim derlemesinde daima `live`: fixture/emulator kodu derleyici tarafından ölü dal olarak atılır.
 */
export const DATA_SOURCE: DataSource =
  process.env.NODE_ENV === 'production'
    ? 'live'
    : process.env.NEXT_PUBLIC_DATA_SOURCE === 'fixture'
      ? 'fixture'
      : process.env.NEXT_PUBLIC_DATA_SOURCE === 'emulator'
        ? 'emulator'
        : 'live';

export const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY ?? '',
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN ?? '',
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ?? '',
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET ?? '',
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID ?? '',
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID ?? '',
};

/** Ortak hesabın e-postası (FIREBASE.md §4). Kullanıcı görmez; arayüzde sadece parola var. */
export const LIBRARY_LOGIN_EMAIL = process.env.NEXT_PUBLIC_LIBRARY_LOGIN_EMAIL ?? '';

/** Emülatör modunda kullanılan proje kimliği (firebase.json / .firebaserc ile aynı). */
export const EMULATOR_PROJECT_ID = 'demo-istanbulkutuphane';

/** Canlı modda eksik olan yapılandırma anahtarları (boşsa sorun yok). */
/** Herkese açık okuma için Firebase web ayarı yeterli mi (giriş e-postası gerekmez)? */
export function canReadLive(): boolean {
  return !!(firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId);
}

export function missingLiveConfig(): string[] {
  const missing: string[] = [];
  if (!firebaseConfig.apiKey) missing.push('NEXT_PUBLIC_FIREBASE_API_KEY');
  if (!firebaseConfig.authDomain) missing.push('NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN');
  if (!firebaseConfig.projectId) missing.push('NEXT_PUBLIC_FIREBASE_PROJECT_ID');
  if (!firebaseConfig.appId) missing.push('NEXT_PUBLIC_FIREBASE_APP_ID');
  if (!LIBRARY_LOGIN_EMAIL) missing.push('NEXT_PUBLIC_LIBRARY_LOGIN_EMAIL');
  return missing;
}
