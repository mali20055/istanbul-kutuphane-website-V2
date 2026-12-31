import type { NextConfig } from 'next';

// Güvenlik ve dizinleme başlıkları (ARCHITECTURE.md §4).
const securityHeaders = [
  { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(self), microphone=(), geolocation=()' },
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  typescript: {
    ignoreBuildErrors: false,
  },
  // Kapaklar düz <img> ile, Vercel görsel optimizasyonu kullanılmaz (DATA.md §6, K-12).
  images: { unoptimized: true },
  transpilePackages: ['motion'],
  async headers() {
    return [
      { source: '/:path*', headers: securityHeaders },
      // 3B sahne verileri (K-62): adres içerik özetini taşıdığında (?v=) dosya hiç değişmez, bir yıl önbellekte kalır
      {
        source: '/tarih3d/:path*',
        has: [{ type: 'query', key: 'v' }],
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      },
      {
        // Anlatım sesleri (K-86): dosya adı içerik özetini taşır
        source: '/tarih/ses/anlatim/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      },
      {
        source: '/tarih/sahne/:path*',
        has: [{ type: 'query', key: 'v' }],
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      },
    ];
  },
  // K-26: yönetim sayfaları /panel altına taşındı. Eski adresler (yer imleri, kurulu PWA kısayolu) yönlenir.
  async redirects() {
    return [
      // Serbest gezinme sayfası kalktı; gezinti belgeseldeki sahnelerin içinde (K-83)
      { source: '/gez', destination: '/tarih', permanent: false },
      { source: '/ekle', destination: '/panel/ekle', permanent: false },
      { source: '/sayim', destination: '/panel/sayim', permanent: false },
      { source: '/sayim/:path*', destination: '/panel/sayim/:path*', permanent: false },
      { source: '/kitap/:id/duzenle', destination: '/panel/duzenle/:id', permanent: false },
    ];
  },
};

export default nextConfig;
