'use client';
// Ağır sayfalara (/tarih: GSAP + film) bağlantı. Next.js görünen her bağlantının kodunu önceden indirir;
// bu bağlantı yalnız üzerine gelinince, odaklanınca ya da dokunulunca indirir (H18).
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { ComponentProps } from 'react';

export function LazyLink({ onPointerEnter, onFocus, onTouchStart, ...props }: ComponentProps<typeof Link>) {
  const router = useRouter();
  const href = typeof props.href === 'string' ? props.href : (props.href.pathname ?? '');
  const warm = () => href && router.prefetch(href);
  return (
    <Link
      {...props}
      prefetch={false}
      onPointerEnter={(e) => {
        warm();
        onPointerEnter?.(e);
      }}
      onFocus={(e) => {
        warm();
        onFocus?.(e);
      }}
      onTouchStart={(e) => {
        warm();
        onTouchStart?.(e);
      }}
    />
  );
}

/** Bu adrese giden bağlantı önceden indirilmesin mi? */
export const isHeavyRoute = (href: string) => href === '/tarih' || href === '/gez';
