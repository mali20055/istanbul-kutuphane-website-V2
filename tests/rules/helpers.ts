import fs from 'node:fs';
import path from 'node:path';

export const OWNER = 'owner-uid-test';
export const STRANGER = 'baska-uid';

/** Repodaki kural dosyasını okur; sahip UID'sini (yer tutucu veya gerçek UID) test UID'siyle değiştirir. */
export function loadRules(file: 'firestore.rules' | 'storage.rules', variant: 'A' | 'B' = 'A'): string {
  let src = fs.readFileSync(path.resolve(__dirname, '..', '..', file), 'utf8');
  const ownerCheck = /request\.auth\.uid == '[^']+'/g;
  if (!ownerCheck.test(src)) throw new Error(`${file}: isOwner() içinde UID karşılaştırması bulunamadı.`);
  src = src.replace(ownerCheck, `request.auth.uid == '${OWNER}'`);
  if (variant === 'B') {
    const before = src;
    src = src.replace(
      /(match \/books\/\{bookId\} \{\s*\n\s*)allow read: if isOwner\(\);/,
      '$1allow read: if true;',
    );
    if (src === before) throw new Error('Seçenek B farkı uygulanamadı: books okuma satırı bulunamadı.');
  }
  return src;
}

export function emulatorHost(envName: string, fallbackPort: number) {
  const raw = process.env[envName] ?? `127.0.0.1:${fallbackPort}`;
  const [host, port] = raw.split(':');
  return { host, port: Number(port) };
}
