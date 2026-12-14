'use client';
// "Adın hikâyesi": İstanbul adının kökeni, kaynaklarıyla (docs/raporlar/istanbul-adi.md).
// Kesin olmayan yerler kesin gibi yazılmaz.
import { ResponsiveDialog } from '@/components/ui/Dialog';

const STEPS: { form: string; lang?: string; note: string }[] = [
  { form: 'ἡ Πόλις', lang: 'grc', note: 'Bizans’ta halk şehre kısaca “Şehir” derdi. Rumca ve Ermenicede bugün de böyle: i Poli, Bolis.' },
  { form: 'εἰς τὴν Πόλιν · eis tēn polin', lang: 'grc', note: '“Şehre”: yazı dilindeki biçim. Yaygın açıklama bu sözden yola çıkar.' },
  { form: 'στην Πόλι(ν) · [stim ˈboli(n)]', lang: 'grc', note: 'Konuşulan biçim. n, p’den önce m’ye döner, p de b’ye yumuşar; söz tek kelime gibi duyulur.' },
  { form: 'Stanbulin · Stanbul', note: 'Arapça (10. yüzyıl) ve Ermenice (12. yüzyıl) kaynaklarda, başında i olmadan. Batı dillerinde uzun süre Stamboul.' },
  { form: 'İstanbul', note: 'Türkçe iki ünsüzle başlayan söze baştan ses ekler (istasyon, ızgara): S-tanbul, İstanbul olur.' },
];

const SOURCES: { label: string; href?: string }[] = [
  {
    label: 'Marek Stachowski, Robert Woodhouse, “The Etymology of İstanbul: Making Optimal Use of the Evidence”, Studia Etymologica Cracoviensia 20 (2015), s. 221–245',
    href: 'https://doi.org/10.4467/20843836SE.15.015.2801',
  },
  { label: 'Edward G. Bourne, “The Derivation of Stamboul”, American Journal of Philology 8/1 (1887), s. 78–82', href: 'https://doi.org/10.2307/287478' },
  { label: 'Gülru Necipoğlu, “From Byzantine Constantinople to Ottoman Kostantiniyye”, From Byzantion to Istanbul (Sakıp Sabancı Müzesi, 2010), s. 262' },
  { label: 'Halil İnalcık, “Istanbul”, Encyclopaedia of Islam' },
  { label: 'Names of Istanbul, Wikipedia (yukarıdaki kaynakların derlemesi)', href: 'https://en.wikipedia.org/wiki/Names_of_Istanbul' },
];

export function NameStory({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  return (
    <ResponsiveDialog open={open} onOpenChange={onOpenChange} title="Adın hikâyesi" description="İstanbul sözü nereden geliyor?" width="max-w-2xl" tall>
      <div className="space-y-6 pb-2 text-left font-serif text-[17px] leading-relaxed text-ink-2">
        <p>
          En yaygın açıklamaya göre <span className="text-ink">İstanbul</span>, Rumca “Şehre” ya da “Şehir’de” anlamına gelen bir sözün Türkçeye geçmiş hâlidir. Bizanslılar
          Konstantinopolis’e günlük konuşmada yalnızca <span lang="grc">ἡ Πόλις</span>, “Şehir” derdi. Şehre giden “Şehre gidiyorum” derdi; bu söz kulaktan kulağa bir yer adına
          dönüştü.
        </p>

        <ol className="relative space-y-4 border-l border-gold/40 pl-5">
          {STEPS.map((s) => (
            <li key={s.form} className="relative">
              <span className="absolute -left-[25px] top-2 h-2 w-2 rounded-full bg-gold" aria-hidden />
              <p className="font-display text-[22px] font-semibold leading-tight text-gold-bright" lang={s.lang}>
                {s.form}
              </p>
              <p className="mt-0.5 text-[16px]">{s.note}</p>
            </li>
          ))}
        </ol>

        <section>
          <h3 className="t-eyebrow text-gold">Ne zamandan beri</h3>
          <ul className="mt-2 list-disc space-y-1.5 pl-5 text-[16px]">
            <li>10. yüzyılda Arap tarihçi Mesudî, Rumların şehre “Stanbulin” dediğini yazar.</li>
            <li>12. yüzyıl Ermeni kaynaklarında baştaki i olmadan geçer.</li>
            <li>
              1453’ten sonra resmî yazışmada çoğunlukla <i>Kostantiniyye</i> kullanılır; halk ve şiir İstanbul der. Bir süre <i>İslambol</i> (“İslam’ı bol”) biçimi de
              yaygınlaşır, 1730’dan sonra sikkelere bile geçer.
            </li>
            <li>1876 Kanun-ı Esasî: “Devlet-i Osmaniyenin payitahtı İstanbul şehridir.”</li>
            <li>1929–1930’da Türkiye, yabancı yazışmalarda da İstanbul adının kullanılmasını ister.</li>
          </ul>
        </section>

        <section>
          <h3 className="t-eyebrow text-gold">Aynı yoldan gelen adlar</h3>
          <p className="mt-2 text-[16px]">
            Rumcadaki “-e, -de” sözünün yer adına yapışması Anadolu’da başka adlarda da görülür: <span className="text-ink">İznik</span> (Nikaia),{' '}
            <span className="text-ink">İzmit</span> (eski adıyla İznikmid, Nikomedeia), <span className="text-ink">İstanköy</span> (Kos adası, <i>is tin Ko</i>),{' '}
            <span className="text-ink">Samsun</span> (<i>s’Amison</i>).
          </p>
        </section>

        <section>
          <h3 className="t-eyebrow text-gold">Tartışmalı yanı</h3>
          <p className="mt-2 text-[16px]">
            Köken yüz yılı aşkın süredir tartışılıyor. 2015’te konuyu baştan inceleyen Stachowski ve Woodhouse’a göre kaynak, yazı dilindeki <span lang="grc">εἰς τὴν πόλιν</span>{' '}
            değil, konuşma dilindeki <span lang="grc">στην Πόλι(ν)</span>; anlamı büyük olasılıkla “Şehir’de”, belki “Şehre”. Adın doğrudan “Konstantinopolis”in kısalmasından
            geldiği görüşü bugün eskimiş sayılıyor. “İslambol”, adın anlamını açıklamaz; sonradan yapılmış bir söz oyunudur.
          </p>
        </section>

        <section>
          <h3 className="t-eyebrow text-gold">Arka plandaki gravür</h3>
          <p className="mt-2 text-[16px]">
            Giovanni Andrea Vavassore, <i>Byzantium sive Constantinopolis</i>, ağaç baskı, yaklaşık 1535 (Germanisches Nationalmuseum, Nürnberg). Fethin ardından şehri gösterir:
            Yedikule (“büyük Türk’ün hazinesi”), Ayasofya ve Fatih’in yaptırdığı yeni saray, yani Topkapı. Kamu malı; Wikimedia Commons.
          </p>
        </section>

        <section>
          <h3 className="t-eyebrow text-gold">Kaynaklar</h3>
          <ul className="mt-2 space-y-1.5 text-[15px] text-muted">
            {SOURCES.map((s) => (
              <li key={s.label}>
                {s.href ? (
                  <a href={s.href} target="_blank" rel="noreferrer" className="underline decoration-line-strong underline-offset-2 hover:text-gold">
                    {s.label}
                  </a>
                ) : (
                  s.label
                )}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </ResponsiveDialog>
  );
}
