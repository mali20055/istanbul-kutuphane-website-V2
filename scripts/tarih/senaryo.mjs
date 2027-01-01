// lib/tarih/film.ts → docs/arastirma/tarih-senaryo.md (okunur senaryo).
// Çalıştır: node --experimental-strip-types scripts/tarih/senaryo.mjs
import { writeFileSync } from 'node:fs';
import { CHAPTERS, OPENING, CLOSING, VIEWS, MARKS, FILM_TITLE } from '../../lib/tarih/film.ts';
import { ERAS, placesOf } from '../../lib/tarih/atlas.ts';

const stageText = (s) => {
  switch (s.k) {
    case 'acilis': return 'Açılış künyesi: başlık, “İzle” düğmesi; arkada yarımadanın 3B görüntüsü';
    case 'epigraf': return 'Karanlık; Herodotos’un cümlesi harf harf belirir';
    case 'sahne': return `Canlı sahne **${s.id}** (çekim: ${s.an})`;
    case 'video': return `Video: **${s.v}**`;
    case 'harita': {
      const v = VIEWS[s.view];
      const parts = [`Harita **${s.view}** (${(v.w / 1000).toFixed(1)}×${(v.h / 1000).toFixed(1)} km)`];
      if (s.layers?.length) parts.push(`katmanlar: ${s.layers.join(', ')}`);
      if (s.draw?.length) parts.push(`çizilerek gelir: ${s.draw.join(', ')}`);
      if (s.marks?.length) parts.push(`işaretler: ${s.marks.map((m) => MARKS[m].label).join(', ')}`);
      if (s.tint) parts.push(`ışık: ${s.tint}`);
      return parts.join(' · ');
    }
    case 'gorsel': return `Görsel **${s.img}** (Ken Burns: ${s.kb ?? 'in'})`;
    case 'siluet': return `Silüet, Salacak’tan: **${s.upto}**${s.fire ? ' + yangın ışığı' : ''}`;
    case 'ayasofya': return 'Ayasofya kesiti çizilir: kemerler → pandantifler → 40 pencere → kubbe';
    case 'hipodrom': return 'Hipodrom planı: pist, spina, Dikilitaş, Yılanlı Sütun, Örme Dikilitaş';
    case 'grafik': return `Grafik: **${s.g}** (yalnız kaynaklı noktalar)`;
    case 'adlar': return `Adlar sahnesi: **${s.set}**`;
    case 'atlas': return 'Şehrin haritası: dönem seçilir, yerlere dokunulur (aşağıda “Şehrin haritası”); altında katlanır künye';
  }
};

const beat = (b, i) => {
  const out = [`**${i}. ${b.id}** · ${stageText(b.stage)}${b.tag ? ` · _[${b.tag}]_` : ''}`];
  if (b.quote) out.push(`> ${b.quote.orig ? `${b.quote.orig}  \n> ` : ''}${b.quote.t}  \n> — ${b.quote.by}`);
  if (b.text) out.push(b.text.replace(/\n\n/g, '  \n'));
  if (b.note) out.push(`_Görsel notu: ${b.note}_`);
  if (b.card) out.push(`> **Biliyor muydunuz?** ${b.card.t} _(${b.card.src})_`);
  return out.join('\n\n');
};

