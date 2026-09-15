export type Category =
  | 'Semt Tarihi'
  | 'Osmanlı Dönemi'
  | 'Bizans Dönemi'
  | 'Cumhuriyet Dönemi'
  | 'Mimari'
  | 'Sanat ve Müze'
  | 'Fotoğraf'
  | 'Anı-Hatırat'
  | 'Gastronomi'
  | 'Çarşı ve Ticaret'
  | 'Ulaşım'
  | 'Din ve Tasavvuf'
  | 'Azınlıklar'
  | 'Eğitim'
  | 'Kent Yaşamı'
  | 'Siyasi Tarih'
  | 'Seyahatname'
  | 'Gezi Rehberi'
  | 'Roman'
  | 'Çocuk Kitabı'
  | 'Akademik Yayın'
  | 'Genel';

export type CoverTheme =
  | 'walnut-leather'
  | 'deep-chestnut'
  | 'antique-amber'
  | 'ottoman-crimson'
  | 'byzantine-gold'
  | 'aged-parchment'
  | 'imperial-purple'
  | 'oxblood'
  | 'mosaic-teal'
  | 'deep-lapis';

export type ActivePage = 'home' | 'catalog' | 'detail' | 'map' | 'ai-search';

export type CoverMotif =
  | 'hagia-sophia'
  | 'byzantine-cross'
  | 'galata-tower'
  | 'golden-horn'
  | 'imperial-eagle'
  | 'imperial-seal'
  | 'mosaic-arch'
  | 'vintage-map'
  | 'tramway'
  | 'bosphorus-palace';

export interface Book {
  id: string;
  title: string;
  subtitle?: string;
  author: string;
  publisher: string;
  publishYear: number;
  categories: Category[];
  shelfLocation: string;
  shelfCode: string;
  callNumber: string;
  pageCount: number;
  isbn: string;
  language: string;
  description: string;
  excerpt?: string;
  coverTheme: CoverTheme;
  coverMotif: CoverMotif;
}
