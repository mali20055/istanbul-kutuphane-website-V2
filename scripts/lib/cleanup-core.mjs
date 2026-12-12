// Faz 3 temizlik script'lerinin SAF (ağsız, yan etkisiz) çekirdeği. Birim testleri:
// tests/unit/cleanup-core.test.ts. Script'ler (clean-books, future-years, make-thumbs, missing-covers)
// sadece okuma/yazma ve raporlamayı yapar; karar burada verilir.
import { classifyImageUrl } from './profile-core.mjs';

/** M1: baş/son boşluk + her boşluk dizisi tek boşluk. BÜYÜK/küçük harfe dokunmaz (DATA.md §7). */
export function squash(s) {
  return s.replace(/\s+/g, ' ').trim();
}

export const TEXT_FIELDS = ['title', 'author', 'publisher', 'size'];
const NO_DESCRIPTION = 'AÇIKLAMA YOK';

/**
 * M1–M3: bir kitap belgesi için yapılacak değişiklikler. Sadece değişen alanlar döner;
 * bilinmeyen alanlara dokunulmaz. Belirsiz durumlar `notes`'a yazılır, değiştirilmez.
 * @returns {{ patch: Record<string, unknown>, changes: {rule: string, field: string, before: unknown, after: unknown}[], notes: string[] }}
 */
export function cleanBookPatch(docId, data) {
  const patch = {};
  const changes = [];
  const notes = [];
  const set = (rule, field, after) => {
    patch[field] = after;
    changes.push({ rule, field, before: data[field] ?? null, after });
  };

  for (const f of TEXT_FIELDS) {
    const v = data[f];
    if (typeof v === 'string' && squash(v) !== v) set('M1', f, squash(v));
  }

  // M2: eksik/boş `id` → belge kimliği. FARKLI bir kimlik varsa dokunma, raporla.
  const id = data.id;
  if (id === undefined || id === null || (typeof id === 'string' && id.trim() === '')) set('M2', 'id', docId);
  else if (String(id) !== docId) notes.push(`id alanı belge kimliğinden farklı: "${id}"`);

  // M3a: `pages` metinse → tam sayı, değilse null.
  if (typeof data.pages === 'string') {
    const t = data.pages.trim().replace(/\./g, '');
    set('M3', 'pages', /^\d+$/.test(t) && Number(t) > 0 ? Number(t) : null);
  }

  // M3b: "AÇIKLAMA YOK" (her yazımı) → "". Gerçek açıklamaların içindeki boşluklara dokunulmaz.
  if (typeof data.description === 'string') {
    const d = data.description.trim();
    if (d.toLocaleUpperCase('tr-TR') === NO_DESCRIPTION) set('M3', 'description', '');
  }

  // Raf alanı artık raf kimliği taşıyacak (DATA.md §5); serbest not varsa kullanıcı karar versin.
  if (typeof data.location === 'string' && data.location.trim() && !/^[A-Za-z0-9_-]{6,}$/.test(data.location.trim())) {
    notes.push(`location serbest metin: "${data.location}" (raf kimliği değil; değiştirilmedi)`);
  }
  return { patch, changes, notes };
}

/** M4: yılı gelecekte (> bu yıl) olanlar düzeltme adayı; 0/eksik olanlar sadece bilgi. */
export function yearIssue(year, currentYear) {
  if (typeof year !== 'number' || !Number.isFinite(year)) return year == null || year === '' ? 'yok' : 'sayı-değil';
  if (year > currentYear) return 'gelecek';
  if (year === 0) return 'sıfır';
  return null;
}

