// Motorun adresindeki numara, yayın paketindeki arazi kimliğidir.
export const SEHIRLER = [
  { id: 1, yil: 'MÖ 340', ad: 'Byzantion', bolum: 'klasik', yer: 'Liman yolu', metin: 'Rıhtımdaki amforaların arasından depolara, oradan surların ardındaki küçük şehre çık.' },
  { id: 2, yil: 'MS 330', ad: 'Nova Roma', bolum: 'nova-roma', yer: 'Mese Caddesi', metin: 'Revakların gölgesinde ilerle. Konstantin Sütunu’nun çevresinde yeni başkentin kuruluşuna tanık ol.' },
  { id: 3, yil: '1453', ad: 'Konstantinopolis', bolum: 'fetih', yer: 'Ayasofya', metin: 'Ayasofya’nın avlusundan dar sokaklara geç. Havalanıp kara surlarını ve Haliç’i takip et.' },
  { id: 4, yil: '1890', ad: 'Dersaadet', bolum: 'modern', yer: 'Haliç yokuşları', metin: 'Ahşap evler ve dükkânlar arasından kıyıya in. Haritadan Kapalıçarşı’ya geçip bedestenleri dolaş.' },
  { id: 5, yil: '2026', ad: 'İstanbul', bolum: 'cumhuriyet', yer: 'Bugünün maketi', metin: 'Şehri yukarıdan incele, haritada bir yapı seç. Zaman çizgisini geri sararak İstanbul’un değişimini izle.' },
] as const;

export const SEHIR_KOK = '/sehir/v12';
// Atıflar ve arazi arşivi V12 kamu paketinde kalır.
export const geziAdresi = (id: number) => `/sehir/v13/peninsula/index.html?donem=${id}#${id}`;
