// Generador de datos de ejemplo realistas, con semilla fija para que el demo siempre muestre lo mismo.
// Produce exactamente el mismo formato que las exportaciones reales, así el demo pasa por los mismos lectores.

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function weighted(r, items, weightFn) {
  const ws = items.map(weightFn);
  const total = ws.reduce((a, b) => a + b, 0);
  let x = r() * total;
  for (let i = 0; i < items.length; i++) { x -= ws[i]; if (x <= 0) return items[i]; }
  return items[items.length - 1];
}
const pad = (n) => String(n).padStart(2, '0');

const ARTISTS = [
  ['Rosalía', 'MOTOMAMI', ['DESPECHÁ', 'SAOKO', 'CANDY', 'BIZCOCHITO', 'LA FAMA', 'HENTAI', 'CHICKEN TERIYAKI']],
  ['Bad Bunny', 'Un Verano Sin Ti', ['Tití Me Preguntó', 'Me Porto Bonito', 'Ojitos Lindos', 'Moscow Mule', 'Efecto', 'Neverita']],
  ['C. Tangana', 'El Madrileño', ['Tú Me Dejaste De Querer', 'Demasiadas Mujeres', 'Comerte Entera', 'Ingobernable', 'Nominao']],
  ['Arctic Monkeys', 'AM', ['Do I Wanna Know?', 'R U Mine?', 'Why\'d You Only Call Me When You\'re High?', 'Arabella', 'I Wanna Be Yours']],
  ['Tame Impala', 'Currents', ['The Less I Know The Better', 'Let It Happen', 'Eventually', 'New Person, Same Old Mistakes']],
  ['Frank Ocean', 'Blonde', ['Pink + White', 'Nights', 'Ivy', 'Self Control', 'Solo']],
  ['Quevedo', 'DONDE QUIERO ESTAR', ['Columbia', 'Playa del Inglés', 'Punto G', 'Kassandra']],
  ['Billie Eilish', 'HIT ME HARD AND SOFT', ['BIRDS OF A FEATHER', 'LUNCH', 'CHIHIRO', 'WILDFLOWER']],
  ['Vetusta Morla', 'Mapas', ['Copenhague', 'Maldita dulzura', 'Los días raros', 'Golpe maestro']],
  ['Daft Punk', 'Random Access Memories', ['Get Lucky', 'Instant Crush', 'Lose Yourself to Dance', 'Giorgio by Moroder']],
  ['Kendrick Lamar', 'GNX', ['Not Like Us', 'squabble up', 'luther', 'tv off']],
  ['Sabrina Carpenter', 'Short n\' Sweet', ['Espresso', 'Please Please Please', 'Taste', 'Bed Chem']],
  ['Hans Zimmer', 'Interstellar', ['Cornfield Chase', 'No Time for Caution', 'Day One', 'S.T.A.Y.']],
  ['Dua Lipa', 'Radical Optimism', ['Houdini', 'Training Season', 'Illusion']],
  ['Love of Lesbian', '1999', ['Club de fans de John Boy', 'Allí donde solíamos gritar', 'Incendios de nieve']],
  ['Bad Gyal', 'La Joia', ['Fiebre', 'Alocao', 'Chulo pt.2']],
  ['Aitana', 'Alpha', ['Los Ángeles', 'Las Babas', 'Akureyri']],
  ['Radiohead', 'In Rainbows', ['Weird Fishes/Arpeggi', 'Nude', 'Reckoner', 'House of Cards']],
  ['Massive Attack', 'Mezzanine', ['Teardrop', 'Angel', 'Inertia Creeps']],
  ['Lori Meyers', 'Impronta', ['Emborracharme', 'Mi realidad', 'Alta fidelidad']],
];
const PODCASTS = [
  ['La Ruina', ['Ep. 214 — Con público', 'Ep. 215 — La boda', 'Ep. 216 — El viaje']],
  ['Nadie Sabe Nada', ['La tortilla', 'El origami', 'Preguntas del público']],
  ['Design Matters with Debbie Millman', ['Paula Scher', 'Milton Glaser', 'Jessica Walsh']],
];

function sessionHour(r, weekend) {
  // Mezcla de picos: mañana (trabajo), tarde, noche; los fines de semana más tarde.
  const peaks = weekend ? [[12, 2, 1], [19, 2.5, 1.5], [0.5, 1.5, 0.8]] : [[9.5, 1.5, 1.4], [16, 2, 1], [22.5, 1.5, 1.3]];
  const p = weighted(r, peaks, (x) => x[2]);
  const h = p[0] + (r() + r() + r() - 1.5) * p[1];
  return ((h % 24) + 24) % 24;
}

