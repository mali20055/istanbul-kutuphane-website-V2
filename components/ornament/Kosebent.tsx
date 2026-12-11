// Köşebent: cilt köşesindeki üçgen süs. İletişim kutusu üst kenarında ve kart hover'ında.
export function Kosebent({ position = 'tl', className = '' }: { position?: 'tl' | 'tr' | 'bl' | 'br'; className?: string }) {
  const rot = { tl: 0, tr: 90, br: 180, bl: 270 }[position];
  return (
    <svg viewBox="0 0 32 32" aria-hidden className={`pointer-events-none h-6 w-6 text-gold ${className}`} style={{ transform: `rotate(${rot}deg)` }}>
      <path d="M1 1h22L1 23Z" fill="currentColor" opacity=".18" />
      <path d="M1 1h22L1 23Z" fill="none" stroke="currentColor" strokeWidth="1" />
      <path d="M5 5h9L5 14Z" fill="none" stroke="currentColor" strokeWidth=".8" opacity=".7" />
    </svg>
  );
}
