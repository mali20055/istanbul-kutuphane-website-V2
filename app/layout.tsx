import type { Metadata, Viewport } from 'next';
import { Cormorant_Garamond, EB_Garamond, Cinzel } from 'next/font/google';
import { AuthProvider } from '@/lib/auth/AuthProvider';
import './globals.css';

const cormorant = Cormorant_Garamond({
  subsets: ['latin', 'latin-ext'],
  weight: ['400', '600', '700'],
  variable: '--font-cormorant',
  display: 'swap',
});

const ebGaramond = EB_Garamond({
  subsets: ['latin', 'latin-ext'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-eb-garamond',
  display: 'swap',
});

const cinzel = Cinzel({
  subsets: ['latin'],
  weight: ['400', '600', '700', '800'],
  variable: '--font-cinzel',
  display: 'swap',
});

// Kişisel, parolalı kitaplık: arama motorlarına kapalı (ARCHITECTURE.md §4).
export const metadata: Metadata = {
  title: 'İstanbul Kitaplığı',
  description: 'Kişisel İstanbul kitaplığının kataloğu.',
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: '#140D08',
  colorScheme: 'dark',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr" className={`${cormorant.variable} ${ebGaramond.variable} ${cinzel.variable}`}>
      <body suppressHydrationWarning className="bg-[#140D08] text-[#EFE3CF] font-serif antialiased">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
