'use client';
// Sayfa başlığı (K-36): ana sayfa açılışının dilini her sayfaya taşır.
//   • Arka planda Melchior Lorichs'in 1559 İstanbul panoramasından o sayfaya uyan bir parça (kamu malı),
//     altın çizgi maskesi; fareyle gezen kandil ışığı (dokunmatikte durağan).
//   • Sayfanın adı eski dillerde: tıpkı açılıştaki εἰς τὴν Πόλιν gibi, yazılışı, okunuşu ve anlamıyla.
//   • Roma yazıtı harfli (Cinzel) varak altın başlık; oturumda bir kez üstünden ışık geçer.
// Görünümün tek "imza" anı budur (CLAUDE.md §5): sayfanın geri kalanı sade kalır.
import Link from 'next/link';
import { useMemo, useRef, type CSSProperties, type ReactNode } from 'react';
import { ArrowLeft } from 'lucide-react';
import { useCeremony, useFinePointer, useReducedMotion } from '@/lib/motion';
import { plateFiles, useLamp, usePlate, VAVASSORE, type PlateFiles } from '@/lib/plate';
import { cn } from '@/lib/utils';

export type OldWord = { text: string; lang: 'grc' | 'ota'; translit: string; gloss: string };

/** Sayfa adlarının eski dillerdeki karşılıkları (Osmanlıca: Arap harfli; Yunanca: çok aksanlı). */
export const WORDS = {
  envanter: { text: 'κατάλογος', lang: 'grc', translit: 'katálogos', gloss: 'sayılıp yazılmış liste' },
  katip: { text: 'كاتب', lang: 'ota', translit: 'kâtib', gloss: 'yazan, yazıcı' },
  kutuphane: { text: 'كتبخانه', lang: 'ota', translit: 'kütübhâne', gloss: 'kitaplar evi' },
  panel: { text: 'ديوان', lang: 'ota', translit: 'dîvân', gloss: 'kurul; defter' },
  sayim: { text: 'تحرير', lang: 'ota', translit: 'tahrîr', gloss: 'yazım; sayım defteri' },
  ekle: { text: 'قيد', lang: 'ota', translit: 'kayd', gloss: 'deftere geçirme' },
  duzenle: { text: 'تصحيح', lang: 'ota', translit: 'tashîh', gloss: 'düzeltme' },
  plan: { text: 'نقشه', lang: 'ota', translit: 'nakşe', gloss: 'çizim, plan, harita' },
  ayarlar: { text: 'تنظيمات', lang: 'ota', translit: 'tanzîmât', gloss: 'düzenlemeler' },
  sahaf: { text: 'صحاف', lang: 'ota', translit: 'sahhâf', gloss: 'eski kitap satan' },
  aranan: { text: 'مطلوب', lang: 'ota', translit: 'matlûb', gloss: 'istenen, aranan' },
  veri: { text: 'تفتيش', lang: 'ota', translit: 'teftîş', gloss: 'denetleme, yoklama' },
  istatistik: { text: 'احصائيات', lang: 'ota', translit: 'ihsâiyyât', gloss: 'sayımlar; istatistik' },
  yontem: { text: 'ἱστορία', lang: 'grc', translit: 'historía', gloss: 'soruşturarak öğrenme' },
} as const satisfies Record<string, OldWord>;

/** Levhalar: Lorichs 1559 parçaları (scripts/make-plate.mjs) ve Vavassore planı. pos: mask-position. */
const LORICHS = 'Melchior Lorichs, 1559';
export const PLATES = {
  ayasofya: { caption: 'Ayasofya ve kadırgalar', credit: LORICHS, pos: '12% 40%' },
  halic: { caption: 'Haliç kıyısı', credit: LORICHS, pos: '60% 52%' },
  suleymaniye: { caption: 'Süleymaniye', credit: LORICHS, pos: '50% 46%' },
  sarayburnu: { caption: 'Sarayburnu ve Topkapı Sarayı', credit: LORICHS, pos: '40% 40%' },
  kasimpasa: { caption: 'Haliç ve Kasımpaşa', credit: LORICHS, pos: '30% 55%' },
  fatih: { caption: 'Fatih Camii ve Bozdoğan Kemeri', credit: LORICHS, pos: '40% 35%' },
  vavassore: { caption: 'Konstantinopolis planı', credit: 'Giovanni Andrea Vavassore, ≈1535', pos: 'center 42%' },
} as const;
export type PlateName = keyof typeof PLATES;

