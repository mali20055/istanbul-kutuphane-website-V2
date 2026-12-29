# Deneme paketinin yerel sunucusu. Windows PowerShell 5.1 ile, ek kurulum olmadan çalışır.
# Yalnız 127.0.0.1 dinlenir: yönetici izni ve güvenlik duvarı izni gerekmez.
# Bu dosya UTF-8 BOM ile kaydedilmelidir, yoksa 5.1 Türkçe harfleri bozar.
param([int]$Port = 8960, [switch]$TarayiciAcma)
$ErrorActionPreference = 'Stop'

function Yaz($satir, $renk = 'Gray') { Write-Host ('  ' + $satir) -ForegroundColor $renk }
# 20: neden ekrana yazıldı. 1 ise betik hiç başlayamamıştır, onu BASLAT.bat anlatır.
function Dur($satirlar) {
  Write-Host ''
  foreach ($s in $satirlar) { Yaz $s 'Yellow' }
  Write-Host ''
  try { [void](Read-Host '  Kapatmak için Enter') } catch {}
  exit 20
}

if ($PSVersionTable.PSVersion.Major -lt 5) { Dur 'Bu paket Windows 10 veya 11 ister.' }
if ($ExecutionContext.SessionState.LanguageMode -ne 'FullLanguage') {
  Dur @('Bu bilgisayarın güvenlik ilkesi yerel sunucunun çalışmasına izin vermiyor.',
    'İş ya da okul bilgisayarlarında olur. Paketi kendi bilgisayarında dene.')
}

# C# 5: Windows PowerShell 5.1'in Add-Type derleyicisi daha yenisini anlamaz.
$kaynak = @'
using System;
using System.Collections.Generic;
using System.Globalization;
using System.IO;
using System.Net;
using System.Net.Sockets;
using System.Text;
using System.Threading;

