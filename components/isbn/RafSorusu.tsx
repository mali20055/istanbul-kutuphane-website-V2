'use client';
// ISBN ve raf girişinin ilk adımı (K-58): “Raf bilgisi var mı?” Yok → yalnız ISBN (K-56, K-57). Var → hangi raf
// (raf yoksa 3D plana, “Raf ekle”). Son kullanılan kip “Kaldığın yerden” olarak öne çıkar.
import Link from 'next/link';
import { useMemo, useState, type ReactNode } from 'react';
import { ArrowRight, Barcode, History, Library } from 'lucide-react';
import { useBooks, useShelves } from '@/lib/books/store';
import { formatNumber } from '@/lib/format/number';
import { ButtonLink } from '@/components/ui/Button';
import { PageHead, WORDS } from '@/components/shell/PageHead';
import { LAST_MODE_KEY } from './mode';

function Choice({ href, icon, title, text }: { href: string; icon: ReactNode; title: string; text: ReactNode }) {
  return (
    <li>
      <Link
        href={href}
        className="group flex h-full min-h-[120px] items-start gap-4 rounded-l border border-line bg-raised/80 p-5 transition-colors hover:border-gold/70 focus-visible:border-gold active:bg-gold/8"
      >
        <span className="mt-0.5 grid h-11 w-11 shrink-0 place-items-center rounded-m border border-gold/40 text-gold">{icon}</span>
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-2 font-serif text-[21px] leading-snug font-medium text-ink">
            {title}
            <ArrowRight className="h-4.5 w-4.5 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-gold motion-reduce:transition-none" aria-hidden />
          </span>
          <span className="mt-1 block t-ui text-ink-2">{text}</span>
        </span>
      </Link>
    </li>
  );
}

export function RafSorusu() {
  const books = useBooks();
  const shelves = useShelves();
  const [last] = useState(() => {
    try {
      return localStorage.getItem(LAST_MODE_KEY);
    } catch {
      return null;
    }
  });
  const counts = useMemo(() => {
    const ids = new Set(shelves.map((s) => s.id));
    return { isbn: books.filter((b) => !!b.isbn).length, placed: books.filter((b) => ids.has(b.location)).length, total: books.length };
  }, [books, shelves]);
  const lastShelf = last && last !== 'yok' ? shelves.find((s) => s.id === last) : undefined;
  const resume = last === 'yok' ? { href: '/panel/isbn?raf=yok', label: 'rafsız giriş' } : lastShelf ? { href: `/panel/isbn?raf=${encodeURIComponent(lastShelf.id)}`, label: `${lastShelf.code} rafı` } : null;

  return (
    <>
      <PageHead
        id="isbn-giris"
        title="ISBN ve raf girişi"
        word={WORDS.sayim}
        plate="kasimpasa"
        inner="max-w-3xl px-4 md:px-6"
        lede="Barkodu okut ya da künyeyi çek, kitabı seç: ISBN kayda yazılır. Kitabın rafı belliyse raf ve sıra da birlikte yazılır."
      />
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-5 px-4 pb-12 md:px-6">
        <section aria-labelledby="raf-sorusu">
          <h2 id="raf-sorusu" className="font-display text-[26px] leading-tight font-semibold text-ink md:text-[30px]">
            Raf bilgisi var mı?
          </h2>
          <ul className="mt-4 grid gap-3 md:grid-cols-2">
            <Choice
              href="/panel/isbn?raf=yok"
              icon={<Barcode className="h-5 w-5" aria-hidden />}
              title="Yok, yalnız ISBN"
              text="Raflar henüz belli değil. Kayda yalnız ISBN yazılır; kitabın rafı ve sırası değişmez."
            />
            <Choice
              href="/panel/isbn?raf=sec"
              icon={<Library className="h-5 w-5" aria-hidden />}
              title="Var, rafı seçeceğim"
              text={
                shelves.length ? (
                  <>
                    Hangi raftasın? Rafı seç, kitapları soldan sağa okut: ISBN, raf ve sıra birlikte yazılır. Sistemde{' '}
                    <span className="tabular-nums">{formatNumber(shelves.length)}</span> raf var.
                  </>
                ) : (
                  'Sistemde henüz raf yok: önce 3D kütüphane planında rafları ekle.'
                )
              }
            />
          </ul>
        </section>

        {resume ? (
          <ButtonLink href={resume.href} variant="secondary" className="self-start" icon={<History className="h-4.5 w-4.5" aria-hidden />}>
            Kaldığın yerden: {resume.label}
          </ButtonLink>
        ) : null}

        {counts.total > 0 ? (
          <dl className="grid grid-cols-2 gap-3 rounded-l border border-line bg-raised/60 p-4 t-ui-s text-ink-2">
            <div>
              <dt>ISBN’i kayıtlı</dt>
              <dd className="mt-0.5 text-ink">
                <strong className="font-display text-[22px] tabular-nums">{formatNumber(counts.isbn)}</strong> / {formatNumber(counts.total)}
              </dd>
            </div>
            <div>
              <dt>Rafı belli</dt>
              <dd className="mt-0.5 text-ink">
                <strong className="font-display text-[22px] tabular-nums">{formatNumber(counts.placed)}</strong> / {formatNumber(counts.total)}
              </dd>
            </div>
          </dl>
        ) : null}
      </div>
    </>
  );
}
