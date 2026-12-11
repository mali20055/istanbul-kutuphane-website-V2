// Görüntüleme düzeni (PRODUCT.md §7): BÜYÜK HARF veri değiştirilmez, ekranda Türkçe başlık düzeni.

const ABBR = new Set([
  'T.C.', 'TC', 'İBB', 'İTO', 'İSO', 'YKY', 'TBMM', 'TTK', 'TDK', 'A.Ş.', 'AŞ', 'İTÜ', 'ODTÜ', 'BÜ', 'İÜ', 'MSGSÜ', 'TRT',
  'UNESCO', 'ABD', 'İSAM', 'İRCICA', 'TÜBİTAK', 'TÜYAP', 'İKSV', 'İSMEK', 'SALT', 'NTV', 'CHP', 'TMMOB', 'VGM', 'TİM', 'KÜLTÜR A.Ş.',
]);
const SMALL = new Set(['ve', 'ile', 'ya', 'da', 'de', 'ki', 'veya', 'yahut', 'ila', 'mi', 'mı', 'mu', 'mü']);
const FOREIGN_SMALL = new Set(['of', 'the', 'and', 'in', 'on', 'at', 'to', 'for', 'a', 'an', 'la', 'le', 'les', 'du', 'des', 'et', 'von', 'van', 'der', 'den', 'di', 'del', 'della', 'e']);
const ROMAN = /^(?=[IVXLC])(X[CL]|L?X{0,3})(I[XV]|V?I{0,3})$/;

const lower = (s: string) => s.toLocaleLowerCase('tr-TR');
const upper = (s: string) => s.toLocaleUpperCase('tr-TR');

function cap(seg: string, foreign = false) {
  if (!seg) return seg;
  const chars = Array.from(foreign ? seg.replace(/I/g, 'i') : seg);
  return upper(chars[0]).replace(/İ/g, foreign ? 'I' : 'İ') + lower(chars.slice(1).join(''));
}

const C = '[B-DF-HJ-NP-TV-Z]';
const FOREIGN = [
  /[WQ]/,
  /X(?![IVXLC]*$)/,
  /PH|TH|SH|CK|OU|EE|OO|AE|EA|GH|SCH/,
  // Türkçede ı'nın başka ünlüyle yan yana geldiği yerli kelime yok denecek kadar az: PIERRE, IMPERIAL, ANTONIO
  /I[AEOU]|[AEOU]I/,
  new RegExp(`${C}Y${C}`),
  new RegExp(`${C}Y$`),
  new RegExp(`${C}O$`),
  /[PBTDGC][LR]E$/,
];

/**
 * BÜYÜK harfle yazılmış yabancı kelime mi? Türkçe klavyede "PHILIP" yazılınca I, Türkçe kurala göre
 * "ı"ya küçülür ("Phılıp"). Yabancı işaretleri (W/Q, PH/TH/SH/OU…, I'nın yanında ünlü, ünsüz+Y+ünsüz,
 * sonda ünsüz+Y/O) varsa I → i küçültülür. Ünlü uyumuna bakılmaz: YÜZYIL, BEYAZIT gibi yerli adlar bozulur.
 */
export function looksForeign(word: string) {
  const w = word.replace(/[^\p{L}]/gu, '');
  if (!w || w.includes('İ')) return false;
  return FOREIGN.some((re) => re.test(w));
}

/** Metnin harflerinin çoğu büyük harf mi? (Kullanıcının elle düzgün yazdığı metne dokunulmaz.) */
export function isShouting(s: string) {
  let up = 0;
  let low = 0;
  for (const ch of s) {
    if (ch !== lower(ch)) up++;
    else if (ch !== upper(ch)) low++;
  }
  return up > 0 && up >= (up + low) * 0.8;
}

function formatWord(word: string, index: number, foreignAll = false): string {
  const foreign = foreignAll ? !word.includes('İ') : looksForeign(word);
  const core = word.replace(/[.,:;!?)]+$/, '');
  const tail = word.slice(core.length);
  const bare = core.replace(/^[("“'‘]+/, '');
  const head = core.slice(0, core.length - bare.length);
  if (!bare) return word;
  if (ABBR.has(upper(core)) || ABBR.has(upper(word))) return upper(word);
  if (ROMAN.test(bare) && bare !== 'L' && bare !== 'C' && bare !== 'LI') return head + bare + tail;
  if (/^\d/.test(bare)) {
    // "1.KİTAP", "19.YÜZYIL", "XX.NCİ" gibi: sayıdan sonraki harfler
    return head + bare.replace(/(\d+[.\-]?)(\p{L}+)/gu, (_, n: string, w: string) => n + (/^(nci|ncı|ncu|ncü|inci|ıncı|uncu|üncü|nci)$/i.test(lower(w)) ? lower(w) : cap(w))) + tail;
  }
  const l = lower(bare);
  if (index > 0 && (SMALL.has(l) || (foreignAll && FOREIGN_SMALL.has(lower(bare.replace(/I/g, 'i')))))) return head + (foreignAll ? lower(bare.replace(/I/g, 'i')) : l) + tail;
  // Noktalı baş harfler ve yapışık noktalama: "M.ORHAN" → "M.Orhan", "KÜLTÜR,SANAT" → "Kültür,Sanat"
  const parts = bare.split(/([.,/])/);
  const out = parts
    .map((p) => {
      if (/^[.,/]$/.test(p)) return p;
      // kesme sonrası ek küçük: İSTANBUL'UN → İstanbul'un; tire: KASR-I → Kasr-ı
      // Tireden sonra uzun parça (MÜLLER-WIENER, KAPALI-ÇARŞI) büyük harfle; kısa ek (KASR-I) küçük.
      const [first, ...rest] = p.split(/(['’-])/);
      let out = cap(first, foreign);
      for (let k = 0; k < rest.length; k += 2) {
        const sep = rest[k];
        const seg = rest[k + 1] ?? '';
        out += sep + (sep === '-' && Array.from(seg).length >= 3 ? cap(seg, foreign || looksForeign(seg)) : lower(foreign ? seg.replace(/I/g, 'i') : seg));
      }
      return out;
    })
    .join('');
  return head + out + tail;
}

export function formatTitle(input: string, original = false, foreignAll = false): string {
  if (!input || original || !isShouting(input)) return input;
  if (!foreignAll) {
    // Kelimelerin en az yarısı (ve en az ikisi) yabancıysa başlık yabancıdır: "THE CITY OF CONSTANTINOPLE"
    const ws = input.split(/\s+/).filter((w) => /\p{L}{2,}/u.test(w));
    const n = ws.filter(looksForeign).length;
    foreignAll = n >= 2 && n * 2 >= ws.length;
  }
  let i = 0;
  return input
    .split(/(\s+)/)
    .map((w) => (/^\s+$/.test(w) || !w ? w : formatWord(w, i++, foreignAll)))
    .join('');
}

/** Ad: bir kelimesi yabancıysa adın tamamı yabancı sayılır ("EDMONDO DE AMICIS" → "Edmondo de Amicis"). */
export function formatName(input: string, original = false) {
  const foreign = !!input && input.split(/[\s,;/]+/).some(looksForeign);
  return formatTitle(input, original, foreign);
}

export function isCollective(author: string) {
  return /^kol+ektif$/i.test(lower(author).replace(/\s/g, ''));
}
