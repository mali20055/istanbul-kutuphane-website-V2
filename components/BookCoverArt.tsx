'use client';

import React from 'react';
// Kapak sanatı (kapak görseli yokken). Faz 2/3'te kimlikten belirlenimci renk + coverColor ile yeniden yazılacak.
export type CoverTheme =
  | 'walnut-leather'
  | 'deep-chestnut'
  | 'antique-amber'
  | 'ottoman-crimson'
  | 'byzantine-gold'
  | 'aged-parchment'
  | 'imperial-purple'
  | 'oxblood'
  | 'mosaic-teal'
  | 'deep-lapis';

export type CoverMotif =
  | 'hagia-sophia'
  | 'byzantine-cross'
  | 'galata-tower'
  | 'golden-horn'
  | 'imperial-eagle'
  | 'imperial-seal'
  | 'mosaic-arch'
  | 'vintage-map'
  | 'tramway'
  | 'bosphorus-palace';

export const COVER_THEMES: CoverTheme[] = [
  'walnut-leather', 'deep-chestnut', 'antique-amber', 'ottoman-crimson', 'byzantine-gold',
  'aged-parchment', 'imperial-purple', 'oxblood', 'mosaic-teal', 'deep-lapis',
];
export const COVER_MOTIFS: CoverMotif[] = [
  'hagia-sophia', 'byzantine-cross', 'galata-tower', 'golden-horn', 'imperial-eagle',
  'imperial-seal', 'mosaic-arch', 'vintage-map', 'tramway', 'bosphorus-palace',
];

