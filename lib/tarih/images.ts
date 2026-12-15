// ÜRETİLDİ: scripts/tarih/images.mjs (elle değiştirmeyin; künyeler scripts/tarih/images.src.json'da)
export interface FilmImage {
  id: string;
  file: string;
  by: string;
  year: string;
  lic: string;
  alt: string;
  w: number;
  h: number;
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
    "w": 1280,
    "h": 797,
    "th": "G+gJFIJ6eIevh4edh4h0QAJlAw=="
  },
  "ayakizleri": {
    "id": "ayakizleri",
    "file": "Ayak izleri.JPG",
    "by": "Ail Subway",
    "year": "2013",
    "lic": "CC BY 3.0",
    "alt": "Yenikapı kazısından Neolitik ayak izleri, kil üzerinde",
    "w": 1280,
    "h": 960,
    "th": "XRgOFYJpaHeQiHd0eHh3eESSgEUI"
  },
  "sikke": {
    "id": "sikke",
    "file": "Byzantion - 416-357 BC - silver half siglos - bull on dolphin - incusum - München SMS.jpg",
    "by": "ArchaiOptix (Münih Devlet Sikke Koleksiyonu)",
    "year": "MÖ 416–357 · fotoğraf 2017",
    "lic": "CC BY-SA 4.0",
    "alt": "Byzantion’un gümüş sikkesi: yunus üstünde duran boğa",
    "w": 1280,
    "h": 1280,
    "th": "HQgKFwL1qHidhXd9eIVZl2d4ViA5A5UB"
  },
  "darius": {
    "id": "darius",
    "file": "Darius crossing the Bosphorus.jpg",
    "by": "Jacob Abbott’un kitabından",
    "year": "1904",
    "lic": "Kamu malı",
    "alt": "Dareios’un ordusu gemi köprüsünden geçerken; kıyıda iki dikili taş (hayalî gravür)",
    "w": 1280,
    "h": 783,
    "th": "KAgKBIB4und/h3h9iHcAAAAAAA=="
  },
  "yilan1574": {
    "id": "yilan1574",
    "file": "Freshfield Album, Serpent Column (fol 6) (cropped).jpg",
    "by": "Adı bilinmeyen Alman ressam",
    "year": "1574",
    "lic": "Kamu malı",
    "alt": "Yılanlı Sütun, üç yılan başı yerindeyken",
    "w": 1280,
    "h": 2479,
    "th": "rQgKDAL3eHc4eHhniHcHiJ2AqA=="
  },
  "mozaik": {
    "id": "mozaik",
    "file": "Hagia Sophia Southwestern entrance mosaics 2.jpg",
    "by": "Ayasofya mozaiği · fotoğraf Myrabella",
    "year": "10. yüzyıl sonu · fotoğraf 2013",
    "lic": "Kamu malı · fotoğraf CC0",
    "alt": "Meryem ile çocuk İsa; bir yanda şehri sunan Konstantin, öbür yanda Ayasofya’yı sunan Justinianus",
    "w": 1280,
    "h": 820,
    "th": "3RgKDIJkephwdoeHiIV1f1L3Vw=="
  },
  "dikilitas": {
    "id": "dikilitas",
    "file": "The Obelisk of Theodosius, details of the base of the Obelisk of Thutmose III, Hippodrome, Istanbul (8370192180).jpg",
    "by": "Carole Raddato",
    "year": "2011",
    "lic": "CC BY-SA 2.0",
    "alt": "Dikilitaş’ın mermer kaidesinde imparator locası kabartması",
    "w": 1280,
    "h": 966,
    "th": "3/cFBYANS6hUnIp4a2qlffRQiwqG"
  },
  "surlar": {
    "id": "surlar",
    "file": "Theodosian Walls of Constantinople.jpg",
    "by": "Apaleutos25",
    "year": "2024",
    "lic": "CC BY-SA 4.0",
    "alt": "Theodosius surlarının kuleleri bugün",
    "w": 1280,
    "h": 853,
    "th": "YZYFZZRnh4ZXeXh8eAd3jJdwdAhI"
  },
  "fossati_ic": {
    "id": "fossati_ic",
    "file": "Vue générale de la grande nef, en regardant l'orient - Fossati Gaspard - 1852.jpg",
    "by": "Gaspare Fossati, taş baskı Louis Haghe",
    "year": "1852",
    "lic": "Kamu malı",
    "alt": "Ayasofya’nın içi: büyük kubbe ve ışık",
    "w": 1280,
    "h": 1781,
    "th": "EhkGFQLY+YWIiIe3eHxo6CiJgNEI"
  },
  "belisariuskule": {
    "id": "belisariuskule",
    "file": "Fotoosmanlıkule.jpg",
    "by": "Nicolas de Fer",
    "year": "1705",
    "lic": "Kamu malı",
    "alt": "Nicolas de Fer’in Konstantinopolis ve Boğaz görünümü; Marmara kıyısının önünde denizde bir kule",
    "w": 1280,
    "h": 922,
    "th": "4hgGBYCaiYh5h3dpZ8h5kJeEf/jp"
  },
  "rumatesi": {
    "id": "rumatesi",
    "file": "Greekfire-madridskylitzes1.jpg",
    "by": "Madrid Skylitzes yazması",
    "year": "12. yüzyıl",
    "lic": "Kamu malı",
    "alt": "Bir Bizans gemisi düşman gemisine Rum ateşi püskürtüyor",
    "w": 1280,
    "h": 656,
    "th": "6hgKDIJauYePhoZ/iIDHenCYBw=="
  },
  "runler": {
    "id": "runler",
    "file": "Runen Hagia Sophia.JPG",
    "by": "Hermann Junghans",
    "year": "2014",
    "lic": "CC BY-SA 3.0",
    "alt": "Ayasofya galerisinde mermere kazınmış run harfleri",
    "w": 1280,
    "h": 454,
    "th": "4fcFCoCQeoaXd6h3N5859Io="
  },
  "delacroix": {
    "id": "delacroix",
    "file": "Eugène Delacroix - Prise de Constantinople par les croisés (12 avril 1204).jpg",
    "by": "Eugène Delacroix",
    "year": "1840",
    "lic": "Kamu malı",
    "alt": "Atlı Haçlılar yıkılmış şehirde, önlerinde yakaran halk (romantik tablo)",
    "w": 1280,
    "h": 1048,
    "th": "0hgGDoBGVWpfRIqOhLhJhXeILJDHA3g="
  },
  "deesis": {
    "id": "deesis",
    "file": "Deesis mosaic Hagia Sophia.jpg",
    "by": "Ayasofya mozaiği · fotoğraf Myrabella",
    "year": "1261 sonrası · fotoğraf 2012",
    "lic": "Kamu malı · fotoğraf CC0",
    "alt": "Deesis mozaiği: ortada İsa, yanlarda Meryem ve Vaftizci Yahya",
    "w": 1280,
    "h": 745,
    "th": "phgKHIIGJIWgeIh5iHaVf3j6lg=="
  },
  "tavernier": {
    "id": "tavernier",
    "file": "Le siège de Constantinople (1453) by Jean Le Tavernier after 1455.jpg",
    "by": "Jean Le Tavernier",
    "year": "1455 sonrası",
    "lic": "Kamu malı",
    "alt": "1453 kuşatması minyatürü: surlar, toplar ve Haliç’teki gemiler",
    "w": 1280,
    "h": 1891,
    "th": "HfgJDQKGhm+Hp4lZiIZoZplAmAeX"
  },
  "zonaro_gemiler": {
    "id": "zonaro_gemiler",
    "file": "Kusatma Zonaro.jpg",
    "by": "Fausto Zonaro",
    "year": "1903",
    "lic": "Kamu malı",
    "alt": "Gemilerin kızaklarla karadan Haliç’e indirilmesi (tablo)",
    "w": 1280,
    "h": 925,
    "th": "4RgWHYZoiHiPeIdqh2h3eHeAYggH"
  },
  "zonaro_giris": {
    "id": "zonaro_giris",
    "file": "Zonaro GatesofConst.jpg",
    "by": "Fausto Zonaro",
    "year": "1903",
    "lic": "Kamu malı",
    "alt": "II. Mehmed atı üzerinde şehrin kapısından giriyor (tablo)",
    "w": 1280,
    "h": 1735,
    "th": "3igKFQJ3h492Vng4iGV5h6iPyXBG"
  },
  "leonardo": {
    "id": "leonardo",
    "file": "Leonardo Bridge.jpg",
    "by": "Leonardo da Vinci",
    "year": "1502",
    "lic": "Kamu malı",
    "alt": "Leonardo’nun Haliç için çizdiği tek kemerli köprü taslağı",
    "w": 1280,
    "h": 870,
    "th": "NxkCBYCS94qnd4mtZ4R6jWB3+0iI"
  },
  "schedel": {
    "id": "schedel",
    "file": "Schedel konstantinopel.jpg",
    "by": "Hartmann Schedel, Nürnberg Kroniği",
    "year": "1493",
    "lic": "Kamu malı",
    "alt": "Nürnberg Kroniği’nde surlarla çevrili Konstantinopolis gravürü",
    "w": 1280,
    "h": 2080,
    "th": "KvkFBALox3j4Z4O4mNdQbIvn9g=="
  },
  "lokman_sinan": {
    "id": "lokman_sinan",
    "file": "Lokman 1579 detail showing Sinan (cropped).jpg",
    "by": "Nakkaş Osman",
    "year": "1579 civarı",
    "lic": "Kamu malı",
    "alt": "Sarıklı, ak sakallı Mimar Sinan, minyatürden ayrıntı",
    "w": 1280,
    "h": 2180,
    "th": "awgODAJ19mpKh2Z3eXdDUKQBdA=="
  },
  "taqi": {
    "id": "taqi",
    "file": "Taqi al din.jpg",
    "by": "Şehinşahnâme",
    "year": "1581 civarı",
    "lic": "Kamu malı",
    "alt": "Takiyüddin ve gökbilimciler rasathanede, aletlerle (minyatür)",
    "w": 1280,
    "h": 1866,
    "th": "5jgGDQJ5doR3+Heod4B3uNBUDVnF"
  },
  "surname22b": {
    "id": "surname22b",
    "file": "Surname 22b.jpg",
    "by": "Levnî, Surnâme-i Vehbî",
    "year": "1720",
    "lic": "Kamu malı",
    "alt": "Lale Devri şenliği: alaylar ve seyirciler (minyatür)",
    "w": 1280,
    "h": 2030,
    "th": "aUoKFAJwe4mXeYiHiZewiviKZg=="
  },
  "abdullah_kopru": {
    "id": "abdullah_kopru",
    "file": "Bridge and Galata Area, Istanbul, Turkey by Abdullah Frères, ca. 1880-1893 (LOC).jpg",
    "by": "Abdullah Frères (Library of Congress)",
    "year": "1880–1893",
    "lic": "Kamu malı",
    "alt": "Galata Köprüsü ve arkasında Galata, eski fotoğraf",
    "w": 1280,
    "h": 1038,
    "th": "IQgSBoB5iId/d3driHd4h4iGAAAAAAA="
  },
  "yenicami1895": {
    "id": "yenicami1895",
    "file": "Flickr - …trialsanderrors - Yeni Cami and Eminönü bazaar, Constantinople, Turkey, ca. 1895.jpg",
    "by": "Photoglob, fotokrom",
    "year": "1895 civarı",
    "lic": "Kamu malı",
    "alt": "Yeni Cami ve Eminönü çarşısı, renklendirilmiş fotoğraf",
    "w": 1280,
    "h": 933,
    "th": "IikWDYKXiIePiIeJh4d3h4aIcCUI"
  },
  "isgal": {
    "id": "isgal",
    "file": "Occupation of Constantinople 1.jpg",
    "by": "Fotoğrafçısı bilinmiyor",
    "year": "1918–1923",
    "lic": "Kamu malı",
    "alt": "İşgal yıllarında rıhtımda yabancı subaylar; arkada Galata",
    "w": 1280,
    "h": 845,
    "th": "IQgOBYBYhYhveXibiZd4hQAAAAAA"
  },
  "kurtulus": {
    "id": "kurtulus",
    "file": "Liberation of Istanbul on October 6, 1923.jpg",
    "by": "Fotoğrafçısı bilinmiyor",
    "year": "6 Ekim 1923",
    "lic": "Kamu malı",
    "alt": "Türk birlikleri kalabalık bir caddede yürüyor",
    "w": 1280,
    "h": 848,
    "th": "EQgKBYBoiIlvh4drh6d4in+QwvnV"
  },
  "panorama2014": {
    "id": "panorama2014",
    "file": "Istanbul panorama (16293921746).jpg",
    "by": "Juraj Patekar",
    "year": "2014",
    "lic": "CC BY 2.0",
    "alt": "Bugünkü İstanbul silüeti, kubbeler ve minareler",
    "w": 1280,
    "h": 714,
    "th": "5PcNLIh4d3ePh4eEd4Z3gHcIeA=="
  }
};
