'use client';
/* eslint-disable @next/next/no-img-element -- yerel önizleme (object URL), sunucuya gitmez */
import { useEffect, useRef } from 'react';

/** Blob görüntüsü: adres efektte kurulur ve bırakılır (bellek sızmaz, durum güncellemesi yok). */
export function BlobImg({ blob, alt, className }: { blob: Blob; alt: string; className?: string }) {
  const ref = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const u = URL.createObjectURL(blob);
    if (ref.current) ref.current.src = u;
    return () => URL.revokeObjectURL(u);
  }, [blob]);
  return <img ref={ref} alt={alt} className={className} decoding="async" />;
}
