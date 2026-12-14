import type { Metadata, Viewport } from 'next';
import { Cormorant_Garamond, EB_Garamond, Cinzel, Alegreya_Sans, Amiri } from 'next/font/google';
import { NuqsAdapter } from 'nuqs/adapters/next/app';
import { AuthProvider } from '@/lib/auth/AuthProvider';
import { THEME_SCRIPT } from '@/lib/settings-script';
import { Toaster } from '@/components/ui/Toaster';
import { PwaClient } from '@/components/pwa/PwaClient';
import './globals.css';

// iOS açılış görselleri (scripts/make-icons.mjs ile üretildi): [genişlik, yükseklik, css genişlik, css yükseklik, oran]
const STARTUP = [
  [1290, 2796, 430, 932, 3],
  [1179, 2556, 393, 852, 3],
  [1284, 2778, 428, 926, 3],
  [1170, 2532, 390, 844, 3],
  [1125, 2436, 375, 812, 3],
  [828, 1792, 414, 896, 2],
  [750, 1334, 375, 667, 2],
] as const;

const cormorant = Cormorant_Garamond({ subsets: ['latin', 'latin-ext'], weight: ['500', '600', '700'], variable: '--font-cormorant', display: 'swap' });
const ebGaramond = EB_Garamond({ subsets: ['latin', 'latin-ext'], weight: ['400', '500', '600'], style: ['normal', 'italic'], variable: '--font-eb-garamond', display: 'swap' });
const alegreya = Alegreya_Sans({ subsets: ['latin', 'latin-ext'], weight: ['400', '500', '700'], variable: '--font-alegreya-sans', display: 'swap' });
// Cinzel latin-ext: İ, Ş, Ğ büyük harfleri (DESIGN.md §12).
// Ana sayfa açılışındaki Yunanca (εἰς τὴν Πόλιν, K-35). Ön yükleme yok: yalnız Yunanca harf görünen sayfada indirilir.
const greek = EB_Garamond({ subsets: ['greek', 'greek-ext'], weight: ['500'], style: ['normal'], variable: '--font-greek', display: 'swap', preload: false });
// Sayfa başlıklarındaki Osmanlıca sözler (K-36: كاتب, كتبخانه…). Ön yükleme yok: yalnız Arap harfi görünen sayfada indirilir.
const arabic = Amiri({ subsets: ['arabic'], weight: ['400'], style: ['normal'], variable: '--font-arabic', display: 'swap', preload: false });
const cinzel = Cinzel({ subsets: ['latin', 'latin-ext'], weight: ['600', '700'], variable: '--font-cinzel', display: 'swap' });

// Kişisel, parolalı kitaplık: arama motorlarına kapalı (ARCHITECTURE.md §4).
export const metadata: Metadata = {
  title: { default: 'İstanbul Kitaplığı', template: '%s · İstanbul Kitaplığı' },
  description: 'Kişisel İstanbul kitaplığının kataloğu.',
  applicationName: 'İstanbul Kitaplığı',
  robots: { index: false, follow: false },
  appleWebApp: {
    capable: true,
    title: 'Kitaplık',
    statusBarStyle: 'black-translucent',
    startupImage: STARTUP.map(([w, h, cw, ch, r]) => ({
      url: `/icons/acilis-${w}x${h}.png`,
      media: `(device-width: ${cw}px) and (device-height: ${ch}px) and (-webkit-device-pixel-ratio: ${r}) and (orientation: portrait)`,
    })),
  },
  formatDetection: { telephone: false },
  icons: { apple: '/icons/apple-touch-icon.png' },
};

export const viewport: Viewport = {
  themeColor: '#140D08',
  colorScheme: 'dark light',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="tr"
      data-theme="dark"
      suppressHydrationWarning
      className={`${cormorant.variable} ${ebGaramond.variable} ${alegreya.variable} ${cinzel.variable} ${greek.variable} ${arabic.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body suppressHydrationWarning className="bg-bg font-sans text-ink antialiased">
        <NuqsAdapter>
          <AuthProvider>
            {children}
            <PwaClient />
          </AuthProvider>
        </NuqsAdapter>
        <Toaster />
      </body>
    </html>
  );
}
