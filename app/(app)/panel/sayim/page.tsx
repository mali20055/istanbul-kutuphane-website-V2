import { redirect } from 'next/navigation';

// Barkodla raf sayımı ISBN ve raf girişine katıldı (K-58): eski adresler oraya yönlenir (raf seçiliyse o rafa).
export default async function SayimPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const raf = (await searchParams).raf;
  const id = Array.isArray(raf) ? raf[0] : raf;
  redirect(id ? `/panel/isbn?raf=${encodeURIComponent(id)}` : '/panel/isbn?raf=sec');
}
