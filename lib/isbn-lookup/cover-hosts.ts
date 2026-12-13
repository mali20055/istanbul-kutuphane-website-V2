// Kapak aracısının (/api/isbn/kapak) ulaşabileceği sunucular. Yalnız https, kullanıcı adı/port yok.
const ALLOWED = [/^books\.google\.(com|com\.tr)$/, /^books\.googleusercontent\.com$/, /^[a-z0-9-]+\.googleusercontent\.com$/, /^covers\.openlibrary\.org$/, /^archive\.org$/, /^[a-z0-9-]+(\.[a-z0-9-]+)*\.archive\.org$/];

export function allowedCoverUrl(raw: string): URL | null {
  try {
    const u = new URL(raw);
    if (u.protocol !== 'https:' || u.username || u.password || u.port) return null;
    return ALLOWED.some((r) => r.test(u.hostname)) ? u : null;
  } catch {
    return null;
  }
}
