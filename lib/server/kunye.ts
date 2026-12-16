// Künye okuma (fotoğrafla sayım, Ö4): fotoğraftaki künye / iç kapak sayfasını Gemini ile okur.
// Yalnız sunucu. Çıktı normalizeRead'den geçer: sağlaması tutmayan ISBN, sınır dışı yıl, "yok" gibi değerler ayıklanır.
import { MediaResolution, Type } from '@google/genai';
import { normalizeRead, type KunyeRead } from '@/lib/kunye/read';
import { gemini, model, withRetry } from './gemini';

/** Künye okuma modeli. Varsayılan genel model (K-22: sabit ad); daha güçlü bir okuyucu gerekirse ortamdan seçilir. */
export const kunyeModel = () => process.env.GEMINI_KUNYE_MODEL || model();

const s = (nullable = true) => ({ type: Type.STRING, nullable });
const n = () => ({ type: Type.INTEGER, nullable: true });
const arr = () => ({ type: Type.ARRAY, items: { type: Type.STRING } });

export const KUNYE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    isKunye: { type: Type.BOOLEAN },
    title: s(),
    subtitle: s(),
    authors: arr(),
    translators: arr(),
    publisher: s(),
    place: s(),
    year: n(),
    firstYear: n(),
    edition: s(),
    isbns: arr(),
    pages: n(),
    volume: s(),
    series: s(),
    confidence: { type: Type.STRING, enum: ['yuksek', 'orta', 'dusuk'] },
  },
  required: ['isKunye', 'authors', 'translators', 'isbns', 'confidence'],
  propertyOrdering: ['isKunye', 'confidence', 'title', 'subtitle', 'authors', 'translators', 'publisher', 'place', 'year', 'firstYear', 'edition', 'isbns', 'pages', 'volume', 'series'],
};

export const KUNYE_SYSTEM = `Sana bir kitabın künye sayfasının (telif sayfası, CIP / Kütüphane Bilgi Kartı) ya da iç kapağının fotoğrafları verilecek. Birden çok fotoğraf varsa hepsi AYNI kitaba aittir; birlikte değerlendir.
Görevin sayfada YAZANI okumak. Kurallar:
- Yalnız sayfada açıkça okunan bilgiyi yaz. Okuyamadığın ya da sayfada olmayan alanı boş bırak (null ya da boş liste). Tahmin etme; kitabı tanısan bile sayfada yazmayan bilgiyi ekleme.
- isbns: sayfadaki her ISBN'i rakamlarıyla yaz (tire ve boşluk önemli değil; ISBN-10 sonundaki X'i koru). Takım ISBN'i ile cilt ISBN'i ayrı yazıyorsa ikisini de yaz. Bir rakamından emin değilsen o ISBN'i hiç yazma. ISSN ve barkod altındaki fiyat kodu ISBN değildir.
- title: kitabın adı, sayfada yazdığı gibi. subtitle: alt başlık (varsa). Özgün dildeki adı (ör. "Özgün adı: ...") title'a yazma.
- authors: yazar(lar)ın adı soyadı. Çevirmen translators'a yazılır; editör, redaktör, kapak tasarımcısı, yayın yönetmeni hiçbir listeye girmez. Kitabın yazarı yoksa ve "Derleyen" / "Yayına hazırlayan" kitabın sorumlusuysa onu authors'a yaz.
- publisher: yayınevinin adı (ör. "Tarih Vakfı Yurt Yayınları"). Matbaa, baskı ve cilt yeri yayınevi değildir. place: yayın yeri (şehir).
- year: BU baskının yılı (ör. "3. Basım: Mart 2012" → 2012). firstYear: ilk basım yılı ayrıca yazıyorsa. edition: baskı bilgisi kısaca ("3. Basım").
- pages: yalnız sayfa sayısı açıkça yazıyorsa (CIP'te "320 s.", "xii, 320 s." → 320). Yazmıyorsa null.
- volume: cilt ya da kitap numarası ("2. Cilt", "Cilt II"). series: dizi adı ve numarası ("Tarih Dizisi: 14").
- isKunye: fotoğrafta künye ya da iç kapak bilgisi okunuyorsa true; ön kapak, arka kapak, boş sayfa, metin sayfası ya da okunamayacak kadar bulanık ise false.
- confidence: yazının okunabilirliği: "yuksek" net, "orta" bazı yerler zor, "dusuk" çoğu okunamıyor.`;

export type KunyeImage = { mimeType: string; data: string };

/** Model desteklemiyorsa (400) yüksek çözünürlük ayarı olmadan bir kez daha denenir. */
export async function readKunye(images: KunyeImage[], hint = ''): Promise<KunyeRead> {
  const ai = gemini();
  const parts = [
    ...images.map((im) => ({ inlineData: { mimeType: im.mimeType, data: im.data } })),
    { text: hint ? `Künyeyi oku. Not: ${hint}` : 'Künyeyi oku.' },
  ];
  const call = (hi: boolean) =>
    withRetry(() =>
      ai.models.generateContent({
        model: kunyeModel(),
        contents: [{ role: 'user', parts }],
        config: {
          systemInstruction: KUNYE_SYSTEM,
          responseMimeType: 'application/json',
          responseSchema: KUNYE_SCHEMA,
          temperature: 0,
          // Künye küçük puntoludur: yüksek çözünürlük (yakınlaştırarak okuma) rakam hatalarını azaltır
          ...(hi ? { mediaResolution: MediaResolution.MEDIA_RESOLUTION_HIGH } : {}),
        },
      }),
    );
  let res;
  try {
    res = await call(true);
  } catch (e) {
    if ((e as { status?: number })?.status !== 400) throw e;
    res = await call(false);
  }
  let raw: unknown = null;
  try {
    raw = JSON.parse(res.text ?? 'null');
  } catch {
    raw = null;
  }
  return normalizeRead(raw);
}
