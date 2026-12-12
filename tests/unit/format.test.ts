import { describe, expect, it } from 'vitest';
import { formatName, formatTitle, isCollective } from '@/lib/format/title';
import { formatMoney, parseMoney } from '@/lib/format/number';

const CASES: [string, string][] = [
  ['TARİHİN AYNASINDA İSTANBUL HAYATI', 'Tarihin Aynasında İstanbul Hayatı'],
  ["BEYOĞLU'NDA BÜYÜLÜ GECELER", "Beyoğlu'nda Büyülü Geceler"],
  ["GÖZTEPE'DE BİR KÖŞKÜ VURDULAR", "Göztepe'de Bir Köşkü Vurdular"],
  ['DEVRİM ERBİL ŞİİRSEL SOYUTLAMALARLA İSTANBUL', 'Devrim Erbil Şiirsel Soyutlamalarla İstanbul'],
  ['KONSTANTİNOPOLİS / İSTANBUL İMPARATORLUK BAŞKENTİNDE MEKÂNIN VE İMGENİN YENİDEN İNŞASI', 'Konstantinopolis / İstanbul İmparatorluk Başkentinde Mekânın ve İmgenin Yeniden İnşası'],
  ['İSTANBUL HAVACILIK MÜZESİ', 'İstanbul Havacılık Müzesi'],
  ['MEŞHUR YENİKAPI CİNAYETİ', 'Meşhur Yenikapı Cinayeti'],
  ["İSTANBUL'UN TARİHİ YAPILARINDAKİ MİTLER VE HAYALET ÖYKÜLERİ", "İstanbul'un Tarihi Yapılarındaki Mitler ve Hayalet Öyküleri"],
  ['XIX. YÜZYILDA İSTANBUL', 'XIX. Yüzyılda İstanbul'],
  ['II. ABDÜLHAMİD DÖNEMİ', 'II. Abdülhamid Dönemi'],
  ['TOPKAPI SARAYI MÜZESİ CİLT I', 'Topkapı Sarayı Müzesi Cilt I'],
  ['İSTANBULUM 38', 'İstanbulum 38'],
  ['İBB KÜLTÜR A.Ş.', 'İBB Kültür A.Ş.'],
  ['YKY İLE BİR GEZİ', 'YKY ile Bir Gezi'],
  ['T.C. KÜLTÜR BAKANLIĞI', 'T.C. Kültür Bakanlığı'],
  ['KÜLTÜR,SANAT VE EDEBİYAT', 'Kültür,Sanat ve Edebiyat'],
  ['M.ORHAN BAYRAK', 'M.Orhan Bayrak'],
  ['VE BİR DE BOĞAZ', 'Ve Bir de Boğaz'],
  ['EVLİYA ÇELEBİ SEYAHATNÂMESİ', 'Evliya Çelebi Seyahatnâmesi'],
  ['HÜMÂYUNU', 'Hümâyunu'],
  ['KASR-I HÜMAYUN', 'Kasr-ı Hümayun'],
  ['1.KİTAP', '1.Kitap'],
  ['ÇELİK GÜLERSOY', 'Çelik Gülersoy'],
  ['HALÛK Y. ŞEHSUVAROĞLU', 'Halûk Y. Şehsuvaroğlu'],
  ['İLBER ORTAYLI', 'İlber Ortaylı'],
  ['M. ÂKİF AYDIN - COŞKUN YILMAZ', 'M. Âkif Aydın - Coşkun Yılmaz'],
  ['YAPI KREDİ YAYINLARI', 'Yapı Kredi Yayınları'],
  ['TÜRKİYE İŞ BANKASI KÜLTÜR YAYINLARI', 'Türkiye İş Bankası Kültür Yayınları'],
  ['İLETİŞİM YAYINLARI', 'İletişim Yayınları'],
  ['TARİH VAKFI', 'Tarih Vakfı'],
  ['DOĞAN KİTAP', 'Doğan Kitap'],
  ['İSTANBUL TİCARET ODASI', 'İstanbul Ticaret Odası'],
  ['GALATA (PERA) ANILARI', 'Galata (Pera) Anıları'],
];

describe('formatTitle', () => {
  it.each(CASES)('%s', (input, expected) => {
    expect(formatTitle(input)).toBe(expected);
  });
  it('elle düzgün yazılmış metne dokunmaz', () => {
    expect(formatTitle('Boğaziçi Yalıları')).toBe('Boğaziçi Yalıları');
    expect(formatTitle('örnek kayıt')).toBe('örnek kayıt');
  });
  it('özgün yazım seçeneği', () => {
    expect(formatTitle('İSTANBUL', true)).toBe('İSTANBUL');
  });
  it('kollektif', () => {
    expect(isCollective('KOLLEKTİF')).toBe(true);
    expect(isCollective('KOLEKTİF')).toBe(true);
    expect(isCollective('ORHAN PAMUK')).toBe(false);
  });
});

describe('para', () => {
  it('biçimlendirme ve çözümleme', () => {
    expect(formatMoney(1162.5).replace(/\s/g, ' ')).toMatch(/₺1\.162,5/);
    expect(parseMoney('1.250,50')).toBe(1250.5);
    expect(parseMoney('1250.5')).toBe(1250.5);
    expect(parseMoney('')).toBeNull();
  });
});

describe('yabancı adlar (BÜYÜK harfle yazılmış)', () => {
  it.each([
    ['PHILIP MANSEL', 'Philip Mansel'],
    ['EDMONDO DE AMICIS', 'Edmondo de Amicis'],
    ['CYRIL MANGO', 'Cyril Mango'],
    ['PIERRE LOTI', 'Pierre Loti'],
    ['WOLFGANG MÜLLER-WIENER', 'Wolfgang Müller-Wiener'],
    ['İLBER ORTAYLI', 'İlber Ortaylı'],
    ['AHMET HAMDİ TANPINAR', 'Ahmet Hamdi Tanpınar'],
  ])('ad: %s', (input, expected) => expect(formatName(input)).toBe(expected));
  it.each([
    ['BYZANTIUM', 'Byzantium'],
    ['CONSTANTINOPLE', 'Constantinople'],
    ['THE CITY OF CONSTANTINOPLE', 'The City of Constantinople'],
    ['XIX. YÜZYILDA İSTANBUL', 'XIX. Yüzyılda İstanbul'],
    ['YILDIZ SARAYI', 'Yıldız Sarayı'],
    ['BEYAZIT MEYDANI', 'Beyazıt Meydanı'],
    ['KASR-I HÜMAYUN', 'Kasr-ı Hümayun'],
  ])('başlık: %s', (input, expected) => expect(formatTitle(input)).toBe(expected));
});
