// Tarihi yarımada silueti: tek çizgi, boş durumlarda ve giriş ekranında. Süs değil, imza.
export function Skyline({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 320 80" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden className={className}>
      <path d="M0 76h320" />
      <path d="M14 76V56h10v20M19 56v-14M17 42h4M19 42v-4" />
      <path d="M40 76V58q22-20 44 0v18M52 58q10-12 20 0M62 46v-6M60 40h4" />
      <path d="M92 76V38l2-6 2 6v38M94 32v-6" />
      <path d="M110 76V54q30-30 60 0v22M124 54q16-18 32 0M140 36v-8M138 28h4" />
      <path d="M178 76V38l2-6 2 6v38M180 32v-6" />
      <path d="M200 76V60h8v-8h10v8h8v16" />
      <path d="M238 76V46l6-10 6 10v30M244 36v-8" />
      <path d="M264 76V60q16-14 32 0v16M280 46v-4" />
      <path d="M304 76V40l2-5 2 5v36" />
    </svg>
  );
}
