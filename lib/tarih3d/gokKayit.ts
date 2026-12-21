// Üretildi: scripts/tarih3d/gok.mjs (astronomy-engine 2.1.19). Elle değiştirmeyin; betiği çalıştırın.
// Belgelenmiş gök olaylarının hesap kaydı (Faz 10, K-71). Saatler yerel ortalama güneş saati; yükseklikler
// geometrik (kırılmasız), azimut kuzeyden saat yönünde. ΔT saniye (Espenak ve Meeus 2006).

export type GokKaydi = {
  id: string;
  ad: string;
  tarih: string;
  /** Sahne anının Jülyen günü (UT). */
  jd: number;
  /** Sahne anının yerel güneş saati. */
  saat: number;
  gunes: { alt: number; az: number };
  ay: { alt: number; az: number; aydinlik: number; buyuyor: boolean };
  /** Ay'ın gölgeyle örtülen kesri (0–1) sahne anında. */
  tutulma: number;
  olaylar: readonly { ad: string; saat: number; ek?: string }[];
  deltaT: number;
  not: string;
};

export const GOK_HESAP = { kitaplik: 'astronomy-engine 2.1.19', gozlemci: { lat: 41.0086, lon: 28.9802 } } as const;

export const GOK_KAYITLARI: Record<string, GokKaydi> = {
  "tutulma-1453": {
    "id": "tutulma-1453",
    "ad": "Ay tutulmuş doğuyor",
    "tarih": "22 Mayıs 1453 (Jülyen; Gregoryen 31 Mayıs)",
    "jd": 2251908.23513,
    "saat": 19.575,
    "gunes": {
      "alt": -2.54,
      "az": 302.36
    },
    "ay": {
      "alt": 1.02,
      "az": 122.63,
      "aydinlik": 1,
      "buyuyor": false
    },
    "tutulma": 0.684,
    "olaylar": [
      {
        "ad": "Kısmi evrenin başı",
        "saat": 17.674
      },
      {
        "ad": "Tutulmanın en büyük anı",
        "saat": 19.164,
        "ek": "örtülme %77; Ay ufkun 2,8° altında"
      },
      {
        "ad": "Ay doğuşu",
        "saat": 19.375
      },
      {
        "ad": "Güneş batışı",
        "saat": 19.397
      },
      {
        "ad": "Kısmi evrenin sonu",
        "saat": 20.653
      }
    ],
    "deltaT": 251,
    "not": "Kısmi Ay tutulması. En büyük anında Ay İstanbul’da henüz doğmamıştı; tutulmuş hâlde doğdu."
  },
  "safak-1453": {
    "id": "safak-1453",
    "ad": "Son saldırının şafağı",
    "tarih": "29 Mayıs 1453 (Jülyen; Gregoryen 7 Haziran)",
    "jd": 2251914.58744,
    "saat": 4.031,
    "gunes": {
      "alt": -4.75,
      "az": 54.08
    },
    "ay": {
      "alt": 39.74,
      "az": 160.59,
      "aydinlik": 0.636,
      "buyuyor": false
    },
    "tutulma": 0,
    "olaylar": [
      {
        "ad": "Güneş doğuşu",
        "saat": 4.447
      }
    ],
    "deltaT": 251,
    "not": "Güneş doğmadan 25 dakika önce. Ay azalıyor (son dördünden sonra)."
  }
};
