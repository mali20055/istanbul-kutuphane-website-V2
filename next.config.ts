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
    return [{ source: '/:path*', headers: securityHeaders }];
  },
};

export default nextConfig;