/** `--set=ID:YIL` argümanları → Map. YIL = 4 haneli yıl veya `bos` (null). Hatalıyı reddeder. */
export function parseYearSets(argv, currentYear) {
  const out = new Map();
  const errors = [];
  for (const a of argv) {
    if (!a.startsWith('--set=')) continue;
    const m = a.slice(6).match(/^([^:]+):(.+)$/);
    if (!m) {
      errors.push(`Biçim hatalı: ${a} (doğrusu --set=BELGE_KIMLIGI:1955)`);
      continue;
    }
    const [, id, raw] = m;
    if (raw === 'bos') out.set(id, null);
    else if (/^\d{3,4}$/.test(raw) && Number(raw) <= currentYear) out.set(id, Number(raw));
    else errors.push(`Yıl geçersiz: ${a} (${currentYear} veya öncesi bir yıl ya da "bos" olmalı)`);
  }
  return { sets: out, errors };
}

/** imageUrl → Storage nesne yolu (üç URL biçimi, DATA.md §6). Bulunamazsa null. */
export function coverObjectPath(imageUrl, bucketName) {
  return classifyImageUrl(imageUrl, bucketName).objectPath;
}

export const THUMB_DIR = 'kapak_kucuk';
export const THUMB_LONG_EDGE = 480;
export const THUMB_QUALITY = 80;
export const thumbPath = (id) => `${THUMB_DIR}/${id}.webp`;

/** Firebase Storage token'lı indirme URL'si (web'in getDownloadURL biçimiyle aynı). */
export function downloadUrl(bucketName, objectPath, token) {
  return `https://firebasestorage.googleapis.com/v0/b/${bucketName}/o/${encodeURIComponent(objectPath)}?alt=media&token=${token}`;
}

/**
 * Baskın renk: lib/images/pipeline.ts `dominantColor` ile aynı formül (24×36 örnek, doygun
 * pikseller ağır basar, sırtta altın yazı okunsun diye 0,62 ile koyulaştırılır).
 * @param {Uint8Array|Buffer} rgb  ardışık R,G,B baytları (alfa yok)
 */
export function dominantColorFromRgb(rgb) {
  let r = 0;
  let g = 0;
  let b = 0;
  let n = 0;
  for (let i = 0; i + 2 < rgb.length; i += 3) {
    const max = Math.max(rgb[i], rgb[i + 1], rgb[i + 2]);
    const min = Math.min(rgb[i], rgb[i + 1], rgb[i + 2]);
    const w = 0.2 + (max - min) / 255;
    r += rgb[i] * w;
    g += rgb[i + 1] * w;
    b += rgb[i + 2] * w;
    n += w;
  }
  if (!n) return '#3a2a1c';
  const k = 0.62;
  const hex = (v) => Math.round((v / n) * k).toString(16).padStart(2, '0');
  return `#${hex(r)}${hex(g)}${hex(b)}`;
}

/**
 * M5 kararı: bu kitabın küçük kapağı üretilmeli mi?
 * @param {{ thumbUrl?: string }} data
 * @param {{ generation?: string } | undefined} source  tam kapak nesnesi (yoksa undefined)
 * @param {{ sourceGeneration?: string } | undefined} thumb  mevcut küçük kapağın özel metadata'sı
 */
export function thumbDecision(data, objectPath, source, thumb, { force = false } = {}) {
  if (!objectPath) return 'url-tanınmadı';
  if (!source) return 'kapak-yok';
  if (force) return 'üret';
  if (!data.thumbUrl || !thumb) return 'üret';
  // Kapak sonradan değiştiyse (Android'den) küçük kapak bayattır.
  if (thumb.sourceGeneration && source.generation && thumb.sourceGeneration !== String(source.generation)) return 'yenile';
  return 'güncel';
}

/** M6: Excel'in Türkçe ayarlarıyla doğru açtığı CSV: UTF-8 BOM, `;` ayırıcı, CRLF. */
export function toCsv(header, rows) {
  const cell = (v) => {
    const s = v === null || v === undefined ? '' : String(v);
    return /[";\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return '﻿' + [header, ...rows].map((r) => r.map(cell).join(';')).join('\r\n') + '\r\n';
}