export function makeSpotifyDemo({ end = new Date(2025, 10, 20), months = 20, seed = 7 } = {}) {
  const r = rng(seed);
  const out = [];
  const start = new Date(end); start.setMonth(start.getMonth() - months);
  // Popularidad de artistas con deriva lenta (un artista "del año" que sube)
  const base = ARTISTS.map((_, i) => 1 / Math.pow(i + 1.3, 0.95));
  // Racha de vacaciones sin escuchar
  const gapStart = new Date(end.getFullYear(), 7, 4).getTime();
  const gapEnd = gapStart + 6 * 864e5;
  for (let d = new Date(start); d < end; d.setDate(d.getDate() + 1)) {
    const t0 = d.getTime();
    if (t0 >= gapStart && t0 < gapEnd) continue;
    const weekend = d.getDay() === 0 || d.getDay() === 6;
    if (r() < (weekend ? 0.1 : 0.04)) continue; // días sin escuchar
    const progress = (t0 - start.getTime()) / (end - start);
    const sessions = 1 + Math.floor(r() * (weekend ? 3 : 4));
    for (let si = 0; si < sessions; si++) {
      const h = sessionHour(r, weekend);
      let ts = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0).getTime() + h * 3600e3;
      const podcast = r() < 0.12;
      if (podcast) {
        const [show, eps] = PODCASTS[Math.floor(r() * (r() < 0.7 ? 1 : PODCASTS.length))];
        const ms = Math.floor((25 + r() * 50) * 60e3);
        out.push(extRow(ts + ms, ms, null, null, null, eps[Math.floor(r() * eps.length)], show, r));
        continue;
      }
      const tracks = 4 + Math.floor(r() * 26);
      // A veces un "loop" de una canción obsesiva
      const loop = r() < 0.03;
      let loopTrack = null;
      for (let k = 0; k < tracks; k++) {
        const ai = loop && loopTrack ? loopTrack[0] : ARTISTS.indexOf(weighted(r, ARTISTS, (a) => {
          const i = ARTISTS.indexOf(a);
          // Rosalía sube a lo largo del periodo, Arctic Monkeys baja
          const drift = i === 0 ? 0.6 + progress * 1.2 : i === 3 ? 1.4 - progress * 0.8 : 1;
          return base[i] * drift;
        }));
        const [artist, album, songs] = ARTISTS[ai];
        const si2 = loop && loopTrack ? loopTrack[1] : Math.floor(Math.pow(r(), 1.6) * songs.length);
        if (loop && !loopTrack) loopTrack = [ai, si2];
        const full = Math.floor((150 + r() * 110) * 1000);
        const skip = r() < 0.17;
        const ms = skip ? Math.floor(2000 + r() * 25000) : r() < 0.08 ? Math.floor(full * r()) : full;
        ts += ms;
        out.push(extRow(ts, ms, songs[si2], artist, album, null, null, r, skip));
        ts += Math.floor(r() * 4000);
      }
    }
  }
  return out;
}

function extRow(endTs, ms, track, artist, album, episode, show, r, skip = false) {
  return {
    ts: new Date(endTs).toISOString().replace(/\.\d{3}Z$/, 'Z'),
    platform: 'ios',
    ms_played: ms,
    conn_country: 'ES',
    master_metadata_track_name: track,
    master_metadata_album_artist_name: artist,
    master_metadata_album_album_name: album,
    spotify_track_uri: track ? 'spotify:track:' + Math.floor(r() * 1e12).toString(36) : null,
    episode_name: episode,
    episode_show_name: show,
    spotify_episode_uri: episode ? 'spotify:episode:' + Math.floor(r() * 1e12).toString(36) : null,
    reason_start: 'trackdone',
    reason_end: skip ? 'fwdbtn' : 'trackdone',
    shuffle: r() < 0.5,
    skipped: skip,
    offline: false,
    incognito_mode: false,
  };
}

const SHOWS = [
  ['Stranger Things', [[1, 8, 50], [2, 9, 52], [3, 8, 55], [4, 9, 75]]],
  ['La casa de papel', [[1, 9, 48], [2, 6, 45], [5, 10, 50]]],
  ['Arcane', [[1, 9, 40], [2, 9, 42]]],
  ['El juego del calamar', [[1, 9, 55], [2, 7, 60]]],
  ['Dark', [[1, 10, 52], [2, 8, 53], [3, 8, 60]]],
  ['Black Mirror', [[6, 5, 60], [7, 6, 62]]],
  ['Miércoles', [[1, 8, 48], [2, 8, 50]]],
  ['The Crown', [[5, 10, 55], [6, 10, 55]]],
  ['El problema de los 3 cuerpos', [[1, 8, 55]]],
  ['Brooklyn Nine-Nine', [[1, 22, 22], [2, 23, 22], [3, 23, 22], [4, 22, 22], [5, 22, 22], [6, 18, 22]]],
  ['Bojack Horseman', [[1, 12, 25], [2, 12, 25], [3, 12, 25]]],
];
const MOVIES = [['Glass Onion: Un misterio de Knives Out', 139], ['El hoyo', 94], ['Klaus', 97], ['Roma', 135], ['Spider-Man: Cruzando el Multiverso', 140], ['Rebel Moon', 134], ['Leave the World Behind', 141], ['Nimona', 101]];

