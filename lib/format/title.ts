// Görüntüleme düzeni (PRODUCT.md §7): BÜYÜK HARF veri değiştirilmez, ekranda Türkçe başlık düzeni.

const ABBR = new Set([
  'T.C.', 'TC', 'İBB', 'İTO', 'İSO', 'YKY', 'TBMM', 'TTK', 'TDK', 'A.Ş.', 'AŞ', 'İTÜ', 'ODTÜ', 'BÜ', 'İÜ', 'MSGSÜ', 'TRT',
  'UNESCO', 'ABD', 'İSAM', 'İRCICA', 'TÜBİTAK', 'TÜYAP', 'İKSV', 'İSMEK', 'SALT', 'NTV', 'CHP', 'TMMOB', 'VGM', 'TİM', 'KÜLTÜR A.Ş.',
]);
const SMALL = new Set(['ve', 'ile', 'ya', 'da', 'de', 'ki', 'veya', 'yahut', 'ila', 'mi', 'mı', 'mu', 'mü']);
const ROMAN = /^(?=[IVXLC])(X[CL]|L?X{0,3})(I[XV]|V?I{0,3})$/;

const lower = (s: string) => s.toLocaleLowerCase('tr-TR');
const upper = (s: string) => s.toLocaleUpperCase('tr-TR');

function cap(seg: string) {
  if (!seg) return seg;
  const chars = Array.from(seg);
  return upper(chars[0]) + lower(chars.slice(1).join(''));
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

function formatWord(word: string, index: number): string {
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
  if (index > 0 && SMALL.has(l)) return head + l + tail;
  // Noktalı baş harfler ve yapışık noktalama: "M.ORHAN" → "M.Orhan", "KÜLTÜR,SANAT" → "Kültür,Sanat"
  const parts = bare.split(/([.,/])/);
  const out = parts
    .map((p) => {
      if (/^[.,/]$/.test(p)) return p;
      // kesme sonrası ek küçük: İSTANBUL'UN → İstanbul'un; tire: KASR-I → Kasr-ı
      const [first, ...rest] = p.split(/(['’-])/);
      return cap(first) + lower(rest.join(''));
    })
    .join('');
  return head + out + tail;
}

export function formatTitle(input: string, original = false): string {
  if (!input || original || !isShouting(input)) return input;
  let i = 0;
  return input
    .split(/(\s+)/)
    .map((w) => (/^\s+$/.test(w) || !w ? w : formatWord(w, i++)))
    .join('');
}

export function formatName(input: string, original = false) {
  return formatTitle(input, original);
}

export function isCollective(author: string) {
  return /^kol+ektif$/i.test(lower(author).replace(/\s/g, ''));
}
