'use client';
// Gerçek cihazlardan Web Vitals (LCP, INP, CLS) ölçümü: Vercel Speed Insights. Yalnız Vercel'deki üretim
// derlemesinde veri gönderir; panelde "Speed Insights" açılınca görünür. Adreslerdeki sorgu (arama sözcükleri,
// süzgeçler) gönderilmez.
import { SpeedInsights } from '@vercel/speed-insights/next';

export function Vitals() {
  return <SpeedInsights beforeSend={(e) => ({ ...e, url: e.url.split('?')[0] })} />;
}
