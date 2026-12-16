// Kitap adlarında geçen semtler (Ö3). Yalnız adda TAM kelime olarak geçen yazımlar sayılır; ek kesme işaretinden
// sonra gelir ("BEYOĞLU'NDA" → beyoğlu). Ön ek eşleşmesi yok: "Galatasaray" Galata, "Modası" Moda sayılmaz.
// Başka anlamı da olan adlar (Bebek, Moda, Kartal, Vefa, Kurtuluş, Bostancı, Aksaray, Fatih, Beyazıt, Topkapı)
// bilerek listede yok: sayıyı şişirmektense eksik saymak daha dürüst.
import { fold } from '@/lib/search/fold';

export type Semt = { name: string; /** katlanmış yazımlar */ forms: string[]; side: 'avrupa' | 'anadolu' | 'su' };

export const SEMTLER: Semt[] = [
  { name: 'Sultanahmet', forms: ['sultanahmet'], side: 'avrupa' },
  { name: 'Eminönü', forms: ['eminonu'], side: 'avrupa' },
  { name: 'Sirkeci', forms: ['sirkeci'], side: 'avrupa' },
  { name: 'Cağaloğlu', forms: ['cagaloglu'], side: 'avrupa' },
  { name: 'Süleymaniye', forms: ['suleymaniye'], side: 'avrupa' },
  { name: 'Zeyrek', forms: ['zeyrek'], side: 'avrupa' },
  { name: 'Unkapanı', forms: ['unkapani'], side: 'avrupa' },
  { name: 'Kumkapı', forms: ['kumkapi'], side: 'avrupa' },
  { name: 'Samatya', forms: ['samatya', 'psamatya'], side: 'avrupa' },
  { name: 'Yedikule', forms: ['yedikule'], side: 'avrupa' },
  { name: 'Fener', forms: ['fener'], side: 'avrupa' },
  { name: 'Balat', forms: ['balat'], side: 'avrupa' },
  { name: 'Ayvansaray', forms: ['ayvansaray'], side: 'avrupa' },
  { name: 'Edirnekapı', forms: ['edirnekapi'], side: 'avrupa' },
  { name: 'Eyüp', forms: ['eyup', 'eyub', 'eyupsultan'], side: 'avrupa' },
  { name: 'Zeytinburnu', forms: ['zeytinburnu'], side: 'avrupa' },
  { name: 'Bakırköy', forms: ['bakirkoy', 'makrikoy'], side: 'avrupa' },
  { name: 'Yeşilköy', forms: ['yesilkoy', 'ayastefanos'], side: 'avrupa' },
  { name: 'Florya', forms: ['florya'], side: 'avrupa' },
  { name: 'Beyoğlu', forms: ['beyoglu'], side: 'avrupa' },
  { name: 'Pera', forms: ['pera'], side: 'avrupa' },
  { name: 'Galata', forms: ['galata'], side: 'avrupa' },
  { name: 'Karaköy', forms: ['karakoy'], side: 'avrupa' },
  { name: 'Tophane', forms: ['tophane'], side: 'avrupa' },
  { name: 'Cihangir', forms: ['cihangir'], side: 'avrupa' },
  { name: 'Taksim', forms: ['taksim'], side: 'avrupa' },
  { name: 'Tarlabaşı', forms: ['tarlabasi'], side: 'avrupa' },
  { name: 'Tatavla', forms: ['tatavla'], side: 'avrupa' },
  { name: 'Kasımpaşa', forms: ['kasimpasa'], side: 'avrupa' },
  { name: 'Hasköy', forms: ['haskoy'], side: 'avrupa' },
  { name: 'Feriköy', forms: ['ferikoy'], side: 'avrupa' },
  { name: 'Şişli', forms: ['sisli'], side: 'avrupa' },
  { name: 'Nişantaşı', forms: ['nisantasi'], side: 'avrupa' },
  { name: 'Harbiye', forms: ['harbiye'], side: 'avrupa' },
  { name: 'Beşiktaş', forms: ['besiktas'], side: 'avrupa' },
  { name: 'Ortaköy', forms: ['ortakoy'], side: 'avrupa' },
  { name: 'Kuruçeşme', forms: ['kurucesme'], side: 'avrupa' },
  { name: 'Arnavutköy', forms: ['arnavutkoy'], side: 'avrupa' },
  { name: 'Rumelihisarı', forms: ['rumelihisari', 'rumelihisar'], side: 'avrupa' },
  { name: 'Emirgan', forms: ['emirgan'], side: 'avrupa' },
  { name: 'Yeniköy', forms: ['yenikoy'], side: 'avrupa' },
  { name: 'Tarabya', forms: ['tarabya', 'therapia'], side: 'avrupa' },
  { name: 'Büyükdere', forms: ['buyukdere'], side: 'avrupa' },
  { name: 'Sarıyer', forms: ['sariyer'], side: 'avrupa' },
  { name: 'Üsküdar', forms: ['uskudar'], side: 'anadolu' },
  { name: 'Kadıköy', forms: ['kadikoy'], side: 'anadolu' },
  { name: 'Haydarpaşa', forms: ['haydarpasa'], side: 'anadolu' },
  { name: 'Kuzguncuk', forms: ['kuzguncuk'], side: 'anadolu' },
  { name: 'Beylerbeyi', forms: ['beylerbeyi'], side: 'anadolu' },
  { name: 'Çengelköy', forms: ['cengelkoy'], side: 'anadolu' },
  { name: 'Kandilli', forms: ['kandilli'], side: 'anadolu' },
  { name: 'Anadoluhisarı', forms: ['anadoluhisari', 'anadoluhisar'], side: 'anadolu' },
  { name: 'Kanlıca', forms: ['kanlica'], side: 'anadolu' },
  { name: 'Beykoz', forms: ['beykoz'], side: 'anadolu' },
  { name: 'Çamlıca', forms: ['camlica'], side: 'anadolu' },
  { name: 'Erenköy', forms: ['erenkoy'], side: 'anadolu' },
  { name: 'Göztepe', forms: ['goztepe'], side: 'anadolu' },
  { name: 'Maltepe', forms: ['maltepe'], side: 'anadolu' },
  { name: 'Pendik', forms: ['pendik'], side: 'anadolu' },
  { name: 'Adalar', forms: ['adalar', 'buyukada', 'heybeliada', 'burgazada', 'kinaliada'], side: 'su' },
  { name: 'Boğaziçi', forms: ['bogazici', 'bogaz'], side: 'su' },
  { name: 'Haliç', forms: ['halic'], side: 'su' },
];

const BY_FORM = new Map<string, Semt>();
for (const s of SEMTLER) for (const f of s.forms) BY_FORM.set(f, s);

const SPLIT = /[^\p{L}\p{N}'’`]+/u;
const APOS = /['’`]/;

/** Adda geçen semtler (her semt bir kez). */
export function semtsInTitle(title: string): Semt[] {
  const out: Semt[] = [];
  for (const raw of title.split(SPLIT)) {
    if (!raw) continue;
    const stem = fold(raw.split(APOS)[0]);
    const hit = BY_FORM.get(stem);
    if (hit && !out.includes(hit)) out.push(hit);
  }
  return out;
}
