'use client';
// Raf etiketleri: A4'e 3×7 (70×42 mm) karekodlu etiket. Karekod rafın KİMLİĞİNİ taşır (`kitaplik:raf:<id>`):
// raf kodu sonradan değişse bile etiket geçerli kalır. Yazdırırken yalnız etiket sayfası basılır.
import { useMemo } from 'react';
import { encode } from 'uqr';
import { Printer } from 'lucide-react';
import { useHalls, useShelves } from '@/lib/books/store';
import type { Shelf } from '@/lib/shelves/schema';
import { flatShelves } from '@/lib/shelves/single';
import { SHELF_QR_PREFIX } from '@/lib/sayim/scanner';
import { formatNumber } from '@/lib/format/number';
import { Button, ButtonLink } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { PageHead, WORDS } from '@/components/shell/PageHead';

function Qr({ value }: { value: string }) {
  const { data, size } = useMemo(() => encode(value, { ecc: 'M', border: 0 }), [value]);
  const path = useMemo(() => {
    let d = '';
    data.forEach((row, y) => row.forEach((on, x) => on && (d += `M${x} ${y}h1v1h-1z`)));
    return d;
  }, [data]);
  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="h-full w-full" shapeRendering="crispEdges" role="img" aria-label="Raf karekodu">
      <path d={path} fill="#000" />
    </svg>
  );
}

function Label({ shelf }: { shelf: Shelf }) {
  return (
    <div className="etiket flex items-center gap-[3mm] overflow-hidden rounded-[1.5mm] border border-[#c9b998] bg-white px-[3mm] py-[2.5mm] text-black">
      <div className="h-[30mm] w-[30mm] shrink-0">
        <Qr value={`${SHELF_QR_PREFIX}${shelf.id}`} />
      </div>
      <div className="min-w-0 flex-1">
        <p className="font-display text-[26pt] leading-none font-semibold lining-nums">{shelf.code}</p>
        {shelf.label && <p className="mt-[1mm] line-clamp-2 font-serif text-[8pt] leading-tight text-[#3d3324]">{shelf.label}</p>}
      </div>
    </div>
  );
}

export function Etiketler() {
  const halls = useHalls();
  const shelves = useShelves();
  // Tek salon (K-58): bütün raflar tek listede, etikette salon adı yok.
  const list = useMemo(() => flatShelves(halls, shelves), [halls, shelves]);

  return (
    <>
    <PageHead id="etiketler" title="Raf etiketleri" word={WORDS.sayim} plate="fatih" back={{ href: '/panel/isbn?raf=sec', label: 'ISBN ve raf girişi' }} inner="max-w-4xl px-4" className="etiket-gizle" lede="Her rafın kenarına bir etiket yapıştır. ISBN ve raf girişinde raf seçmek yerine karekodu okutursun; telefon o rafa geçer. A4 kâğıda 21 etiket (3×7, 70×42 mm) basılır." />
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-5 px-4 pb-12">

      {shelves.length === 0 ? (
        <EmptyState title="Henüz raf yok" action={<ButtonLink href="/panel/plan">Raf ekle</ButtonLink>}>Raflar 3D kütüphane planında oluşturulur.</EmptyState>
      ) : (
        <>
          <div className="etiket-gizle flex flex-wrap items-center gap-2">
            <span className="ml-auto t-ui-s text-ink-2">
              {formatNumber(list.length)} etiket · {formatNumber(Math.ceil(list.length / 21))} sayfa
            </span>
            <Button icon={<Printer className="h-4 w-4" aria-hidden />} onClick={() => window.print()} disabled={!list.length}>
              Yazdır
            </Button>
          </div>
          <div className="etiket-sayfa grid grid-cols-1 gap-3 rounded-l bg-[#f4efe4] p-4 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((s) => (
              <Label key={s.id} shelf={s} />
            ))}
          </div>
        </>
      )}
    </div>
    </>
  );
}
