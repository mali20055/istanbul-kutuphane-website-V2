'use client';
// Dışa aktarma (PRODUCT.md §5.8): CSV (UTF-8 BOM, Excel'de Türkçe karakter bozulmaz) ve JSON.
import type { Book } from '@/lib/books/schema';
import { collectionName } from '@/lib/books/collections';
import type { Shelf } from '@/lib/shelves/schema';

const COLS: [string, (b: Book, shelf: (id: string) => string) => string | number | null][] = [
  ['Kayıt no', (b) => b.id],
  ['Koleksiyon', (b) => collectionName(b.collection)],
  ['Kitap adı', (b) => b.title],
  ['Yazar', (b) => b.author],
  ['Yayınevi', (b) => b.publisher],
  ['Yıl', (b) => b.year],
  ['Sayfa', (b) => b.pages],
  ['Ebat', (b) => b.size],
  ['Alış fiyatı', (b) => b.price],
  ['Güncel değer', (b) => b.currentValue],
  ['Raf', (b, shelf) => shelf(b.location)],
  ['Etiketler', (b) => b.tags.join('; ')],
  ['Konular', (b) => b.topics.join('; ')],
  ['Açıklama', (b) => b.description],
  ['Kapak', (b) => b.imageUrl],
  ['Eklenme', (b) => (b.createdAt ? new Date(b.createdAt).toISOString() : '')],
];

function cell(v: string | number | null) {
  if (v == null) return '';
  if (typeof v === 'number') return String(v).replace('.', ',');
  return /[";\n\r]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v;
}

export function toCsv(books: Book[], shelves: Map<string, Shelf>) {
  const shelf = (id: string) => shelves.get(id)?.code ?? '';
  // Türkçe Excel ayırıcısı noktalı virgül.
  const lines = [COLS.map((c) => c[0]).join(';'), ...books.map((b) => COLS.map(([, f]) => cell(f(b, shelf))).join(';'))];
  return '﻿' + lines.join('\r\n');
}

export function toJson(books: Book[]) {
  return JSON.stringify(
    books.map((b) => ({
      id: b.id,
      collection: b.collection,
      title: b.title,
      author: b.author,
      publisher: b.publisher,
      year: b.year,
      pages: b.pages,
      size: b.size,
      price: b.price,
      current_value: b.currentValue,
      location: b.location,
      tags: b.tags,
      categories: b.topics,
      description: b.description,
      imageUrl: b.imageUrl,
      createdAt: b.createdAt ? new Date(b.createdAt).toISOString() : null,
    })),
    null,
    2,
  );
}

export function download(name: string, content: string, type: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function stamp() {
  return new Date().toISOString().slice(0, 10);
}