export function makeNetflixDemo({ end = new Date(2025, 10, 20), months = 26, seed = 11 } = {}) {
  const r = rng(seed);
  const rows = [];
  const start = new Date(end); start.setMonth(start.getMonth() - months);
  const span = end - start;
  // Cada serie se ve en un bloque de tiempo, a ritmo variable (maratones incluidos)
  const queue = [];
  for (const [name, seasons] of SHOWS) for (const [sn, eps, len] of seasons) queue.push({ name, sn, eps, len, at: start.getTime() + r() * span });
  queue.sort((a, b) => a.at - b.at);
  const profileFor = () => (r() < 0.86 ? 'Alex' : 'Invitado');
  for (const q of queue) {
    let t = q.at;
    let ep = 1;
    const binge = r() < 0.35;
    while (ep <= q.eps && t < end.getTime()) {
      const d = new Date(t);
      const weekend = d.getDay() === 0 || d.getDay() === 6 || d.getDay() === 5;
      const n = binge && weekend ? 3 + Math.floor(r() * 5) : 1 + Math.floor(r() * (weekend ? 3 : 2));
      const hour = weekend ? 17 + r() * 6 : 21 + r() * 2.8;
      let st = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() + hour * 3600e3;
      const profile = profileFor();
      for (let k = 0; k < n && ep <= q.eps; k++, ep++) {
        const len = Math.floor((q.len - 4 + r() * 8) * 60e3 * (r() < 0.12 ? 0.4 + r() * 0.5 : 1));
        rows.push([profile, st, len, `${q.name}: Temporada ${q.sn}: Episodio ${ep} (Episodio ${ep})`]);
        // tráiler que debe filtrarse
        if (r() < 0.05) rows.push([profile, st - 120e3, 40e3, `${q.name}: Temporada ${q.sn + 1}_hook_primary_16x9`, 'HOOK']);
        st += len + Math.floor(r() * 5 * 60e3);
      }
      t += (binge ? 1 : 1 + Math.floor(r() * 5)) * 864e5;
    }
  }
  for (const [title, mins] of MOVIES) {
    const t = start.getTime() + r() * span;
    const d = new Date(t);
    const st = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 21, Math.floor(r() * 60)).getTime();
    rows.push([profileFor(), st, Math.floor((mins - 5 + r() * 5) * 60e3), title]);
  }
  rows.sort((a, b) => b[1] - a[1]);
  const fmtTs = (t) => new Date(t).toISOString().replace('T', ' ').slice(0, 19);
  const fmtDur = (ms) => { const s = Math.floor(ms / 1000); return `${pad(Math.floor(s / 3600))}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`; };
  const q = (s) => /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  const lines = ['Profile Name,Start Time,Duration,Attributes,Title,Supplemental Video Type,Device Type,Bookmark,Latest Bookmark,Country'];
  for (const [p, st, ms, title, sup = ''] of rows) {
    lines.push([p, fmtTs(st), fmtDur(ms), '', q(title), sup, 'Samsung 2020 Smart TV', fmtDur(ms), fmtDur(ms), 'ES (Spain)'].join(','));
  }
  return lines.join('\n');
}

