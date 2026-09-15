'use client';

import React from 'react';

/**
 * Medieval & Ottoman Decorative dividing line with central medallion
 */
export function ByzantineDivider({ className = '' }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center gap-3 my-6 select-none opacity-85 ${className}`} aria-hidden="true">
      <div className="h-[1px] flex-1 max-w-[120px] bg-gradient-to-r from-transparent via-[#C59B27]/50 to-[#C59B27]" />
      <div className="flex items-center gap-1.5 text-[#C59B27]">
        <span className="w-1.5 h-1.5 rotate-45 border border-[#C59B27] bg-[#2E1D13] inline-block" />
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          className="text-[#C59B27]"
        >
          {/* Medieval / Ottoman Star & Palmette */}
          <path d="M12 2v20M2 12h20" strokeLinecap="round" />
          <circle cx="12" cy="12" r="4" strokeWidth="1" />
          <path d="M8 8l8 8M16 8l-8 8" strokeWidth="1" strokeLinecap="round" opacity="0.6" />
        </svg>
        <span className="w-1.5 h-1.5 rotate-45 border border-[#C59B27] bg-[#2E1D13] inline-block" />
      </div>
      <div className="h-[1px] flex-1 max-w-[120px] bg-gradient-to-l from-transparent via-[#C59B27]/50 to-[#C59B27]" />
    </div>
  );
}

/**
 * Medieval / Ottoman Corner Ornament for frame corners
 */
export function ByzantineCorner({ position }: { position: 'tl' | 'tr' | 'bl' | 'br' }) {
  const rotationClass = {
    tl: 'top-0 left-0',
    tr: 'top-0 right-0 rotate-90',
    bl: 'bottom-0 left-0 -rotate-90',
    br: 'bottom-0 right-0 rotate-180',
  }[position];

  return (
    <div className={`absolute ${rotationClass} pointer-events-none p-1 z-10 text-[#C59B27]/75`} aria-hidden="true">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M2 22V2h20" strokeLinecap="square" />
        <path d="M6 6h10v10" strokeWidth="1" opacity="0.7" />
        <circle cx="6" cy="6" r="1.5" fill="currentColor" />
      </svg>
    </div>
  );
}

/**
 * Background subtle wood grain & mosaic pattern (CSS/SVG based, ultra lightweight)
 */
export function MosaicBackground() {
  return (
    <div
      className="fixed inset-0 pointer-events-none z-0 opacity-[0.04]"
      style={{
        backgroundImage: `radial-gradient(#C59B27 0.75px, transparent 0.75px), radial-gradient(#8C5828 0.75px, transparent 0.75px)`,
        backgroundSize: '24px 24px',
        backgroundPosition: '0 0, 12px 12px',
      }}
      aria-hidden="true"
    />
  );
}

/**
 * Medieval & Ottoman Library Seal / Brass Plaque Medallion
 */
export function ImperialSeal({ className = '' }: { className?: string }) {
  return (
    <div className={`inline-flex items-center justify-center ${className}`} aria-hidden="true">
      <div className="relative p-2.5 rounded-full border-2 border-[#C59B27]/50 bg-[#2B1B12] shadow-[0_0_20px_rgba(197,155,39,0.2)]">
        <svg
          width="40"
          height="40"
          viewBox="0 0 48 48"
          fill="none"
          stroke="#C59B27"
          strokeWidth="1.4"
          className="text-[#C59B27]"
        >
          {/* Circular brass seal with ornate inner geometry */}
          <circle cx="24" cy="24" r="21" strokeWidth="1" strokeDasharray="3 2" />
          <circle cx="24" cy="24" r="18" strokeWidth="1" />
          {/* Center compass / manuscript rosette */}
          <path d="M24 8v32M8 24h32" strokeWidth="1.5" strokeLinecap="round" />
          <polygon points="24,12 28,24 24,36 20,24" strokeWidth="1.2" fill="#C59B27" fillOpacity="0.25" />
          <polygon points="12,24 24,28 36,24 24,20" strokeWidth="1.2" fill="#C59B27" fillOpacity="0.25" />
          <circle cx="24" cy="24" r="2.5" fill="#E5BC44" />
        </svg>
      </div>
    </div>
  );
}