public sealed class YerelSunucu
{
    static readonly Dictionary<string, string> Turler = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase)
    {
        {".html", "text/html; charset=utf-8"}, {".js", "text/javascript; charset=utf-8"}, {".mjs", "text/javascript; charset=utf-8"},
        {".json", "application/json; charset=utf-8"}, {".css", "text/css; charset=utf-8"}, {".wasm", "application/wasm"},
        {".webp", "image/webp"}, {".png", "image/png"}, {".jpg", "image/jpeg"}, {".svg", "image/svg+xml"}, {".ico", "image/x-icon"},
        {".bin", "application/octet-stream"}, {".zip", "application/zip"}, {".csv", "text/csv; charset=utf-8"},
        {".mp3", "audio/mpeg"}, {".m4a", "audio/mp4"}, {".ogg", "audio/ogg"}, {".mp4", "video/mp4"}, {".webm", "video/webm"},
        {".glb", "model/gltf-binary"}, {".avif", "image/avif"}, {".woff2", "font/woff2"}, {".webmanifest", "application/manifest+json"}, {".vtt", "text/vtt; charset=utf-8"},
        {".txt", "text/plain; charset=utf-8"}, {".md", "text/plain; charset=utf-8"}
    };
    readonly TcpListener dinleyici;
    readonly string[] kokler;
    readonly int port;
    int acik;

    public int Port { get { return port; } }

    // kokler[0] paketin kendisi. Ötekiler yan klasörlere çıkarılmış parçalardır,
    // onlardan yalnız adı içerik özeti olan veri dosyaları okunur.
    public YerelSunucu(string[] klasorler, int ilk)
    {
        kokler = new string[klasorler.Length];
        for (int i = 0; i < klasorler.Length; i++)
            kokler[i] = Path.GetFullPath(klasorler[i]).TrimEnd('\\', '/') + Path.DirectorySeparatorChar;
        for (int p = ilk; ; p++)
        {
            bool sonuncu = p >= ilk + 60;
            TcpListener aday = new TcpListener(IPAddress.Loopback, sonuncu ? 0 : p);
            try
            {
                try { aday.ExclusiveAddressUse = true; } catch (NotSupportedException) { }
                aday.Start(128);
                dinleyici = aday;
                port = ((IPEndPoint)aday.LocalEndpoint).Port;
                break;
            }
            catch (SocketException)
            {
                try { aday.Stop(); } catch (SocketException) { }
                if (sonuncu) throw;
            }
        }
        Thread t = new Thread(Bekle);
        t.IsBackground = true;
        t.Start();
    }

    public void Kapat() { dinleyici.Stop(); }

    void Bekle()
    {
        while (true)
        {
            TcpClient c;
            try { c = dinleyici.AcceptTcpClient(); }
            catch (SocketException e)
            {
                if (e.SocketErrorCode == SocketError.ConnectionReset || e.SocketErrorCode == SocketError.ConnectionAborted) continue;
                return;
            }
            catch (InvalidOperationException) { return; }
            if (Interlocked.Increment(ref acik) > 200) { Interlocked.Decrement(ref acik); c.Close(); continue; }
            Thread t = new Thread(Konus, 256 * 1024);
            t.IsBackground = true;
            t.Start(c);
        }
    }

    void Konus(object nesne)
    {
        TcpClient c = (TcpClient)nesne;
        try
        {
            c.NoDelay = true;
            c.ReceiveTimeout = 120000;
            c.SendTimeout = 120000;
            using (NetworkStream akis = c.GetStream())
            {
                byte[] gelen = new byte[32768], giden = new byte[65536];
                int dolu = 0;
                while (true)
                {
                    int son;
                    while ((son = BaslikSonu(gelen, dolu)) < 0)
                    {
                        if (dolu == gelen.Length) return;
                        int n = akis.Read(gelen, dolu, gelen.Length - dolu);
                        if (n <= 0) return;
                        dolu += n;
                    }
                    string baslik = Encoding.ASCII.GetString(gelen, 0, son);
                    dolu -= son;
                    Buffer.BlockCopy(gelen, son, gelen, 0, dolu);
                    if (!Yanitla(akis, baslik.Split(new string[] { "\r\n" }, StringSplitOptions.None), giden)) return;
                }
            }
        }
        // Bir bağlantının hatası (kapanan sekme, okunamayan dosya) sunucuyu durdurmaz.
        catch (Exception) { }
        finally { c.Close(); Interlocked.Decrement(ref acik); }
    }

    static int BaslikSonu(byte[] b, int n)
    {
        for (int i = 3; i < n; i++)
            if (b[i] == 10 && b[i - 1] == 13 && b[i - 2] == 10 && b[i - 3] == 13) return i + 1;
        return -1;
    }

    static string Alan(string[] satirlar, string ad)
    {
        for (int i = 1; i < satirlar.Length; i++)
        {
            int k = satirlar[i].IndexOf(':');
            if (k > 0 && string.Equals(satirlar[i].Substring(0, k).Trim(), ad, StringComparison.OrdinalIgnoreCase))
                return satirlar[i].Substring(k + 1).Trim();
        }
        return "";
    }

    static bool Ozetli(string ad)
    {
        if (ad.Length < 20 || !ad.EndsWith(".bin", StringComparison.Ordinal)) return false;
        for (int i = 0; i < ad.Length - 4; i++)
            if (!((ad[i] >= '0' && ad[i] <= '9') || (ad[i] >= 'a' && ad[i] <= 'f'))) return false;
        return true;
    }

    // Adres yolunu dosyaya çevirir. Kökün dışına çıkan her yol reddedilir.
    string Bul(string yol)
    {
        if (yol.Length == 0 || yol[0] != '/' || yol.IndexOfAny(new char[] { '\\', ':', '\0' }) >= 0) return null;
        foreach (string parca in yol.Split('/')) if (parca == ".." || parca == ".") return null;
        string bagil = yol.TrimStart('/').Replace('/', Path.DirectorySeparatorChar);
        // Sayfa adresi (uzantısız): önce kendi HTML'i, yoksa "bu denemede yok" sayfası
        if (yol == "/") bagil = "index.html";
        else if (yol.LastIndexOf('.') < yol.LastIndexOf('/'))
        {
            bagil = bagil.TrimEnd(Path.DirectorySeparatorChar) + ".html";
            if (!File.Exists(kokler[0] + bagil)) bagil = "yok.html";
        }
        bool ozetli = Ozetli(yol.Substring(yol.LastIndexOf('/') + 1));
        for (int i = 0; i < kokler.Length && (i == 0 || ozetli); i++)
        {
            string dosya;
            try { dosya = Path.GetFullPath(kokler[i] + bagil); }
            catch (ArgumentException) { return null; }
            catch (NotSupportedException) { return null; }
            catch (PathTooLongException) { return null; }
            if (!dosya.StartsWith(kokler[i], StringComparison.Ordinal)) return null;
            if (File.Exists(dosya)) return dosya;
        }
        return null;
    }

    bool Yanitla(NetworkStream akis, string[] satirlar, byte[] tampon)
    {
        string[] istek = satirlar[0].Split(' ');
        if (istek.Length != 3 || !istek[2].StartsWith("HTTP/1.", StringComparison.Ordinal)) { Kisa(akis, "400 Bad Request", false); return false; }
        string sahip = Alan(satirlar, "Host");
        if (sahip != "127.0.0.1:" + port && sahip != "localhost:" + port) { Kisa(akis, "403 Forbidden", false); return false; }
        bool yalnizBaslik = istek[0] == "HEAD";
        // Gövdeli istek beklenmez. Gövde okunmadığı için bağlantı da sürdürülmez.
        if (istek[0] != "GET" && !yalnizBaslik) { Kisa(akis, "405 Method Not Allowed", false); return false; }
        string baglanti = Alan(satirlar, "Connection");
        bool surer = istek[2] == "HTTP/1.1" ? baglanti.IndexOf("close", StringComparison.OrdinalIgnoreCase) < 0
            : baglanti.IndexOf("keep-alive", StringComparison.OrdinalIgnoreCase) >= 0;
        string yol = istek[1];
        int soru = yol.IndexOf('?');
        if (soru >= 0) yol = yol.Substring(0, soru);
        yol = Uri.UnescapeDataString(yol);
        string dosya = Bul(yol);
        if (dosya == null) { Kisa(akis, "404 Not Found", surer); return surer; }

        using (FileStream f = new FileStream(dosya, FileMode.Open, FileAccess.Read, FileShare.Read, 4096, FileOptions.SequentialScan))
        {
            bool ozetli = Ozetli(Path.GetFileName(dosya));
            string etiket = "\"" + f.Length.ToString("x", CultureInfo.InvariantCulture) + "-" + File.GetLastWriteTimeUtc(dosya).Ticks.ToString("x", CultureInfo.InvariantCulture) + "\"";
            bool ayni = Alan(satirlar, "If-None-Match") == etiket;
            string tur;
            if (!Turler.TryGetValue(Path.GetExtension(dosya), out tur)) tur = "application/octet-stream";
            // Video ve müzik parça parça istenir (Range: bytes=a-b)
            long bas0 = 0, uc = f.Length - 1;
            bool parcali = false;
            string aralik = Alan(satirlar, "Range");
            if (!ayni && aralik.StartsWith("bytes=", StringComparison.Ordinal) && aralik.IndexOf(',') < 0 && f.Length > 0)
            {
                string[] ab = aralik.Substring(6).Split('-');
                long x, z;
                if (ab.Length == 2 && long.TryParse(ab[0], NumberStyles.None, CultureInfo.InvariantCulture, out x))
                {
                    if (x < f.Length)
                    {
                        parcali = true;
                        bas0 = x;
                        if (long.TryParse(ab[1], NumberStyles.None, CultureInfo.InvariantCulture, out z) && z >= x && z < uc) uc = z;
                    }
                }
                else if (ab.Length == 2 && ab[0].Length == 0 && long.TryParse(ab[1], NumberStyles.None, CultureInfo.InvariantCulture, out z) && z > 0)
                {
                    parcali = true;
                    bas0 = Math.Max(0, f.Length - z);
                }
            }
            long kalan = f.Length == 0 ? 0 : uc - bas0 + 1;
            StringBuilder y = new StringBuilder(ayni ? "HTTP/1.1 304 Not Modified\r\n" : parcali ? "HTTP/1.1 206 Partial Content\r\n" : "HTTP/1.1 200 OK\r\n");
            if (!ayni) y.Append("Content-Type: ").Append(tur).Append("\r\nContent-Length: ").Append(kalan.ToString(CultureInfo.InvariantCulture)).Append("\r\nAccept-Ranges: bytes\r\n");
            if (parcali) y.Append("Content-Range: bytes ").Append(bas0.ToString(CultureInfo.InvariantCulture)).Append('-').Append(uc.ToString(CultureInfo.InvariantCulture)).Append('/').Append(f.Length.ToString(CultureInfo.InvariantCulture)).Append("\r\n");
            y.Append("ETag: ").Append(etiket).Append("\r\nCache-Control: ").Append(ozetli ? "public, max-age=31536000, immutable" : "no-cache").Append("\r\n");
            Ortak(y, surer);
            byte[] bas = Encoding.ASCII.GetBytes(y.ToString());
            akis.Write(bas, 0, bas.Length);
            if (ayni || yalnizBaslik) return surer;
            f.Seek(bas0, SeekOrigin.Begin);
            while (kalan > 0)
            {
                int n = f.Read(tampon, 0, (int)Math.Min(kalan, tampon.Length));
                if (n == 0) return false;
                akis.Write(tampon, 0, n);
                kalan -= n;
            }
        }
        return surer;
    }

    static void Ortak(StringBuilder y, bool surer)
    {
        y.Append("Cross-Origin-Opener-Policy: same-origin\r\nCross-Origin-Embedder-Policy: require-corp\r\nCross-Origin-Resource-Policy: same-origin\r\n");
        y.Append("X-Content-Type-Options: nosniff\r\nConnection: ").Append(surer ? "keep-alive" : "close").Append("\r\n\r\n");
    }

    static void Kisa(NetworkStream akis, string durum, bool surer)
    {
        StringBuilder y = new StringBuilder("HTTP/1.1 " + durum + "\r\nContent-Length: 0\r\nCache-Control: no-store\r\n");
        Ortak(y, surer);
        byte[] b = Encoding.ASCII.GetBytes(y.ToString());
        akis.Write(b, 0, b.Length);
    }

    // liste.txt: parça no, boyut, yol. Eksik ya da yarım kalmış parçaların numaralarını döndürür.
    public static int[] EksikParcalar(string[] klasorler, string liste)
    {
        SortedDictionary<int, bool> eksik = new SortedDictionary<int, bool>();
        foreach (string satir in File.ReadAllLines(liste, Encoding.UTF8))
        {
            string[] s = satir.Split('\t');
            if (s.Length != 3) continue;
            bool bulundu = false;
            foreach (string k in klasorler)
            {
                FileInfo f = new FileInfo(Path.Combine(k, s[2].Replace('/', Path.DirectorySeparatorChar)));
                if (f.Exists && f.Length == long.Parse(s[1], CultureInfo.InvariantCulture)) { bulundu = true; break; }
            }
            if (!bulundu) eksik[int.Parse(s[0], CultureInfo.InvariantCulture)] = true;
        }
        int[] sonuc = new int[eksik.Count];
        eksik.Keys.CopyTo(sonuc, 0);
        return sonuc;
    }
}
'@

