'use client';
// Kök düzen çökerse (çok nadir): kendi belgesini çizer, genel stiller yüklenmez; bu yüzden satır içi stil.
export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="tr">
      <body style={{ margin: 0, minHeight: '100dvh', display: 'grid', placeItems: 'center', background: '#140d08', color: '#f3e8d2', fontFamily: 'Georgia, serif' }}>
        <title>Kitaplık açılamadı · İstanbul Kitaplığı</title>
        <main style={{ maxWidth: 460, padding: 24, textAlign: 'center' }}>
          <p style={{ color: '#d9ae48', letterSpacing: '.2em', fontSize: 12, textTransform: 'uppercase' }}>Bir aksilik</p>
          <h1 style={{ fontSize: 36, fontWeight: 600, lineHeight: 1.1, margin: '12px 0' }}>Kitaplık açılamadı.</h1>
          <p style={{ color: '#cdb89a', fontSize: 17, lineHeight: 1.5 }}>Sayfayı yeniden yüklemek çoğu zaman yeter. Kitap kayıtları bundan etkilenmez.</p>
          <button
            type="button"
            onClick={() => retry()}
            style={{ marginTop: 20, minHeight: 44, padding: '0 20px', border: 0, borderRadius: 10, background: '#d9ae48', color: '#1a1006', fontSize: 15, fontWeight: 700, cursor: 'pointer' }}
          >
            Yeniden dene
          </button>
        </main>
      </body>
    </html>
  );
}
