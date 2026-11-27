// Netflix: ViewingActivity.csv (descarga completa de datos) y NetflixViewingHistory.csv (página de la cuenta).
import { csvToObjects } from './csv.js';

const SERIES_SEGMENT = /^(season|temporada|temp\.|staffel|saison|stagione|parte|part|volume|volumen|vol\.|libro|book|chapter|cap[ií]tulo|serie limitada|limited series|miniserie|miniseries|collection|colecci[oó]n|series|serie|episod(e|io)|cap\.)\b/i;
const EPISODE_SUFFIX = /\((episode|episodio|ep\.|cap[ií]tulo)\s*\d+\)\s*$/i;

export const EST_EPISODE_MIN = 45;
export const EST_MOVIE_MIN = 105;

export function looksLikeNetflix(header) {
  const h = header.map((x) => x.toLowerCase());
  if (h.includes('start time') && h.includes('duration') && h.includes('title')) return 'activity';
  if (h.length >= 2 && h[0] === 'title' && h[1] === 'date') return 'history';
  return null;
}

export function splitTitle(raw) {
  const title = raw.trim();
  const parts = title.split(/:\s+/);
  const isSeries = EPISODE_SUFFIX.test(title) || (parts.length >= 2 && parts.slice(1).some((p) => SERIES_SEGMENT.test(p))) || parts.length >= 3;
  if (isSeries) return { kind: 'episode', group: parts[0], title: parts.slice(1).join(': ') || title };
  return { kind: 'movie', group: title, title };
}

function parseDuration(s) {
  const m = /^(\d+):(\d{1,2}):(\d{1,2})$/.exec(s.trim());
  if (!m) return 0;
  return ((+m[1] * 60 + +m[2]) * 60 + +m[3]) * 1000;
}

// Fechas tipo 31/12/23, 12/31/2023, 31.12.2023 o 2023-12-31. Detecta el orden día/mes con todas las filas.
function makeDateParser(samples, preferDayFirst) {
  let dayFirst = preferDayFirst;
  for (const s of samples) {
    const m = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{2,4})$/.exec(s);
    if (!m) continue;
    if (+m[1] > 12) { dayFirst = true; break; }
    if (+m[2] > 12) { dayFirst = false; break; }
  }
  return (s) => {
    s = s.trim();
    let m = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(s);
    if (m) return new Date(+m[1], +m[2] - 1, +m[3], 21, 0).getTime();
    m = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{2,4})$/.exec(s);
    if (!m) return NaN;
    let y = +m[3];
    if (y < 100) y += 2000;
    const d = dayFirst ? +m[1] : +m[2];
    const mo = dayFirst ? +m[2] : +m[1];
    // Sin hora: se fija a las 21:00 locales solo para agrupar por día.
    return new Date(y, mo - 1, d, 21, 0).getTime();
  };
}

export function parseNetflix(text, { preferDayFirst = true } = {}) {
  const { header, items } = csvToObjects(text);
  const variant = looksLikeNetflix(header);
  const events = [];
  const profiles = new Set();
  if (variant === 'activity') {
    for (const r of items) {
      if (r['Supplemental Video Type']) continue; // tráileres, avances, etc.
      const ms = parseDuration(r['Duration'] || '');
      if (ms < 60000) continue;
      const t = Date.parse(String(r['Start Time']).replace(' ', 'T') + 'Z');
      if (Number.isNaN(t)) continue;
      const info = splitTitle(r['Title'] || '');
      const profile = r['Profile Name'] || '';
      profiles.add(profile);
      events.push({ t, ms, ...info, profile });
    }
  } else if (variant === 'history') {
    const keyT = header[0], keyD = header[1];
    const parseDate = makeDateParser(items.map((r) => r[keyD]), preferDayFirst);
    for (const r of items) {
      const t = parseDate(r[keyD] || '');
      if (Number.isNaN(t) || !r[keyT]) continue;
      const info = splitTitle(r[keyT]);
      const ms = (info.kind === 'movie' ? EST_MOVIE_MIN : EST_EPISODE_MIN) * 60000;
      events.push({ t, ms, ...info, estimated: true, noTime: true });
    }
  }
  return { platform: 'netflix', variant, events, profiles: [...profiles].filter(Boolean) };
}
