// Cálculo de todas las cifras del Wrapped a partir de eventos normalizados.
// Evento: { t (ms epoch, inicio), ms (duración), kind, title, group, sub?, skipped?, estimated?, noTime?, profile? }

const DAY = 86400000;

export function dayIndex(t) {
  const d = new Date(t);
  return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY);
}
export function dayFromIndex(i) {
  const d = new Date(i * DAY);
  return new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 12);
}

export function getPeriods(events) {
  if (!events.length) return [];
  const first = events[0].t;
  const last = events[events.length - 1].t;
  const periods = [];
  const from12 = last - 365 * DAY;
  periods.push({ id: 'last12', from: Math.max(from12, first), to: last + 1 });
  const y0 = new Date(first).getFullYear();
  const y1 = new Date(last).getFullYear();
  for (let y = y1; y >= y0; y--) {
    periods.push({ id: 'y' + y, year: y, from: new Date(y, 0, 1).getTime(), to: new Date(y + 1, 0, 1).getTime() });
  }
  periods.push({ id: 'all', from: first, to: last + 1 });
  return periods;
}

function topBy(map, n, key) {
  return [...map.values()].sort((a, b) => b[key] - a[key] || b.ms - a.ms).slice(0, n);
}

export function computeStats(allEvents, platform, period) {
  const events = allEvents.filter((e) => e.t >= period.from && e.t < period.to);
  const isMusic = platform === 'spotify';
  const isYT = platform === 'youtube';
  const hasTitles = isMusic || isYT;
  const s = { platform, period, count: events.length, empty: events.length === 0 };
  if (s.empty) return s;

  s.firstT = events[0].t;
  s.lastT = events[events.length - 1].t;
  s.estimated = events.some((e) => e.estimated);
  s.hasTime = !events.some((e) => e.noTime);
  s.totalMs = events.reduce((a, e) => a + e.ms, 0);
  s.hours = s.totalMs / 3600000;
  s.minutes = Math.round(s.totalMs / 60000);
  s.musicMs = events.filter((e) => e.kind === 'music').reduce((a, e) => a + e.ms, 0);
  s.podcastMs = events.filter((e) => e.kind === 'podcast').reduce((a, e) => a + e.ms, 0);
  if (isYT) s.ytMusic = events.filter((e) => e.kind === 'music').length;

  // Agrupar por artista/serie y por canción/título
  const groups = new Map();
  const titles = new Map();
  const mainKind = isMusic ? 'music' : null;
  for (const e of events) {
    if (mainKind && e.kind !== mainKind) continue;
    const g = groups.get(e.group) || { name: e.group, ms: 0, count: 0, kind: e.kind, titles: new Set() };
    g.ms += e.ms; g.count++; g.titles.add(e.title);
    groups.set(e.group, g);
    if (hasTitles) {
      const k = e.title + '\u0000' + e.group;
      const tt = titles.get(k) || { name: e.title, group: e.group, ms: 0, count: 0 };
      tt.ms += e.ms;
      if (isYT || e.ms >= 30000) tt.count++;
      titles.set(k, tt);
    }
  }
  s.topGroups = topBy(groups, 5, isYT ? 'count' : 'ms').map((g) => ({ name: g.name, ms: g.ms, count: g.count, kind: g.kind, distinct: g.titles.size }));
  s.topTitles = hasTitles ? topBy(titles, 5, 'count') : [];
  s.distinctGroups = groups.size;
  s.distinctTitles = hasTitles ? titles.size : events.length;
  if (!hasTitles) {
    s.episodes = events.filter((e) => e.kind === 'episode').length;
    s.movies = events.filter((e) => e.kind === 'movie').length;
  }

  // Podcast principal (Spotify)
  if (isMusic) {
    const pods = new Map();
    for (const e of events) if (e.kind === 'podcast') {
      const p = pods.get(e.group) || { name: e.group, ms: 0, count: 0 };
      p.ms += e.ms; p.count++; pods.set(e.group, p);
    }
    s.topPodcast = topBy(pods, 1, 'ms')[0] || null;
  }

  // Día de la semana (lunes = 0) y hora
  s.weekday = new Array(7).fill(0);
  s.hour = new Array(24).fill(0);
  const perDay = new Map();
  const perDayCount = new Map();
  for (const e of events) {
    const d = new Date(e.t);
    s.weekday[(d.getDay() + 6) % 7] += e.ms;
    if (s.hasTime) s.hour[d.getHours()] += e.ms;
    const di = dayIndex(e.t);
    perDay.set(di, (perDay.get(di) || 0) + e.ms);
    perDayCount.set(di, (perDayCount.get(di) || 0) + 1);
  }
  s.favWeekday = s.weekday.indexOf(Math.max(...s.weekday));
  s.favHour = s.hasTime ? s.hour.indexOf(Math.max(...s.hour)) : null;
  s.weekdayShare = s.weekday[s.favWeekday] / s.totalMs;

  // Rachas
  const days = [...perDay.keys()].sort((a, b) => a - b);
  let best = { len: 1, start: days[0], end: days[0] };
  let cur = { len: 1, start: days[0] };
  for (let i = 1; i < days.length; i++) {
    if (days[i] === days[i - 1] + 1) cur.len++;
    else cur = { len: 1, start: days[i] };
    if (cur.len > best.len) best = { len: cur.len, start: cur.start, end: days[i] };
  }
  s.streak = { len: best.len, start: dayFromIndex(best.start), end: dayFromIndex(best.end), startIdx: best.start, endIdx: best.end };
  s.activeDays = days.length;
  const spanDays = Math.max(1, Math.round((Math.min(period.to, allEvents[allEvents.length - 1].t + 1) - Math.max(period.from, allEvents[0].t)) / DAY));
  s.spanDays = spanDays;
  // Mapa de actividad diaria para dibujar la racha
  s.perDay = perDay;

  // Día récord
  let peak = null;
  for (const [di, ms] of perDay) if (!peak || ms > peak.ms) peak = { di, ms };
  s.peakDay = { date: dayFromIndex(peak.di), ms: peak.ms, count: perDayCount.get(peak.di) };
  if (isYT) {
    let pc = null;
    for (const [di, n] of perDayCount) if (!pc || n > pc.n) pc = { di, n };
    s.peakCount = { date: dayFromIndex(pc.di), n: pc.n };
  }

  s.facts = isYT ? buildYouTubeFacts(events, s) : buildFacts(events, s, isMusic);
  return s;
}