# Varsayılan tarayıcı Chrome ya da Edge ise o açılır; değilse kurulu Chrome, sonra Edge aranır.
function TarayiciYolu {
  try {
    $secim = (Get-ItemProperty 'HKCU:\Software\Microsoft\Windows\Shell\Associations\UrlAssociations\http\UserChoice').ProgId
    if ($secim -match '^(ChromeHTML|MSEdgeHTM)') { return $null }
  } catch {}
  foreach ($ad in 'chrome.exe', 'msedge.exe') {
    foreach ($kok in 'HKCU:', 'HKLM:') {
      try {
        $yol = ([string](Get-Item "$kok\Software\Microsoft\Windows\CurrentVersion\App Paths\$ad").GetValue('')).Trim('"')
        if ($yol -and (Test-Path -LiteralPath $yol)) { return $yol }
      } catch {}
    }
  }
  return $null
}

try {
  try { $Host.UI.RawUI.WindowTitle = 'Şehrin Hikâyesi denemesi' } catch {}
  Write-Host ''
  Yaz 'Şehrin Hikâyesi denemesi' 'White'
  Write-Host ''
  $site = Join-Path $PSScriptRoot 'site'
  if (-not (Test-Path -LiteralPath (Join-Path $site 'tarih.html'))) {
    Dur @('Paketin dosyaları eksik.', 'ZIP dosyasına sağ tıkla, "Tümünü ayıkla" de. Çıkan klasördeki BASLAT dosyasını aç.')
  }
  Yaz 'Hazırlanıyor…'
  Add-Type -TypeDefinition $kaynak -Language CSharp

  # Her ZIP ayrı klasöre çıkarılmışsa parçalar yan yana durur: hepsini bul.
  $paket = Split-Path -Parent $PSScriptRoot
  $klasorler = @($site)
  $ust = Split-Path -Parent $paket
  if ($ust) {
    $adaylar = @(Get-ChildItem -LiteralPath $ust -Directory -Filter 'Sehrin-Hikayesi*' -ErrorAction SilentlyContinue | ForEach-Object { $_.FullName })
    $dis = Split-Path -Parent $ust
    if ($dis) {
      $adaylar += @(Get-ChildItem -LiteralPath $dis -Directory -Filter 'Sehrin-Hikayesi*' -ErrorAction SilentlyContinue |
        ForEach-Object { Join-Path $_.FullName 'Sehrin-Hikayesi' })
    }
    foreach ($a in $adaylar) {
      $s = Join-Path (Join-Path $a 'dosyalar') 'site'
      if ($a -ne $paket -and (Test-Path -LiteralPath $s)) { $klasorler += $s }
    }
  }
  $liste = Join-Path $PSScriptRoot 'liste.txt'
  if (Test-Path -LiteralPath $liste) {
    $eksik = @([YerelSunucu]::EksikParcalar([string[]]$klasorler, $liste))
    if ($eksik.Count -and $eksik[0] -eq 0) {
      Dur @('Paketin bazı dosyaları eksik ya da yarım.', 'ZIP dosyasını yeniden indir, sağ tıklayıp "Tümünü ayıkla" de ve BASLAT dosyasını yeniden aç.')
    }
    if ($eksik.Count) {
      Dur @(('Eksik parça: ' + (($eksik | ForEach-Object { "Sehrin-Hikayesi-$_.zip" }) -join ', ')),
        'Bu dosyayı da ötekilerin yanına indir, sağ tıklayıp "Tümünü ayıkla" de.',
        'Sonra BASLAT dosyasını yeniden aç. Ayıkladıysan yarım inmiş olabilir: yeniden indir.')
    }
  }

  $sunucu = New-Object YerelSunucu -ArgumentList ([string[]]$klasorler), $Port
  $adres = 'http://127.0.0.1:' + $sunucu.Port + '/tarih'
  if (-not $TarayiciAcma) {
    try {
      $program = TarayiciYolu
      if ($program) { Start-Process -FilePath $program -ArgumentList $adres } else { Start-Process $adres }
    } catch {}
  }
  Yaz 'Açık. Tarayıcında yeni bir sekme açılıyor.' 'Green'
  Yaz ('Açılmazsa bu adresi Chrome ya da Edge''e yaz:  ' + $adres)
  Write-Host ''
  Yaz 'Gezerken bu pencere açık kalsın, küçültebilirsin.'
  Yaz 'İşin bitince pencereyi kapat; deneme de kapanır.'
  while ($true) { Start-Sleep -Seconds 3600 }
} catch {
  Dur @('Deneme açılamadı.', ('Neden: ' + $_.Exception.Message), 'Bu pencerenin ekran görüntüsünü gönder.')
}
