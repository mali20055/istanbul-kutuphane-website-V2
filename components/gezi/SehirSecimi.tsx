'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { ArrowUpRight, BookOpen, Compass, Map, Footprints, Plane } from 'lucide-react';
import { SEHIR_KOK, SEHIRLER, geziAdresi } from '@/lib/tarih3d/sehirler';
import { setEra } from '@/components/tarih/atlas-store';
import './gezi.css';

const Maket = dynamic(() => import('@/components/tarih3d/Gez').then(m => m.Gez), { ssr: false });

// Bir bağlantıyla paylaşılan seçim ve şehirden dönüş. Sayfa her dönem için yeniden yüklenmez.
const etiket = (yil: string) => '#' + yil.split(' ').pop();
function secimOku() {
  const i = SEHIRLER.findIndex(s => etiket(s.yil) === location.hash);
  return i === -1 ? 3 : i;
}
function dinle(fn: () => void) {
  window.addEventListener('hashchange', fn);
  return () => window.removeEventListener('hashchange', fn);
}
function sec(yil: string) {
  history.replaceState(null, '', etiket(yil));
  window.dispatchEvent(new Event('hashchange'));
}

export function SehirSecimi() {
  const router = useRouter();
  const secim = useSyncExternalStore(dinle, secimOku, () => 3);
  const [maket, ac] = useState(false);
  const dugme = useRef<HTMLButtonElement>(null);
  const kapat = useCallback(() => {
    ac(false);
    requestAnimationFrame(() => dugme.current?.focus());
  }, []);
  const donem = SEHIRLER[secim];
  const bugun = donem.id === 5;
  // Açılışta yalnızca seçili kapağı indir. Yeni resim çözülene kadar önceki
  // kapak yerinde kalsın, hızlı seçimde geç ulaşan resim öne geçmesin.
  const [kapak, goster] = useState(donem.id);
  const [hazir, sakla] = useState<number[]>([donem.id]);
  useEffect(() => {
    if (donem.id === kapak) return;
    let gecerli = true;
    const resim = new Image();
    const id = donem.id;
    resim.src = '/gezi/' + id + '.webp';
    resim.decode().then(() => {
      if (!gecerli) return;
      sakla(once => once.includes(id) ? once : [...once, id]);
      goster(id);
    }).catch(() => { /* Eski kapak kullanılabilir. */ });
    return () => { gecerli = false; };
  }, [donem.id, kapak]);

  return (
    <div className="sehir-sec">
      <section aria-labelledby="gezi-baslik" className="sehir-sahne">
        <div className="sehir-fon" aria-hidden>
          {SEHIRLER.filter(s => hazir.includes(s.id)).map(s => (
            <div key={s.id} data-aktif={s.id === kapak} style={{ backgroundImage: `url(/gezi/${s.id}.webp)` }} />
          ))}
        </div>
        <div className="sehir-icerik">
          <h1 id="gezi-baslik"><Compass size={20} aria-hidden /> Serbest gezinme</h1>
          <div aria-live="polite" aria-atomic="true">
            <p className="sehir-tarih">{donem.yil} <span /> {donem.yer}</p>
            <h2>{donem.ad}</h2>
            <p className="sehir-hikaye">{donem.metin}</p>
          </div>
          <div className="sehir-eylem">
            {bugun ? (
              <button type="button" className="sehir-basla" ref={dugme} aria-haspopup="dialog" onClick={() => { setEra('istanbul'); ac(true); }}>
                <Map size={19} aria-hidden /> Maketi aç
              </button>
            ) : (
              <a className="sehir-basla" href={geziAdresi(donem.id)}>Şehre gir <ArrowUpRight size={20} aria-hidden /></a>
            )}
            <Link prefetch={false} href={`/tarih#bolum-${donem.bolum}`}><BookOpen size={18} aria-hidden /> Hikâyeyi izle</Link>
          </div>
        </div>
        <div className="sehir-yillar" role="group" aria-label="Dönem seçimi">
          {SEHIRLER.map((s, i) => (
            <button key={s.id} type="button" aria-pressed={secim === i} onClick={() => sec(s.yil)}>
              {s.yil}<span>{s.ad}</span>
            </button>
          ))}
        </div>
      </section>
      <div className="sehir-rehber">
        <div>
          <h3><Footprints size={18} aria-hidden /> Sokakta</h3>
          <p>W A S D veya yön tuşlarıyla yürü. Çevrene bakmak için sürükle. M ile haritadan bir durak seç.</p>
        </div>
        <div>
          <h3><Plane size={18} aria-hidden /> Havada</h3>
          <p>F ile havalan ve in. E ile yüksel, Q ile alçal. Telefonda “Uç” düğmesini ve ekran kollarını kullan.</p>
        </div>
        <div>
          <h3><Map size={18} aria-hidden /> Gezi notu</h3>
          <p>Dört tarihî şehir birer canlandırmadır. 2026’da kuşbakışı maket açılır. Sokak gezisi yüksek miktarda veri kullanabilir.</p>
          <p><a href={SEHIR_KOK + '/KAYNAKLAR.md'}>Kaynaklar</a> · <a href={SEHIR_KOK + '/MODELLER.md'}>Modeller</a> · <a href={SEHIR_KOK + '/LISANSLAR.md'}>Lisanslar</a></p>
        </div>
        <details className="sehir-kunye">
          <summary>Harita verileri ve atıflar</summary>
          <p>© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap katkıda bulunanlar</a> · ODbL 1.0.
            Sokaklar ve konumlar tarihî dönemler için uyarlanmıştır. <a href={SEHIR_KOK + '/veri.zip'}>Türetilmiş veriyi indir</a></p>
          <p>GEM-15 DTM · This dataset is produced by Google. EMODnet Bathymetry Consortium.
            Arazi ve deniz tabanı <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.
            Bizans yol ve sur uyarlamaları © Sémhur / Wikimedia Commons · <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>.</p>
          <p>Günümüz kenti için <a href="/tarih3d/bugun/LISANS.txt">2026 maketinin kaynakları</a>.</p>
        </details>
      </div>
      {maket && <Maket onClose={kapat} onJump={id => router.push('/tarih#' + encodeURIComponent(id))} />}
    </div>
  );
}