function buildYouTubeFacts(events, s) {
  const facts = [];
  const perDayTitle = new Map();
  for (const e of events) {
    const k = dayIndex(e.t) + '\u0000' + e.title + '\u0000' + e.group;
    const v = perDayTitle.get(k) || { n: 0, e };
    v.n++; perDayTitle.set(k, v);
  }
  let rep = null;
  for (const [k, v] of perDayTitle) if (!rep || v.n > rep.n) rep = { ...v, di: +k.split('\u0000')[0] };
  if (rep && rep.n >= 3) facts.push({ id: 'ytRepeat', n: rep.n, title: rep.e.title, group: rep.e.group, date: dayFromIndex(rep.di), score: rep.n / 3 });
  if (s.hasTime) {
    const night = s.hour.slice(0, 6).reduce((a, b) => a + b, 0) / s.totalMs;
    if (night >= 0.08) facts.push({ id: 'ytNight', pct: night, score: night * 8 });
  }
  facts.push({ id: 'ytPeak', date: s.peakCount.date, n: s.peakCount.n, score: 1 + s.peakCount.n / 40 });
  facts.push({ id: 'ytVariety', n: s.distinctGroups, titles: s.distinctTitles, score: 1.2 });
  if (s.topGroups[0]) {
    const share = s.topGroups[0].count / s.count;
    facts.push({ id: 'ytLoyal', pct: share, name: s.topGroups[0].name, score: share * 12 });
  }
  if (s.ytMusic && s.ytMusic / s.count > 0.08) facts.push({ id: 'ytMusic', n: s.ytMusic, pct: s.ytMusic / s.count, score: 1.4 });
  facts.push({ id: 'activeDays', n: s.activeDays, of: s.spanDays, score: s.activeDays / s.spanDays > 0.85 ? 2 : 0.9 });
  return facts.sort((a, b) => b.score - a.score);
}

