'use client';
// Kitap metinlerinin görüntülenmesi (PRODUCT.md §7) ve eşleşme vurgusu (DESIGN.md §8.5).
import { Fragment } from 'react';
import { formatName, formatTitle, isCollective } from '@/lib/format/title';
import { highlight } from '@/lib/search/highlight';
import { useSettings } from '@/lib/settings';

export function useDisplay() {
  const { originalSpelling } = useSettings();
  return {
    title: (s: string) => formatTitle(s, originalSpelling),
    name: (s: string) => formatName(s, originalSpelling),
  };
}

export function Highlighted({ text, terms }: { text: string; terms?: string[] }) {
  if (!terms?.length) return <>{text}</>;
  return (
    <>
      {highlight(text, terms).map((s, i) => (s.match ? <mark key={i}>{s.text}</mark> : <Fragment key={i}>{s.text}</Fragment>))}
    </>
  );
}

export function TitleText({ title, terms }: { title: string; terms?: string[] }) {
  const d = useDisplay();
  return <Highlighted text={d.title(title)} terms={terms} />;
}

export function AuthorText({ author, terms }: { author: string; terms?: string[] }) {
  const d = useDisplay();
  if (!author) return <span className="text-muted">Yazar bilinmiyor</span>;
  const txt = d.name(author);
  if (isCollective(author)) return <span className="opacity-70">{txt}</span>;
  return <Highlighted text={txt} terms={terms} />;
}