interface BookCoverArtProps {
  title: string;
  author: string;
  publishYear: number | null;
  theme: CoverTheme;
  motif: CoverMotif;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function BookCoverArt({
  title,
  author,
  publishYear,
  theme,
  motif,
  size = 'md',
  className = '',
}: BookCoverArtProps) {
  // Color presets for authentic Medieval & Ottoman leather/wood bound volumes
  const themeStyles = {
    'walnut-leather': {
      bg: 'bg-gradient-to-b from-[#382115] via-[#2A170C] to-[#1A0D06]',
      border: 'border-[#C59B27]/70',
      innerBorder: 'border-[#C59B27]/40',
      textAccent: 'text-[#F3E5AB]',
      textMuted: 'text-[#C59B27]/85',
      spine: 'from-amber-200/20 to-transparent',
      foil: '#C59B27',
    },
    'deep-chestnut': {
      bg: 'bg-gradient-to-b from-[#422515] via-[#2E190D] to-[#1C0E07]',
      border: 'border-[#D4AF37]/65',
      innerBorder: 'border-[#D4AF37]/35',
      textAccent: 'text-[#F8ECC2]',
      textMuted: 'text-[#D4AF37]/80',
      spine: 'from-amber-100/15 to-transparent',
      foil: '#D4AF37',
    },
    'antique-amber': {
      bg: 'bg-gradient-to-b from-[#4C2E14] via-[#351E0A] to-[#1E1105]',
      border: 'border-[#E5BC44]/70',
      innerBorder: 'border-[#C59B27]/40',
      textAccent: 'text-[#FFE8A3]',
      textMuted: 'text-[#C59B27]/90',
      spine: 'from-amber-300/20 to-transparent',
      foil: '#E5BC44',
    },
    'ottoman-crimson': {
      bg: 'bg-gradient-to-b from-[#4E1C14] via-[#38110A] to-[#200805]',
      border: 'border-[#C59B27]/70',
      innerBorder: 'border-[#C59B27]/40',
      textAccent: 'text-[#F8DCA0]',
      textMuted: 'text-[#C59B27]/85',
      spine: 'from-orange-200/15 to-transparent',
      foil: '#C59B27',
    },
    'byzantine-gold': {
      bg: 'bg-gradient-to-b from-[#443314] via-[#30230B] to-[#1E1505]',
      border: 'border-[#F3E5AB]/75',
      innerBorder: 'border-[#C59B27]/45',
      textAccent: 'text-[#FFF2C6]',
      textMuted: 'text-[#D4AF37]/90',
      spine: 'from-amber-200/25 to-transparent',
      foil: '#F3E5AB',
    },
    'aged-parchment': {
      bg: 'bg-gradient-to-b from-[#2E2015] via-[#21160D] to-[#150D07]',
      border: 'border-[#C59B27]/60',
      innerBorder: 'border-[#C59B27]/35',
      textAccent: 'text-[#F3E5AB]',
      textMuted: 'text-[#C59B27]/80',
      spine: 'from-amber-100/15 to-transparent',
      foil: '#C59B27',
    },
    'imperial-purple': {
      bg: 'bg-gradient-to-b from-[#342018] via-[#26150F] to-[#170C08]',
      border: 'border-[#C59B27]/65',
      innerBorder: 'border-[#C59B27]/40',
      textAccent: 'text-[#F5E2B3]',
      textMuted: 'text-[#C59B27]/80',
      spine: 'from-amber-100/15 to-transparent',
      foil: '#C59B27',
    },
    'oxblood': {
      bg: 'bg-gradient-to-b from-[#4E1C14] via-[#38110A] to-[#200805]',
      border: 'border-[#C59B27]/70',
      innerBorder: 'border-[#C59B27]/40',
      textAccent: 'text-[#F8DCA0]',
      textMuted: 'text-[#C59B27]/85',
      spine: 'from-orange-200/15 to-transparent',
      foil: '#C59B27',
    },
    'mosaic-teal': {
      bg: 'bg-gradient-to-b from-[#182C28] via-[#10201C] to-[#0A1412]',
      border: 'border-[#C59B27]/65',
      innerBorder: 'border-[#C59B27]/35',
      textAccent: 'text-[#D2EBE3]',
      textMuted: 'text-[#C59B27]/85',
      spine: 'from-teal-100/15 to-transparent',
      foil: '#C59B27',
    },
    'deep-lapis': {
      bg: 'bg-gradient-to-b from-[#182232] via-[#101724] to-[#0A0E17]',
      border: 'border-[#C59B27]/65',
      innerBorder: 'border-[#C59B27]/35',
      textAccent: 'text-[#DFE8F5]',
      textMuted: 'text-[#C59B27]/80',
      spine: 'from-blue-200/15 to-transparent',
      foil: '#C59B27',
    },
  }[theme] || {
    bg: 'bg-gradient-to-b from-[#382115] via-[#2A170C] to-[#1A0D06]',
    border: 'border-[#C59B27]/70',
    innerBorder: 'border-[#C59B27]/40',
    textAccent: 'text-[#F3E5AB]',
    textMuted: 'text-[#C59B27]/85',
    spine: 'from-amber-200/20 to-transparent',
    foil: '#C59B27',
  };

  // Render authentic historic silhouette motifs
  const renderMotif = () => {
    switch (motif) {
      case 'hagia-sophia':
        return (
          <svg viewBox="0 0 100 70" className="w-16 h-12 mx-auto text-[#D4AF37] opacity-80" fill="none" stroke="currentColor" strokeWidth="1.5">
            {/* Hagia Sophia central dome and semi-domes */}
            <path d="M50 8 C38 8 32 24 32 38 L68 38 C68 24 62 8 50 8 Z" fill="currentColor" fillOpacity="0.15" />
            <path d="M22 30 C18 30 16 38 16 46 L36 46 C36 38 32 30 22 30 Z" fill="currentColor" fillOpacity="0.1" />
            <path d="M78 30 C82 30 84 38 84 46 L64 46 C64 38 68 30 78 30 Z" fill="currentColor" fillOpacity="0.1" />
            <line x1="50" y1="2" x2="50" y2="8" strokeWidth="2" />
            <path d="M10 52 L90 52" strokeWidth="1.2" />
            {/* Arched windows */}
            <path d="M42 34 Q45 28 48 34" strokeWidth="1" />
            <path d="M52 34 Q55 28 58 34" strokeWidth="1" />
          </svg>
        );

      case 'galata-tower':
        return (
          <svg viewBox="0 0 60 80" className="w-12 h-14 mx-auto text-[#D4AF37] opacity-80" fill="none" stroke="currentColor" strokeWidth="1.5">
            {/* Galata conical cap and cylindrical battlements */}
            <polygon points="30,4 20,26 40,26" fill="currentColor" fillOpacity="0.25" />
            <rect x="22" y="26" width="16" height="4" />
            <rect x="23" y="30" width="14" height="28" fill="currentColor" fillOpacity="0.1" />
            <line x1="16" y1="58" x2="44" y2="58" strokeWidth="1.5" />
            <rect x="28" y="38" width="4" height="8" rx="2" strokeWidth="1" />
          </svg>
        );

      case 'byzantine-cross':
        return (
          <svg viewBox="0 0 60 60" className="w-12 h-12 mx-auto text-[#D4AF37] opacity-85" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M30 6v48M10 24h40" strokeLinecap="round" strokeWidth="2" />
            <circle cx="30" cy="24" r="6" strokeWidth="1.2" fill="currentColor" fillOpacity="0.15" />
            <circle cx="30" cy="6" r="2" fill="currentColor" />
            <circle cx="30" cy="54" r="2" fill="currentColor" />
            <circle cx="10" cy="24" r="2" fill="currentColor" />
            <circle cx="50" cy="24" r="2" fill="currentColor" />
          </svg>
        );

      case 'golden-horn':
        return (
          <svg viewBox="0 0 80 60" className="w-14 h-12 mx-auto text-[#D4AF37] opacity-80" fill="none" stroke="currentColor" strokeWidth="1.5">
            {/* Historical vessel sails & waves */}
            <path d="M40 8 L40 40 M24 16 C32 16 38 24 38 36 Z" fill="currentColor" fillOpacity="0.2" />
            <path d="M42 12 C52 14 56 22 56 36 Z" fill="currentColor" fillOpacity="0.2" />
            <path d="M14 42 Q40 50 66 42 L60 48 Q40 54 20 48 Z" fill="currentColor" fillOpacity="0.3" />
            <path d="M8 54 Q20 50 32 54 T56 54 T80 54" strokeWidth="1" opacity="0.6" />
          </svg>
        );

      case 'imperial-eagle':
      case 'imperial-seal':
        return (
          <svg viewBox="0 0 70 60" className="w-14 h-12 mx-auto text-[#D4AF37] opacity-80" fill="none" stroke="currentColor" strokeWidth="1.5">
            {/* Palaiologos double-headed eagle emblem */}
            <circle cx="28" cy="16" r="4" fill="currentColor" fillOpacity="0.2" />
            <circle cx="42" cy="16" r="4" fill="currentColor" fillOpacity="0.2" />
            <path d="M35 12 L35 46 M22 28 C12 28 14 42 26 44 M48 28 C58 28 56 42 44 44" strokeWidth="1.5" />
            <polygon points="35,6 32,10 38,10" fill="currentColor" />
            <circle cx="35" cy="30" r="5" strokeWidth="1.2" />
          </svg>
        );

      case 'mosaic-arch':
        return (
          <svg viewBox="0 0 70 70" className="w-14 h-14 mx-auto text-[#D4AF37] opacity-80" fill="none" stroke="currentColor" strokeWidth="1.5">
            {/* Horseshoe / Roman arch with tessellation */}
            <path d="M18 56 V32 C18 18 52 18 52 32 V56" strokeWidth="1.8" />
            <path d="M24 56 V34 C24 24 46 24 46 34 V56" strokeDasharray="3 2" strokeWidth="1" />
            <circle cx="35" cy="34" r="4" fill="currentColor" fillOpacity="0.2" />
            <line x1="12" y1="56" x2="58" y2="56" strokeWidth="2" />
          </svg>
        );

      case 'bosphorus-palace':
        return (
          <svg viewBox="0 0 80 60" className="w-14 h-12 mx-auto text-[#D4AF37] opacity-80" fill="none" stroke="currentColor" strokeWidth="1.5">
            {/* Ottoman waterfront yalı with cumba & ripples */}
            <polygon points="16,22 40,10 64,22" fill="currentColor" fillOpacity="0.15" />
            <rect x="20" y="22" width="40" height="22" />
            <rect x="30" y="24" width="20" height="12" strokeWidth="1.2" fill="currentColor" fillOpacity="0.15" />
            <line x1="12" y1="44" x2="68" y2="44" strokeWidth="1.5" />
            <path d="M10 50 C24 48 34 52 48 49 C60 48 70 51 76 50" strokeWidth="1" />
          </svg>
        );

      case 'tramway':
        return (
          <svg viewBox="0 0 60 70" className="w-12 h-14 mx-auto text-[#D4AF37] opacity-80" fill="none" stroke="currentColor" strokeWidth="1.5">
            {/* Nostalgic tramway front */}
            <rect x="14" y="20" width="32" height="34" rx="3" fill="currentColor" fillOpacity="0.15" />
            <rect x="18" y="24" width="24" height="12" rx="1" />
            <circle cx="30" cy="42" r="3" fill="currentColor" />
            <path d="M30 6 L30 20 M20 6 L40 6" strokeWidth="1.5" />
            <circle cx="20" cy="54" r="2.5" />
            <circle cx="40" cy="54" r="2.5" />
          </svg>
        );

      case 'vintage-map':
      default:
        return (
          <svg viewBox="0 0 70 70" className="w-14 h-14 mx-auto text-[#D4AF37] opacity-80" fill="none" stroke="currentColor" strokeWidth="1.5">
            {/* Compass rose & peninsula contours */}
            <circle cx="35" cy="35" r="24" strokeDasharray="3 2" strokeWidth="1" />
            <polygon points="35,14 38,32 56,35 38,38 35,56 32,38 14,35 32,32" fill="currentColor" fillOpacity="0.2" />
            <circle cx="35" cy="35" r="3" fill="currentColor" />
          </svg>
        );
    }
  };

  return (
    <div
      className={`relative rounded-md overflow-hidden shadow-2xl transition-transform duration-300 ${themeStyles.bg} ${className}`}
      style={{
        aspectRatio: '2 / 3',
      }}
    >
      {/* Book spine lighting & embossed edge */}
      <div className={`absolute left-0 top-0 bottom-0 w-3 bg-gradient-to-r ${themeStyles.spine} border-r border-black/40 z-20 pointer-events-none`} />

      {/* Gold embossed framing line */}
      <div className={`absolute inset-2 border ${themeStyles.border} rounded-sm pointer-events-none z-10 flex flex-col justify-between p-2`}>
        {/* Inner hairline border */}
        <div className={`absolute inset-1 border ${themeStyles.innerBorder} rounded-xs pointer-events-none`} />

        {/* Top filigree & year */}
        <div className="relative z-10 text-center pt-1">
          <div className="text-[10px] tracking-[0.25em] uppercase font-serif text-[#D4AF37]/90 font-medium">
            İstanbul Kitaplığı
          </div>
          <div className="w-8 h-[1px] bg-[#D4AF37]/50 mx-auto my-1" />
        </div>

        {/* Center motif & typography */}
        <div className="relative z-10 my-auto text-center px-2">
          <div className="mb-2 transition-transform duration-300 group-hover:scale-105">
            {renderMotif()}
          </div>
          <h4
            className={`font-serif font-bold leading-tight ${themeStyles.textAccent} line-clamp-3 text-shadow-sm ${
              size === 'lg' ? 'text-xl' : size === 'sm' ? 'text-xs' : 'text-sm'
            }`}
            style={{
              fontFamily: 'var(--font-cormorant), serif',
              letterSpacing: '0.01em',
            }}
          >
            {title}
          </h4>
          <div className="w-6 h-[1px] bg-[#D4AF37]/40 mx-auto my-2" />
          <p className={`font-serif text-[11px] italic line-clamp-1 ${themeStyles.textMuted}`}>
            {author}
          </p>
        </div>

        {/* Bottom seal & publication year */}
        <div className="relative z-10 text-center pb-1">
          {publishYear ? (
            <span className="inline-block text-[9px] tracking-widest text-[#D4AF37]/80 font-mono">{publishYear}</span>
          ) : null}
        </div>
      </div>

      {/* Subtle cloth/vellum texture overlay */}
      <div
        className="absolute inset-0 pointer-events-none opacity-20 mix-blend-overlay"
        style={{
          backgroundImage: `radial-gradient(rgba(255,255,255,0.2) 1px, transparent 1px)`,
          backgroundSize: '8px 8px',
        }}
      />
    </div>
  );
}