function buildFacts(events, s, isMusic) {
  const facts = [];
  // Repeticiones de una misma canción / maratón de una serie en un solo día
  const perDayTitle = new Map();
  for (const e of events) {
    if (isMusic && (e.kind !== 'music' || e.ms < 30000)) continue;
    if (!isMusic && e.kind !== 'episode') continue;
    const k = dayIndex(e.t) + '\u0000' + (isMusic ? e.title + '\u0000' + e.group : e.group);
    const v = perDayTitle.get(k) || { n: 0, e };
    v.n++; perDayTitle.set(k, v);
  }
  let rep = null;
  for (const [k, v] of perDayTitle) if (!rep || v.n > rep.n) rep = { ...v, di: +k.split('\u0000')[0] };
  if (rep && rep.n >= 4) {
    facts.push(isMusic
      ? { id: 'repeat', n: rep.n, title: rep.e.title, group: rep.e.group, date: dayFromIndex(rep.di), score: rep.n / 4 }
      : { id: 'binge', n: rep.n, group: rep.e.group, date: dayFromIndex(rep.di), score: rep.n / 3 });
  }
  // Noctámbulo: porcentaje entre 00:00 y 05:59
  if (s.hasTime) {
    const night = s.hour.slice(0, 6).reduce((a, b) => a + b, 0) / s.totalMs;
    const morning = s.hour.slice(6, 10).reduce((a, b) => a + b, 0) / s.totalMs;
    if (night >= 0.08) facts.push({ id: 'night', pct: night, score: night * 8 });
    else if (morning >= 0.18) facts.push({ id: 'morning', pct: morning, score: morning * 4 });
  }
  // Día récord
  facts.push({ id: 'peak', date: s.peakDay.date, hours: s.peakDay.ms / 3600000, score: 1 + s.peakDay.ms / 3600000 / 10 });
  if (isMusic) {
    // Canciones saltadas
    const music = events.filter((e) => e.kind === 'music');
    const skipped = music.filter((e) => e.skipped).length;
    if (music.length > 50) facts.push({ id: 'skips', pct: skipped / music.length, n: skipped, score: skipped / music.length > 0.3 ? 2.2 : 0.8 });
    facts.push({ id: 'variety', n: s.distinctGroups, titles: s.distinctTitles, score: 1.2 });
    // Fidelidad: cuánto pesa el artista nº1
    if (s.topGroups[0]) {
      const share = s.topGroups[0].ms / (s.musicMs || s.totalMs);
      facts.push({ id: 'loyal', pct: share, name: s.topGroups[0].name, score: share * 10 });
    }
    if (s.topPodcast && s.podcastMs / s.totalMs > 0.05) facts.push({ id: 'podcast', name: s.topPodcast.name, hours: s.topPodcast.ms / 3600000, score: 1.5 });
  } else {
    facts.push({ id: 'shows', episodes: s.episodes, movies: s.movies, score: 1.1 });
    if (s.topGroups[0] && s.topGroups[0].kind === 'episode') facts.push({ id: 'topshow', name: s.topGroups[0].name, n: s.topGroups[0].count, score: 1.3 });
  }
  facts.push({ id: 'activeDays', n: s.activeDays, of: s.spanDays, score: s.activeDays / s.spanDays > 0.85 ? 2 : 0.9 });
  return facts.sort((a, b) => b.score - a.score);
}

// Equivalencias para la pantalla de horas totales: elige las que dan números "bonitos".
export const EQUIVALENCES = [
  { id: 'flightNY', hours: 8.5 },
  { id: 'lotr', hours: 11.4 },
  { id: 'caminoSantiago', hours: 200 },
  { id: 'marathon', hours: 4.5 },
  { id: 'movie', hours: 2 },
  { id: 'workweek', hours: 40 },
];
export function pickEquivalences(hours) {
  return EQUIVALENCES
    .map((e) => ({ ...e, n: hours / e.hours }))
    .filter((e) => e.n >= 1.5 && e.n <= 400)
    .sort((a, b) => Math.abs(Math.log10(a.n) - 1.1) - Math.abs(Math.log10(b.n) - 1.1))
    .slice(0, 3);
}