type Props = {
  /** Oturumda bir kez oynayan törenin anahtarı (sayfa başına) */
  id: string;
  title: string;
  word?: OldWord;
  plate?: PlateName;
  lede?: ReactNode;
  /** Başlığın sağında (masaüstü) ya da altında (telefon) duran düğmeler */
  actions?: ReactNode;
  back?: { href: string; label: string };
  size?: 'tall' | 'compact';
  /** İçerik kabının genişliği: sayfanın kendi kabıyla hizalansın */
  inner?: string;
  children?: ReactNode;
  className?: string;
};

export function PageHead({ id, title, word, plate, lede, actions, back, size = 'compact', inner = 'max-w-[1440px] px-4 md:px-6 xl:px-10', children, className }: Props) {
  const root = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const fine = useFinePointer();
  const ceremony = useCeremony(`baslik:${id}`);
  const play = ceremony && !reduce;
  const files = useMemo<PlateFiles | null>(() => (plate ? (plate === 'vavassore' ? VAVASSORE : plateFiles(plate)) : null), [plate]);
  usePlate(root, files);
  useLamp(root, fine && !reduce);
  const p = plate ? PLATES[plate] : null;
  const upper = title.toLocaleUpperCase('tr-TR');

  return (
    <header
      ref={root}
      className={cn('page-head', className)}
      data-size={size}
      data-played={play ? '' : undefined}
      style={p ? ({ '--plate-pos': p.pos } as CSSProperties) : undefined}
    >
      {p ? (
        <div className="page-head-bg" aria-hidden>
          <div className="lamp-light page-head-glow" />
          <div className="page-head-plate" />
          <div className="page-head-plate page-head-lit">
          <div className="lamp-light" />
        </div>
          <div className="page-head-scrim" />
        </div>
      ) : null}
      <div className={cn('relative z-[1] mx-auto w-full', inner)}>
        {back ? (
          <Link href={back.href} className="page-head-back -ml-2 inline-flex min-h-11 items-center gap-1.5 rounded-m px-2 font-sans text-[14px] font-bold text-ink-2 hover:text-gold">
            <ArrowLeft className="h-4 w-4" aria-hidden />
            {back.label}
          </Link>
        ) : null}
        <div className="flex flex-wrap items-end gap-x-6 gap-y-4">
          {/* Taban 24rem: metin bundan daralacaksa düğmeler alt satıra iner (telefonda başlık harf harf kırılmasın) */}
          <div className="min-w-0 flex-[1_1_24rem]">
            {word ? (
              <p className="page-head-word">
                <span lang={word.lang} dir={word.lang === 'ota' ? 'rtl' : undefined} className="page-head-script">
                  {word.text}
                </span>
                <span className="page-head-translit">
                  <i>{word.translit}</i>
                  <span className="page-head-gloss"> · “{word.gloss}”</span>
                </span>
              </p>
            ) : null}
            <h1 className="page-head-title">
              <span className="sr-only">{title}</span>
              {/* Cinzel'in küçük harfleri noktasız I çizer: Türkçe büyük harfle yazılır (i → İ) */}
              <span className="page-head-gold" aria-hidden>
                {upper}
              </span>
              <span className="page-head-sheen" aria-hidden>
                {upper}
              </span>
            </h1>
            {lede ? <div className="page-head-lede">{lede}</div> : null}
          </div>
          {actions ? <div className="page-head-actions flex flex-wrap items-center gap-2">{actions}</div> : null}
        </div>
        {children}
      </div>
      {p ? <p className="page-head-cap">{p.credit} · {p.caption}</p> : null}
    </header>
  );
}