// ---------- YouTube (Google Takeout, watch-history.json) ----------
const YT_CHANNELS = [
  ['Kurzgesagt – In a Nutshell', ['¿Qué pasaría si la Tierra dejara de girar?', 'El agujero negro más grande del universo', 'Por qué el aburrimiento es bueno para ti', 'La vida en Marte en 100 años']],
  ['DotCSV', ['Así funciona de verdad la IA generativa', 'Los modelos de lenguaje, explicados', '¿Puede una IA diseñar mejor que tú?', 'Probamos el nuevo modelo de vídeo']],
  ['Jaime Altozano', ['Por qué esta canción engancha tanto', 'Analizando la banda sonora de Interstellar', 'La armonía de MOTOMAMI', 'Reaccionando a vuestras composiciones']],
  ['The Futur', ['How to price your design work', 'Portfolio review: junior designers', 'The 3 rules of typography', 'Stop designing for other designers']],
  ['Veritasium', ['The most misunderstood concept in physics', 'Why no one has measured the speed of light', 'The surprising genius of sewing machines']],
  ['Ibai', ['La Velada: el resumen', 'Charlando con invitados sorpresa', 'Reaccionando a los mejores clips']],
  ['Quantum Fracture', ['La paradoja que rompió la física', '¿Cuánto pesa una nube?', 'El experimento de la doble rendija']],
  ['Flux Academy', ['Web design trends this year', 'I redesigned a website in 24 hours', 'Framer vs Webflow']],
  ['Marques Brownlee', ['Smartphone awards', 'The best tech of the year', 'Reviewing the weirdest gadgets']],
  ['La Revuelta', ['Entrevista completa: invitada de la semana', 'Lo mejor del programa', 'El momento más comentado']],
];
const YT_SUFFIX = ['explicado en 10 minutos', 'la historia completa', 'lo que nadie te cuenta', 'parte 2', 'parte 3', 'respondiendo a vuestras preguntas', 'directo completo', 'versión extendida', 'con invitado', 'el experimento', 'resumen', 'mi opinión sincera', 'Q&A', 'desde cero', 'en 2025'];
const YT_MUSIC = [['Rosalía - Topic', ['DESPECHÁ', 'SAOKO', 'LA FAMA']], ['Bad Bunny - Topic', ['Tití Me Preguntó', 'Monaco']], ['Lofi Girl', ['lofi hip hop radio - beats to relax/study to']]];

export function makeYouTubeDemo({ end = new Date(2025, 10, 22), months = 18, seed = 23 } = {}) {
  const r = rng(seed);
  const out = [];
  const start = new Date(end); start.setMonth(start.getMonth() - months);
  const base = YT_CHANNELS.map((_, i) => 1 / Math.pow(i + 1.5, 0.9));
  const id = () => Math.floor(r() * 36 ** 8).toString(36).padStart(8, 'x') + 'Ab1';
  const ids = new Map();
  const urlFor = (k) => { if (!ids.has(k)) ids.set(k, id()); return 'https://www.youtube.com/watch?v=' + ids.get(k); };
  for (let d = new Date(start); d < end; d.setDate(d.getDate() + 1)) {
    const weekend = d.getDay() === 0 || d.getDay() === 6;
    if (r() < 0.07) continue;
    const sessions = 1 + Math.floor(r() * (weekend ? 3 : 2));
    for (let si = 0; si < sessions; si++) {
      const h = weekend ? 11 + r() * 13 : r() < 0.35 ? 14 + r() * 2 : 21 + r() * 4;
      let ts = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() + h * 3600e3;
      const music = r() < 0.05;
      const n = music ? 2 + Math.floor(r() * 5) : 1 + Math.floor(r() * (weekend ? 7 : 4));
      const loop = r() < 0.02;
      let fixed = null;
      for (let k = 0; k < n; k++) {
        let ch, title, header;
        if (music) {
          const [c, songs] = YT_MUSIC[Math.floor(r() * YT_MUSIC.length)];
          ch = c; title = songs[Math.floor(r() * songs.length)]; header = 'YouTube Music';
        } else {
          const pick = fixed || weighted(r, YT_CHANNELS, (c) => base[YT_CHANNELS.indexOf(c)]);
          ch = pick[0]; title = fixed ? fixed[2] : pick[1][Math.floor(r() * pick[1].length)] + (r() < 0.12 ? '' : ' | ' + YT_SUFFIX[Math.floor(r() * YT_SUFFIX.length)]); header = 'YouTube';
          if (loop && !fixed) fixed = [pick[0], pick[1], title];
        }
        out.push({
          header,
          title: 'Has visto ' + title,
          titleUrl: urlFor(ch + title),
          subtitles: [{ name: ch, url: 'https://www.youtube.com/channel/UC' + id() }],
          time: new Date(ts).toISOString(),
          products: ['YouTube'],
          activityControls: ['Historial de reproducciones de YouTube'],
        });
        ts += (music ? 3.5 : 4 + r() * 14) * 60e3;
      }
      // Un anuncio que debe ignorarse
      if (r() < 0.1) out.push({ header: 'YouTube', title: 'Has visto Anuncio de ejemplo', titleUrl: urlFor('ad'), time: new Date(ts).toISOString(), products: ['YouTube'], details: [{ name: 'From Google Ads' }], activityControls: ['Historial de reproducciones de YouTube'] });
    }
  }
  // Takeout ordena de más reciente a más antiguo
  return out.reverse();
}
