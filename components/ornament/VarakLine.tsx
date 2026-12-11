// Varak çizgisi: kenarlarda solan ince altın hat. Ortada isteğe bağlı küçük şemse.
import { Semse } from './Semse';

export function VarakLine({ className = '', withSeal = false }: { className?: string; withSeal?: boolean }) {
  if (!withSeal) return <div className={`varak-line ${className}`} aria-hidden />;
  return (
    <div className={`flex items-center gap-3 text-gold ${className}`} aria-hidden>
      <div className="varak-line flex-1" />
      <Semse className="h-3.5 w-3.5 opacity-80" />
      <div className="varak-line flex-1" />
    </div>
  );
}
