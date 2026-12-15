// ÜRETİLDİ: scripts/tarih/images.mjs (elle değiştirmeyin; künyeler scripts/tarih/images.src.json'da)
export interface FilmImage {
  id: string;
  file: string;
  by: string;
  year: string;
  lic: string;
  alt: string;
  /** Commons'taki özgünün boyutu */
  ow: number;
  oh: number;
  /** Kırpma [x, y, genişlik, yükseklik] (oran) */
  crop?: number[];
  /** En büyük AVIF'in boyutu (özgünü aşmaz) */
  w: number;
  h: number;
  /** Var olan AVIF genişlikleri (public/tarih/img/<id>-<genişlik>.avif) */
  sizes: number[];
  /** thumbhash (base64): yüklenirken bulanık renkli ön izleme */
  th: string;
}

export const IMAGES: Record<string, FilmImage> = {
  "yarimburgaz": {
    "id": "yarimburgaz",
    "file": "YarımburgazCave (2).JPG",
    "by": "CeeGee",
    "year": "2015",
    "lic": "CC BY-SA 4.0",
    "alt": "Yarımburgaz Mağarası’nın kayalık girişi",
    "ow": 3554,
    "oh": 2212,
    "w": 2560,
    "h": 1593,
    "sizes": [
      640,
      1280,
      1920,
      2560
    ],
    "th": "G+gJFIJ6eIevh4edh4h0QAJlAw=="
  },
  "ayakizleri": {
    "id": "ayakizleri",
    "file": "Ayak izleri.JPG",
    "by": "Ail Subway",
    "year": "2013",
    "lic": "CC BY 3.0",
    "alt": "Yenikapı kazısından Neolitik ayak izleri, kil üzerinde",
    "ow": 1296,
    "oh": 972,
    "w": 1280,
    "h": 960,
    "sizes": [
      640,
      1280
    ],
    "th": "XRgOFYJpaHeQiHd0eHh3eESSgEUI"
  },
  "sikke": {
    "id": "sikke",
    "file": "Byzantion - 416-357 BC - silver half siglos - bull on dolphin - incusum - München SMS.jpg",
    "by": "ArchaiOptix (Münih Devlet Sikke Koleksiyonu)",
    "year": "MÖ 416–357 · fotoğraf 2017",
    "lic": "CC BY-SA 4.0",
    "alt": "Byzantion’un gümüş sikkesi: yunus üstünde duran boğa",
    "ow": 2922,
    "oh": 2922,
    "w": 1280,
    "h": 1280,
    "sizes": [
      640,
      1280
    ],
    "th": "HQgKFwL1qHidhXd9eIVZl2d4ViA5A5UB"
  },
  "darius": {
    "id": "darius",
    "file": "History of Darius the Great (1850) (14583393697).jpg",
    "by": "Jacob Abbott’un kitabından, gravür W. Roberts",
    "year": "1850",
    "lic": "Kamu malı",
    "alt": "Dareios’un ordusu gemi köprüsünden geçerken; kıyıda iki dikili taş (hayalî gravür)",
    "ow": 2416,
    "oh": 1490,
    "crop": [
      0.004,
      0.004,
      0.99,
      0.953
    ],
    "w": 1901,
    "h": 1128,
    "sizes": [
      640,
      1280,
      1901
    ],
    "th": "3ggOFIBmmXiPd3eHeHhoj7r4yA=="
  },
  "yilan1574": {
    "id": "yilan1574",
    "file": "Cambridge, Trinity College, ms. O.17.2 (6).jpg",
    "by": "Adı bilinmeyen Alman ressam",
    "year": "1574",
    "lic": "Kamu malı",
    "alt": "Yılanlı Sütun, üç yılan başı yerindeyken",
    "ow": 2978,
    "oh": 4743,
    "crop": [
      0.106,
      0,
      0.819,
      1
    ],
    "w": 1572,
    "h": 3058,
    "sizes": [
      640,
      1280,
      1572
    ],
    "th": "7fgJDAL3eHc3eHhniHcHeJyAqA=="
  },
  "mozaik": {
    "id": "mozaik",
    "file": "Hagia Sophia Southwestern entrance mosaics 2.jpg",
    "by": "Ayasofya mozaiği · fotoğraf Myrabella",
    "year": "10. yüzyıl sonu · fotoğraf 2013",
    "lic": "Kamu malı · fotoğraf CC0",
    "alt": "Meryem ile çocuk İsa; bir yanda şehri sunan Konstantin, öbür yanda Ayasofya’yı sunan Justinianus",
    "ow": 3132,
    "oh": 2007,
    "w": 1920,
    "h": 1230,
    "sizes": [
      640,
      1280,
      1920
    ],
    "th": "3RgKDIJkephwdoeHiIV1f1L3Vw=="
  },
  "dikilitas": {
    "id": "dikilitas",
    "file": "The Obelisk of Theodosius, details of the base of the Obelisk of Thutmose III, Hippodrome, Istanbul (8370192180).jpg",
    "by": "Carole Raddato",
    "year": "2011",
    "lic": "CC BY-SA 2.0",
    "alt": "Dikilitaş’ın mermer kaidesinde imparator locası kabartması",
    "ow": 3994,
    "oh": 3015,
    "w": 2560,
    "h": 1933,
    "sizes": [
      640,
      1280,
      1920,
      2560
    ],
    "th": "3/cFBYANS6hknIp4a2qlffRQiwqG"
  },
  "surlar": {
    "id": "surlar",
    "file": "Theodosian Walls of Constantinople.jpg",
    "by": "Apaleutos25",
    "year": "2024",
    "lic": "CC BY-SA 4.0",
    "alt": "Theodosius surlarının kuleleri bugün",
    "ow": 1620,
    "oh": 1080,
    "w": 1620,
    "h": 1080,
    "sizes": [
      640,
      1280,
      1620
    ],
    "th": "YZYFZZRnh4ZXeXh9eAd3i5dwdAhI"
  },
  "fossati_ic": {
    "id": "fossati_ic",
    "file": "Vue générale de la grande nef, en regardant l'orient - Fossati Gaspard - 1852.jpg",
    "by": "Gaspare Fossati, taş baskı Louis Haghe",
    "year": "1852",
    "lic": "Kamu malı",
    "alt": "Ayasofya’nın içi: büyük kubbe ve ışık",
    "ow": 1078,
    "oh": 1500,
    "w": 1078,
    "h": 1500,
    "sizes": [
      640,
      1078
    ],
    "th": "EhkGFQLY+YWIiIe3eHxo6CiJgNEI"
  },
  "belisariuskule": {
    "id": "belisariuskule",
    "file": "Fer - Veue de Constantinople.png",
    "by": "Nicolas de Fer, Les Forces de l’Europe",
    "year": "1696",
    "lic": "Kamu malı",
    "alt": "Nicolas de Fer’in Konstantinopolis ve Boğaz görünümü; solda, denizde “Belisarius Kulesi”",
    "ow": 1583,
    "oh": 1200,
    "w": 1280,
    "h": 970,
    "sizes": [
      640,
      1280
    ],
    "th": "qwgGBYCqeHd9hnhleKl4gEaQfpDb"
  },
  "rumatesi": {
    "id": "rumatesi",
    "file": "Greekfire-madridskylitzes1.jpg",
    "by": "Madrid Skylitzes yazması",
    "year": "12. yüzyıl",
    "lic": "Kamu malı",
    "alt": "Bir Bizans gemisi düşman gemisine Rum ateşi püskürtüyor",
    "ow": 3013,
    "oh": 1543,
    "w": 1920,
    "h": 983,
    "sizes": [
      640,
      1280,
      1920
    ],
    "th": "6hgKDIJauYePhoZ/iIDHenCYBw=="
  },
  "runler": {
    "id": "runler",
    "file": "Runen Hagia Sophia.JPG",
    "by": "Hermann Junghans",
    "year": "2014",
    "lic": "CC BY-SA 3.0",
    "alt": "Ayasofya galerisinde mermere kazınmış run harfleri",
    "ow": 4896,
    "oh": 1738,
    "w": 1920,
    "h": 682,
    "sizes": [
      640,
      1280,
      1920
    ],
    "th": "4fcJCoCQeoaWd6h3OJ859Ho="
  },
  "delacroix": {
    "id": "delacroix",
    "file": "Eugène Delacroix - Prise de Constantinople par les croisés (12 avril 1204).jpg",
    "by": "Eugène Delacroix",
    "year": "1840",
    "lic": "Kamu malı",
    "alt": "Atlı Haçlılar yıkılmış şehirde, önlerinde yakaran halk (romantik tablo)",
    "ow": 2223,
    "oh": 1820,
    "w": 1920,
    "h": 1572,
    "sizes": [
      640,
      1280,
      1920
    ],
    "th": "0hgGDoBGVWpfRIqOhbhJhXeILJDXA3g="
  },
  "deesis": {
    "id": "deesis",
    "file": "Deesis mosaic Hagia Sophia.jpg",
    "by": "Ayasofya mozaiği · fotoğraf Myrabella",
    "year": "1261 sonrası · fotoğraf 2012",
    "lic": "Kamu malı · fotoğraf CC0",
    "alt": "Deesis mozaiği: ortada İsa, yanlarda Meryem ve Vaftizci Yahya",
    "ow": 4176,
    "oh": 2429,
    "w": 1920,
    "h": 1117,
    "sizes": [
      640,
      1280,
      1920
    ],
    "th": "phgKHIIGJIWgeIh5iHaVf3f6hg=="
  },
  "tavernier": {
    "id": "tavernier",
    "file": "Le siège de Constantinople (1453) by Jean Le Tavernier after 1455.jpg",
    "by": "Jean Le Tavernier",
    "year": "1455 sonrası",
    "lic": "Kamu malı",
    "alt": "1453 kuşatması minyatürü: surlar, toplar ve Haliç’teki gemiler",
    "ow": 1210,
    "oh": 1788,
    "w": 1210,
    "h": 1788,
    "sizes": [
      640,
      1210
    ],
    "th": "HfgJDQKGhm+Hp4lZiIZoZplAmAeX"
  },
  "zonaro_gemiler": {
    "id": "zonaro_gemiler",
    "file": "Fausto Zonaro - Konstantinopolun mühasirəsi zamanı Sultan Məhmədin gəmilərin qurudan daşınılmasına nəzarəti, 1908.jpg",
    "by": "Fausto Zonaro · fotoğraf Sefer azeri",
    "year": "1908",
    "lic": "Kamu malı · fotoğraf CC BY-SA 4.0",
    "alt": "Gemilerin kızaklarla karadan Haliç’e indirilmesi (tablo)",
    "ow": 2148,
    "oh": 1546,
    "w": 1920,
    "h": 1382,
    "sizes": [
      640,
      1280,
      1920
    ],
    "th": "2SgSHYRpiHifeHdqh2h3d2eQcycH"
  },
  "zonaro_giris": {
    "id": "zonaro_giris",
    "file": "Zonaro GatesofConst.jpg",
    "by": "Fausto Zonaro",
    "year": "1903",
    "lic": "Kamu malı",
    "alt": "II. Mehmed atı üzerinde şehrin kapısından giriyor (tablo)",
    "ow": 903,
    "oh": 1224,
    "w": 903,
    "h": 1224,
    "sizes": [
      640,
      903
    ],
    "th": "3igKFQJ3h492Vng4iGV5h6iPyXBG"
  },
  "leonardo": {
    "id": "leonardo",
    "file": "Leonardo Bridge.jpg",
    "by": "Leonardo da Vinci",
    "year": "1502",
    "lic": "Kamu malı",
    "alt": "Leonardo’nun Haliç için çizdiği tek kemerli köprü taslağı",
    "ow": 786,
    "oh": 534,
    "w": 786,
    "h": 534,
    "sizes": [
      640,
      786
    ],
    "th": "NxkCBYCS94qnd4mtZ4R6jWB3+0iI"
  },
  "schedel": {
    "id": "schedel",
    "file": "Schedel konstantinopel.jpg",
    "by": "Hartmann Schedel, Nürnberg Kroniği",
    "year": "1493",
    "lic": "Kamu malı",
    "alt": "Nürnberg Kroniği’nde surlarla çevrili Konstantinopolis gravürü",
    "ow": 1000,
    "oh": 1625,
    "w": 1000,
    "h": 1625,
    "sizes": [
      640,
      1000
    ],
    "th": "KvkFBALox3j4Z4O4mNdQbIvn9g=="
  },
  "lokman_sinan": {
    "id": "lokman_sinan",
    "file": "The Funeral Procession of Suleyman the Magnificent (CBL T 413, f. 115b).jpg",
    "by": "Nakkaş Osman atölyesi · Chester Beatty Kütüphanesi",
    "year": "1579",
    "lic": "Kamu malı",
    "alt": "Ölçü çubuğuyla duran ak sakallı Mimar Sinan; yanında tahta taşıyan bir işçi (minyatür)",
    "ow": 4040,
    "oh": 5831,
    "crop": [
      0.039,
      0.409,
      0.165,
      0.124
    ],
    "w": 634,
    "h": 687,
    "sizes": [
      634
    ],
    "th": "YfgFFgJzdvmLeHeYeFeGZXd5lLmfTvc="
  },
  "taqi": {
    "id": "taqi",
    "file": "Taqi al din.jpg",
    "by": "Şehinşahnâme",
    "year": "1581 civarı",
    "lic": "Kamu malı",
    "alt": "Takiyüddin ve gökbilimciler rasathanede, aletlerle (minyatür)",
    "ow": 1348,
    "oh": 1965,
    "w": 1280,
    "h": 1866,
    "sizes": [
      640,
      1280
    ],
    "th": "5jgGDQJ5doR3+Heod4B3uNBUDVnF"
  },
  "surname22b": {
    "id": "surname22b",
    "file": "Surname 22b.jpg",
    "by": "Levnî, Surnâme-i Vehbî",
    "year": "1720",
    "lic": "Kamu malı",
    "alt": "Lale Devri şenliği: alaylar ve seyirciler (minyatür)",
    "ow": 435,
    "oh": 690,
    "w": 435,
    "h": 690,
    "sizes": [
      435
    ],
    "th": "aUoKFAJwe4mXeYiHiZewiviKZg=="
  },
  "abdullah_kopru": {
    "id": "abdullah_kopru",
    "file": "Bridge and Galata Area, Istanbul, Turkey by Abdullah Frères, ca. 1880-1893 (LOC).jpg",
    "by": "Abdullah Frères (Library of Congress)",
    "year": "1880–1893",
    "lic": "Kamu malı",
    "alt": "Galata Köprüsü ve arkasında Galata, eski fotoğraf",
    "ow": 967,
    "oh": 784,
    "w": 967,
    "h": 784,
    "sizes": [
      640,
      967
    ],
    "th": "IQgSBoB5iId/d3driHd4h4iGAAAAAAA="
  },
  "yenicami1895": {
    "id": "yenicami1895",
    "file": "Flickr - …trialsanderrors - Yeni Cami and Eminönü bazaar, Constantinople, Turkey, ca. 1895.jpg",
    "by": "Photoglob, fotokrom",
    "year": "1895 civarı",
    "lic": "Kamu malı",
    "alt": "Yeni Cami ve Eminönü çarşısı, renklendirilmiş fotoğraf",
    "ow": 3512,
    "oh": 2560,
    "w": 1920,
    "h": 1400,
    "sizes": [
      640,
      1280,
      1920
    ],
    "th": "IikWDYKXiIePiIeJh4d3h4aIcDUI"
  },
  "isgal": {
    "id": "isgal",
    "file": "Occupation of Constantinople 1.jpg",
    "by": "Fotoğrafçısı bilinmiyor",
    "year": "1918–1923",
    "lic": "Kamu malı",
    "alt": "İşgal yıllarında rıhtımda yabancı subaylar; arkada Galata",
    "ow": 500,
    "oh": 330,
    "w": 500,
    "h": 330,
    "sizes": [
      500
    ],
    "th": "IQgOBYBYhYhveXibiZd4hQAAAAAA"
  },
  "kurtulus": {
    "id": "kurtulus",
    "file": "Liberation of Istanbul on October 6, 1923.jpg",
    "by": "Fotoğrafçısı bilinmiyor",
    "year": "6 Ekim 1923",
    "lic": "Kamu malı",
    "alt": "Türk birlikleri kalabalık bir caddede yürüyor",
    "ow": 1200,
    "oh": 795,
    "w": 1200,
    "h": 795,
    "sizes": [
      640,
      1200
    ],
    "th": "EQgKBYBoiIlvh4drh6d4in+QwvnV"
  },
  "panorama2014": {
    "id": "panorama2014",
    "file": "Istanbul panorama (16293921746).jpg",
    "by": "Juraj Patekar",
    "year": "2014",
    "lic": "CC BY 2.0",
    "alt": "Bugünkü İstanbul silüeti, kubbeler ve minareler",
    "ow": 7461,
    "oh": 4162,
    "w": 1920,
    "h": 1071,
    "sizes": [
      640,
      1280,
      1920
    ],
    "th": "5PcNLIh4d3ePh4eFd4Z3gHcIeA=="
  }
};