let md = `# ${FILM_TITLE}: senaryo

\`/tarih\` sayfasının senaryosu. **Bu dosya üretilir**: kaynağı \`lib/tarih/film.ts\`; değiştirmek için oradaki metni
düzeltip \`node --experimental-strip-types scripts/tarih/senaryo.mjs\` çalıştırın. Her bilginin dayanağı
\`docs/arastirma/istanbul-tarihi.md\` dosyasında (bölüm numaraları §, kaynaklar K).

## Kurgu

- **Biçim**: belgesel. Açılış, on yedi bölüm, kapanış. Her bölüm bir künyeyle açılır: bölüm numarası, dönemin adı,
  tarih aralığı ve **şehrin o dönemdeki adı**. Ardından birkaç “an” gelir; her anın bir sahnesi ve kısa bir metni var.
- **Sahne**: ekranın tamamı karanlık bir sinema salonu. Üstünde sırayla harita, görsel, video, silüet ya da çizim.
  Metin masaüstünde solda, telefonda altta, sahnenin üstünde okunur.
- **Tek harita**: bütün sayfa boyunca aynı harita (gerçek yükselti verisinden kabartma) yaşar; kamera bölümler arasında
  kayar ve yakınlaşır, her bölüm ona bir çizgi ekler (araştırma §20, §25). Böylece izleyen kişi aynı şehri, katman
  katman görür.
- **Geçişler**: aynı türden iki sahne arasında kamera hareketi (harita → harita), farklı türler arasında yavaş bir
  karartma ve aydınlanma; bölüm künyesinde başlık harf harf belirir. Uzak bir bölüme atlarken ekran tek bir yumuşak
  kesmeyle değişir (View Transitions).
- **İzleme modu**: “İzle” düğmesi sunumu kendi kendine oynatır; her an metninin uzunluğuna göre (dakikada ~180 sözcük
  okuma hızıyla) ekranda kalır. Duraklat, devam et, önceki/sonraki, hız (0,75×, 1×, 1,25×, 1,5×), tam ekran.
  Klavye: boşluk, ← →, F, Esc. Telefonda sola/sağa kaydırma önceki/sonraki an.
- **Elle kaydırma**: her an bir ekran yüksekliğinde; normal kaydırma sahneleri sırayla değiştirir.
- **Hareketi azalt**: kamera hareketleri, Ken Burns, çizim ve harf animasyonları kapanır; sahneler yumuşak geçişle
  değişir, videolar oynamaz (afişleri durur).
- **Videolar**: ${'`ucus`'} (açılış: Karadeniz ağzından yarımadaya, sonu haritanın ilk karesi), ${'`bogaz`'} (Dareios:
  Boğaz’ın en dar yerine iniş), ${'`gemiler`'} (1453: şematik güzergâh boyunca kabartma üstünde uçuş), ${'`lorichs`'}
  (1559 panoramasında yavaş yolculuk). Hepsi gerçek veriden ya da kamu malı eserden üretildi; yapay zekâyla tarihî
  görüntü üretilmedi (araştırma §26).
- **Kartlar**: “Biliyor muydunuz?” kartları yalnız belgeli ya da açıkça etiketlenmiş bilgiden (araştırma §19).
- **Etiketler**: _[rivayet]_, _[tartışmalı]_, _[geç kaynak]_, _[hesap]_, _[şematik]_, _[tek kaynak]_ sayfada da görünür.

## Açılış

${OPENING.map((b, i) => beat(b, i + 1)).join('\n\n')}
`;

for (const c of CHAPTERS) {
  md += `\n## ${c.num}. ${c.title} · ${c.dates}\n\n`;
  md += `**Şehrin adı:** ${c.name}${c.nameNote ? ` (${c.nameNote})` : ''}${c.rulers ? `  \n**Yönetenler:** ${c.rulers}` : ''}\n\n`;
  md += c.beats.map((b, i) => beat(b, i + 1)).join('\n\n') + '\n';
}

md += `\n## Kapanış\n\n${CLOSING.map((b, i) => beat(b, i + 1)).join('\n\n')}\n`;
md += `\n## Şehrin haritası\n\nKapanıştaki etkileşimli harita (\`lib/tarih/atlas.ts\`). Her dönemde o çağın yerleri; bir yere dokununca kamera
oraya iner ve aşağıdaki metin açılır. “Belgeselde izle”, yeri anlatan ana götürür.\n`;
for (const e of ERAS) {
  md += `\n### ${e.name} · ${e.span}\n\n${e.text}\n\n_Katmanlar: ${e.layers.join(', ')}_\n`;
  for (const p of placesOf(e.id)) md += `\n**${p.name}** (${p.sub})${p.beat ? ` · an: \`${p.beat}\`` : ''}  \n${p.text}\n`;
}
md += `\n---\n\nToplam: ${CHAPTERS.length} bölüm, ${CHAPTERS.reduce((n, c) => n + c.beats.length, 0) + OPENING.length + CLOSING.length} an, ${[...OPENING, ...CHAPTERS.flatMap((c) => c.beats), ...CLOSING].filter((b) => b.card).length} kart.\n`;

writeFileSync(new URL('../../docs/arastirma/tarih-senaryo.md', import.meta.url), md);
console.log('yazıldı: docs/arastirma/tarih-senaryo.md');
