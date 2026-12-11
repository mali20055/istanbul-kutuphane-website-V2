import { describe, expect, it } from 'vitest';
import { authErrorMessage, isWrongPassword } from '@/lib/auth/messages';

describe('authErrorMessage', () => {
  it('yanlış parola kodları tek mesaja iner', () => {
    for (const c of ['auth/invalid-credential', 'auth/wrong-password', 'auth/user-not-found']) {
      expect(authErrorMessage(c)).toBe('Parola yanlış.');
      expect(isWrongPassword(c)).toBe(true);
    }
  });
  it('kaba kuvvet ve ağ hataları Türkçe', () => {
    expect(authErrorMessage('auth/too-many-requests')).toMatch(/Çok fazla deneme/);
    expect(authErrorMessage('auth/network-request-failed')).toMatch(/Bağlantı/);
    expect(isWrongPassword('auth/too-many-requests')).toBe(false);
  });
  it('bilinmeyen kod genel mesaj + kod', () => {
    expect(authErrorMessage('auth/xyz')).toMatch(/\(auth\/xyz\)/);
  });
});
