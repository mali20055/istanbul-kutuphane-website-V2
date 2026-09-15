import type {Metadata} from 'next';
import { Cormorant_Garamond, EB_Garamond, Cinzel } from 'next/font/google';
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

export const metadata: Metadata = {
  title: 'İstanbul Kitaplığı - Dijital Raf',
  description: 'Fiziksel İstanbul kitaplığı ziyaretçileri için Orta Çağ ve Osmanlı kahverengi ahşap-deri cilt atmosferinde dijital raf ve koleksiyon keşif rehberi.',
  openGraph: {
    title: 'İstanbul Kitaplığı - Dijital Raf',
    description: 'Fiziksel İstanbul kitaplığı ziyaretçileri için Orta Çağ ve Osmanlı kahverengi ahşap-deri cilt atmosferinde dijital raf ve koleksiyon keşif rehberi.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'İstanbul Kitaplığı - Dijital Raf',
    description: 'Fiziksel İstanbul kitaplığı ziyaretçileri için Orta Çağ ve Osmanlı kahverengi ahşap-deri cilt atmosferinde dijital raf ve koleksiyon keşif rehberi.',
  },
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="tr" className={`${cormorant.variable} ${ebGaramond.variable} ${cinzel.variable}`}>
      <body suppressHydrationWarning className="bg-[#170E08] text-[#EFE3CF] font-serif antialiased selection:bg-[#C59B27]/30 selection:text-[#FFF7DE]">
        {children}
      </body>
    </html>
  );
}

