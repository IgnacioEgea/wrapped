// YouTube: historial de reproducciones de Google Takeout (watch-history.json / historial-de-reproducciones.json).
// Cada entrada es un vídeo abierto. No incluye cuánto se vio, así que la duración se estima.

export const EST_VIDEO_MIN = 7;
export const EST_SONG_MIN = 3.5;

// Prefijos y sufijos con los que Takeout escribe «Has visto…» en distintos idiomas.
const PREFIXES = [
  /^Watched\s+/i, /^Has visto\s+/i, /^Viste\s+/i, /^Vous avez regardé\s+/i, /^Hai guardato\s+/i,
  /^Assistiu a\s+/i, /^Assistiu\s+/i, /^Has vist\s+/i, /^Ikusi duzu\s+/i, /^Viu\s+/i, /^Je hebt\s+/i,
];
const SUFFIXES = [/\s+angesehen$/i, /\s+bekeken$/i, /\s+gekeken$/i];

const isWatchUrl = (u) => typeof u === 'string' && /youtube\.com\/watch\?|youtu\.be\//.test(u);

export function looksLikeYouTube(json) {
  if (!Array.isArray(json) || !json.length) return false;
  const sample = json.slice(0, 50).filter((x) => x && typeof x === 'object');
  return sample.some((x) => 'time' in x && 'header' in x && (isWatchUrl(x.titleUrl) || /YouTube/i.test(String(x.header))));
}

export function cleanTitle(raw) {
  let t = String(raw || '').trim();
  for (const re of PREFIXES) if (re.test(t)) { t = t.replace(re, ''); break; }
  for (const re of SUFFIXES) t = t.replace(re, '');
  return t.trim();
}

export function parseYouTube(json) {
  const events = [];
  for (const r of json) {
    if (!r || !isWatchUrl(r.titleUrl)) continue; // búsquedas, vídeos eliminados, visitas a canales
    if (Array.isArray(r.details) && r.details.some((d) => /Google Ads|anuncios de Google|Google Ads/i.test(d?.name || ''))) continue; // anuncios
    const t = Date.parse(r.time);
    if (Number.isNaN(t)) continue;
    const music = /YouTube Music/i.test(String(r.header)) || /music\.youtube\.com/.test(r.titleUrl);
    const channel = (r.subtitles && r.subtitles[0] && r.subtitles[0].name) || '—';
    const title = cleanTitle(r.title);
    if (!title || title === r.titleUrl) continue;
    events.push({
      t,
      ms: (music ? EST_SONG_MIN : EST_VIDEO_MIN) * 60000,
      kind: music ? 'music' : 'video',
      title,
      group: channel.replace(/\s+-\s+Topic$/i, ''),
      estimated: true,
    });
  }
  return { platform: 'youtube', variant: 'takeout', events };
}

// Takeout exporta por defecto en HTML: lo detectamos para explicar cómo pedirlo en JSON.
export function looksLikeYouTubeHtml(text) {
  return /<html/i.test(text.slice(0, 2000)) && /youtube\.com\/watch/i.test(text.slice(0, 200000));
}
