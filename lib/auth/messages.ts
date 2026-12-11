// Firebase Auth hata kodları → Türkçe kullanıcı mesajları (ARCHITECTURE.md §6, PRODUCT.md §5.1).

export function authErrorMessage(code: string | undefined): string {
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
    case 'auth/invalid-login-credentials':
      return 'Parola yanlış.';
    case 'auth/missing-password':
      return 'Parolayı yaz.';
    case 'auth/too-many-requests':
      return 'Çok fazla deneme yapıldı. Birkaç dakika sonra tekrar dene.';
    case 'auth/network-request-failed':
      return 'Bağlantı kurulamadı. İnternet bağlantını kontrol edip tekrar dene.';
    case 'auth/user-disabled':
      return 'Bu hesap devre dışı bırakılmış.';
    case 'app/config-missing':
      return 'Site yapılandırması eksik. Firebase ayarları girilmeden giriş yapılamaz.';
    default:
      return `Giriş yapılamadı. Biraz sonra tekrar dene.${code ? ` (${code})` : ''}`;
  }
}

/** Yanlış parola mı? (Arayüz sarsılma animasyonu için.) */
export function isWrongPassword(code: string | undefined) {
  return authErrorMessage(code) === 'Parola yanlış.';
}
