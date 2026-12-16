import type { MetadataRoute } from 'next';

// PWA manifesti (PWA.md §1).
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'İstanbul Kitaplığı',
    short_name: 'Kitaplık',
    description: 'Kişisel İstanbul kitaplığı: ara, bul, ekle.',
    id: '/',
    start_url: '/?kaynak=pwa',
    scope: '/',
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#140D08',
    theme_color: '#140D08',
    lang: 'tr',
    dir: 'ltr',
    categories: ['books', 'productivity'],
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
    shortcuts: [
      { name: 'Kitap Ekle', short_name: 'Ekle', url: '/panel/ekle?kaynak=kisayol', icons: [{ src: '/icons/sc-ekle.png', sizes: '96x96', type: 'image/png' }] },
      { name: 'Ara', short_name: 'Ara', url: '/katalog?ara=1', icons: [{ src: '/icons/sc-ara.png', sizes: '96x96', type: 'image/png' }] },
      { name: 'Sahaf modu', short_name: 'Sahaf', url: '/sahaf', icons: [{ src: '/icons/sc-sahaf.png', sizes: '96x96', type: 'image/png' }] },
    ],
  };
}
