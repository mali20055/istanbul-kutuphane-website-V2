// Şemse: sekiz kollu, tek çizgi rozet. Logo, yükleniyor göstergesi ve boş durum glifi.
export function Semse({ className = '', strokeWidth = 1.4 }: { className?: string; strokeWidth?: number }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinejoin="round" aria-hidden className={className}>
      <path d="M12 1.8 14.3 6.4 19.2 4.8 17.6 9.7 22.2 12 17.6 14.3 19.2 19.2 14.3 17.6 12 22.2 9.7 17.6 4.8 19.2 6.4 14.3 1.8 12 6.4 9.7 4.8 4.8 9.7 6.4Z" />
      <circle cx="12" cy="12" r="3.6" />
    </svg>
  );
}
