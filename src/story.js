// Las 7 pantallas tipo historia. Cada una devuelve el HTML interior de una tarjeta 4:5.
import { t, fmtInt, fmtDec, fmtPct, fmtDate, fmtMonthYear } from './i18n.js';
import { pickEquivalences } from './stats.js';

export const SCREEN_COUNT = 7;
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function periodLabel(period) {
  if (period.id === 'last12') return t('period_last12');
  if (period.id === 'all') return t('period_all');
  return t('period_year', period.year);
}
function periodRange(s) {
  const from = new Date(Math.max(s.period.from, s.firstT));
  const to = new Date(Math.min(s.period.to - 1, s.lastT));
  return `${fmtMonthYear(from)} – ${fmtMonthYear(to)}`;
}
function footer(ctx) {
  return `<footer class="card-foot"><span class="brand">${t('brand')}</span><span>${esc(t('platform_' + ctx.platform))} · ${esc(periodRange(ctx.s))}${ctx.demo ? ` · <b>${t('demo_badge')}</b>` : ''}</span></footer>`;
}
const hoursNum = (ms) => ms / 3600000;
const fmtHours = (ms) => { const h = hoursNum(ms); return h < 10 ? fmtDec(h) : fmtInt(h); };

// Formas decorativas de fondo (SVG), distintas por pantalla
// Los colores van en línea (no por CSS) para que la exportación a imagen los conserve.
const DECOR = [
  `<svg class="decor" viewBox="0 0 400 500" preserveAspectRatio="none" aria-hidden="true"><circle cx="370" cy="40" r="120" fill="#ff2e88"/><circle cx="-10" cy="520" r="120" fill="#4f7cff" fill-opacity=".9"/><circle cx="408" cy="300" r="46" fill="#c6ff3d"/></svg>`,
  `<svg class="decor" viewBox="0 0 400 500" preserveAspectRatio="none" aria-hidden="true"><path d="M-40 430 Q 100 360 200 420 T 440 400 V 540 H -40 Z" fill="#000" fill-opacity=".07"/><path d="M-40 470 Q 120 410 220 460 T 440 450 V 540 H -40 Z" fill="#000" fill-opacity=".08"/><circle cx="392" cy="12" r="34" fill="#ff5a36"/></svg>`,
  `<svg class="decor" viewBox="0 0 400 500" preserveAspectRatio="none" aria-hidden="true"><rect x="270" y="-80" width="260" height="260" rx="40" transform="rotate(18 400 50)" fill="#fff" fill-opacity=".1"/><circle cx="-20" cy="530" r="150" fill="#fff" fill-opacity=".08"/></svg>`,
  `<svg class="decor" viewBox="0 0 400 500" preserveAspectRatio="none" aria-hidden="true"><g fill="none" stroke="#3de0ff"><circle cx="200" cy="250" r="230" stroke-opacity=".1"/><circle cx="200" cy="250" r="160" stroke-opacity=".14"/><circle cx="200" cy="250" r="90" stroke-opacity=".18"/></g></svg>`,
  `<svg class="decor" viewBox="0 0 400 500" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0 L400 0 L400 110 L0 210 Z" fill="#000" fill-opacity=".05"/><circle cx="395" cy="20" r="52" fill="#ff2e88"/></svg>`,
  `<svg class="decor" viewBox="0 0 400 500" preserveAspectRatio="none" aria-hidden="true"><path d="M200 -40 L 250 160 L 440 170 L 280 280 L 340 480 L 200 360 L 60 480 L 120 280 L -40 170 L 150 160 Z" transform="translate(285 -30) scale(.36)" fill="#ffe14d"/><circle cx="-10" cy="500" r="130" fill="#fff" fill-opacity=".09"/></svg>`,
  `<svg class="decor" viewBox="0 0 400 500" preserveAspectRatio="none" aria-hidden="true"><circle cx="400" cy="0" r="140" fill="#7b2ff7" fill-opacity=".9"/><circle cx="-60" cy="560" r="120" fill="#ff5a36" fill-opacity=".85"/><circle cx="410" cy="330" r="34" fill="#c6ff3d"/></svg>`,
];

function card(i, ctx, body) {
  return `<article class="card theme-${i + 1}" data-screen="${i}">${DECOR[i]}<div class="card-body">${body}</div>${footer(ctx)}</article>`;
}

function s1(ctx) {
  const { s, platform } = ctx;
  const title = s.period.id === 'last12' ? t('s1_title_last12') : s.period.id === 'all' ? t('s1_title_all') : t('s1_title_year', s.period.year);
  const big = s.period.year || (s.period.id === 'all' ? '∞' : new Date(Math.min(s.period.to - 1, s.lastT)).getFullYear());
  return `
    <p class="kicker anim">${esc(t('s1_kicker', t('platform_' + platform)))}</p>
    <div class="cover-year anim" aria-hidden="true">${esc(big)}</div>
    <h2 class="display anim">${esc(title)}</h2>
    <p class="lead anim">${esc(periodRange(s))}</p>
    <p class="muted anim">${esc(t(platform === 'spotify' ? 's1_count_music' : platform === 'youtube' ? 's1_count_yt' : 's1_count_tv', fmtInt(s.count)))}</p>
    <div class="privacy-chip anim"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10V7a5 5 0 0 1 10 0v3"/><rect x="4" y="10" width="16" height="11" rx="2.5"/></svg><span>${esc(t('s1_privacy'))}</span></div>`;
}

function s2(ctx) {
  const { s, platform } = ctx;
  const eqs = pickEquivalences(s.hours).slice(0, 2);
  const list = eqs.length ? eqs : [{ id: 'days', n: s.hours / 24 }];
  const eqHtml = `<div class="eq anim">
      <p class="eq-title">${esc(t('s2_equals'))}</p>
      <ul>${list.map((e) => `<li><b>${e.n < 10 ? fmtDec(e.n) : fmtInt(e.n)}</b> <span>${esc(t('eq_' + e.id))}</span></li>`).join('')}</ul>
    </div>`;
  if (platform === 'youtube') {
    return `
    <p class="kicker anim">${esc(t('s2_kicker_yt'))}</p>
    <div class="mega anim"><span data-count="${s.count}">${fmtInt(s.count)}</span></div>
    <p class="mega-unit anim">${esc(t('s2_unit_yt'))}</p>
    <p class="muted anim">${esc(t('s2_yt_hours', fmtInt(s.hours)))}</p>
    ${eqHtml}
    <p class="note anim">${esc(t('s2_yt_estimated'))}</p>`;
  }
  return `
    <p class="kicker anim">${esc(platform === 'spotify' ? t('s2_kicker_music') : t('s2_kicker_tv'))}</p>
    <div class="mega anim"><span data-count="${Math.round(s.hours)}">${fmtInt(s.hours)}</span></div>
    <p class="mega-unit anim">${esc(t('s2_unit'))}</p>
    <p class="muted anim">${esc(t('s2_minutes', fmtInt(s.minutes)))}</p>
    <div class="eq anim">
      <p class="eq-title">${esc(t('s2_equals'))}</p>
      <ul>${list.map((e) => `<li><b>${fmtInt(e.n) === '0' ? fmtDec(e.n) : e.n < 10 ? fmtDec(e.n) : fmtInt(e.n)}</b> <span>${esc(t('eq_' + e.id))}</span></li>`).join('')}</ul>
    </div>
    ${s.estimated ? `<p class="note anim">${esc(t('s2_estimated'))}</p>` : ''}`;
}

function s3(ctx) {
  const { s, platform, tab } = ctx;
  const yt = platform === 'youtube';
  const songs = (platform === 'spotify' || yt) && tab === 'songs';
  const rows = songs ? s.topTitles : s.topGroups;
  const byCount = songs || yt;
  const max = Math.max(...rows.map((r) => (byCount ? r.count : r.ms)), 1);
  const kicker = yt ? t(songs ? 's3_kicker_videos' : 's3_kicker_channels')
    : platform !== 'spotify' ? t('s3_kicker_tv') : songs ? t('s3_kicker_songs') : t('s3_kicker_artists');
  return `
    <p class="kicker anim">${esc(kicker)}</p>
    <ol class="top">${rows.map((r, i) => {
      const meta = yt ? (songs ? `${esc(r.group)} · ${esc(t('s3_times', fmtInt(r.count)))}` : esc(t('s3_videos', fmtInt(r.count))))
        : songs ? `${esc(r.group)} · ${esc(t('s3_plays', fmtInt(r.count)))}`
        : platform === 'spotify' ? esc(t('s3_hours', fmtHours(r.ms)))
        : r.kind === 'movie' ? `${esc(t('s3_movie'))} · ${esc(t('s3_hours', fmtHours(r.ms)))}`
        : `${esc(t('s3_episodes', fmtInt(r.count)))} · ${esc(t('s3_hours', fmtHours(r.ms)))}`;
      const w = ((byCount ? r.count : r.ms) / max) * 100;
      return `<li class="anim" style="--w:${w.toFixed(1)}%"><span class="rank">${i + 1}</span><div class="top-text"><span class="top-name">${esc(r.name)}</span><span class="top-meta">${meta}</span><span class="bar"><i></i></span></div></li>`;
    }).join('')}</ol>`;
}

function s4(ctx) {
  const { s } = ctx;
  const day = t('weekdays')[s.favWeekday];
  const maxD = Math.max(...s.weekday);
  const maxH = Math.max(...s.hour);
  const title = t('s4_title', day, s.hasTime ? t('hour_title', s.favHour) : null);
  return `
    <p class="kicker anim">${esc(t('s4_kicker'))}</p>
    <h2 class="display anim">${esc(title.charAt(0).toUpperCase() + title.slice(1))}</h2>
    <div class="week anim">${s.weekday.map((v, i) => `<div class="wcol${i === s.favWeekday ? ' on' : ''}"><span class="wbar" style="--h:${((v / maxD) * 100).toFixed(1)}%"></span><span class="wlbl">${t('weekdays_short')[i]}</span></div>`).join('')}</div>
    ${s.hasTime ? `<div class="hours anim">${s.hour.map((v, h) => `<span class="hbar${h === s.favHour ? ' on' : ''}" style="--h:${((v / maxH) * 100).toFixed(1)}%"></span>`).join('')}</div>
      <div class="hours-axis anim"><span>0h</span><span>6h</span><span>12h</span><span>18h</span><span>23h</span></div>` : `<p class="note anim">${esc(t('s4_nohour'))}</p>`}
    <p class="lead anim">${esc(t('s4_share2', fmtPct(s.weekdayShare), day))}</p>`;
}

function s5(ctx) {
  const { s } = ctx;
  const lastIdx = Math.max(...s.perDay.keys());
  const firstIdx = Math.min(...s.perDay.keys());
  // Ventana de 26 semanas alrededor de la racha, alineada a lunes
  const weeks = 26;
  let end = Math.min(lastIdx, s.streak.endIdx + 35);
  let start = end - weeks * 7 + 1;
  if (start > s.streak.startIdx) { start = s.streak.startIdx - 7; end = start + weeks * 7 - 1; }
  // dayIndex 0 = 1970-01-01 (jueves) → lunes = (idx + 3) % 7 == 0
  start -= (start + 3) % 7;
  const vals = [...s.perDay.values()].sort((a, b) => a - b);
  const q = (p) => vals[Math.floor(p * (vals.length - 1))];
  const q1 = q(0.33), q2 = q(0.66);
  const cells = [];
  for (let i = start; i < start + weeks * 7; i++) {
    const v = s.perDay.get(i) || 0;
    const lvl = i < firstIdx || i > lastIdx ? 'x' : v === 0 ? 0 : v <= q1 ? 1 : v <= q2 ? 2 : 3;
    const inStreak = i >= s.streak.startIdx && i <= s.streak.endIdx;
    cells.push(`<i class="l${lvl}${inStreak ? ' st' : ''}"></i>`);
  }
  return `
    <p class="kicker anim">${esc(t('s5_kicker'))}</p>
    <div class="mega anim"><span data-count="${s.streak.len}">${fmtInt(s.streak.len)}</span></div>
    <p class="mega-unit anim">${esc(t('s5_unit'))}</p>
    <p class="lead anim">${esc(t('s5_range', fmtDate(s.streak.start, { day: 'numeric', month: 'long' }), fmtDate(s.streak.end, { day: 'numeric', month: 'long', year: 'numeric' })))}</p>
    <div class="cal anim" style="--weeks:${weeks}">${cells.join('')}</div>
    <p class="muted anim">${esc(t('s5_active', fmtInt(s.activeDays), fmtInt(s.spanDays)))}</p>`;
}

export function factText(f) {
  const p = { ...f };
  if (p.date) p.date = fmtDate(p.date, { day: 'numeric', month: 'long', year: 'numeric' });
  if (f.id === 'ytLoyal') p.oneIn = fmtInt(Math.max(2, Math.round(1 / f.pct)));
  if (p.pct != null) p.pct = fmtPct(p.pct);
  if (p.hours != null) p.hours = fmtDec(p.hours);
  for (const k of ['n', 'of', 'titles', 'episodes', 'movies']) if (typeof p[k] === 'number') p[k] = fmtInt(p[k]);
  for (const k of ['title', 'group', 'name']) if (p[k]) p[k] = esc(p[k]);
  return t('fact_' + f.id, p);
}

function s6(ctx) {
  const { s, factIndex } = ctx;
  const f = s.facts[factIndex % s.facts.length];
  return `
    <p class="kicker anim">${esc(t('s6_kicker'))}</p>
    <div class="quote-mark anim" aria-hidden="true">“</div>
    <p class="fact anim">${factText(f)}</p>
    <p class="muted anim fact-count">${(factIndex % s.facts.length) + 1} / ${s.facts.length}</p>`;
}

function s7(ctx) {
  const { s, platform } = ctx;
  const music = platform === 'spotify';
  const yt = platform === 'youtube';
  const day = t('weekdays')[s.favWeekday];
  const dayShort = t('weekdays_abbr')[s.favWeekday];
  const moment = s.hasTime ? `${dayShort} · ${t('hour_title', s.favHour)}` : day;
  const top = s.topGroups.slice(0, 5);
  const tiles = [
    yt ? [t('s7_videos'), fmtInt(s.count)] : [t('s7_hours'), fmtInt(s.hours)],
    [t('s7_streak'), t('s7_streak_v', fmtInt(s.streak.len))],
    [t('s7_moment'), moment],
    yt ? [t('s7_hours_est'), fmtInt(s.hours)]
      : [music ? t('s7_top_song') : t('s7_titles_tv'), music ? (s.topTitles[0]?.name || '—') : fmtInt(s.count)],
  ];
  return `
    <p class="kicker anim">${esc(t('s7_kicker'))} · ${esc(t('platform_' + platform))}</p>
    <div class="sum-top anim">
      <p class="sum-label">${esc(yt ? t('s7_top_channel') : music ? t('s7_top_artist') : t('s7_top_show'))}</p>
      <ol>${top.map((g, i) => `<li${i === 0 ? ' class="first"' : ''}><span>${i + 1}</span>${esc(g.name)}</li>`).join('')}</ol>
    </div>
    <div class="tiles anim">${tiles.map(([k, v]) => `<div class="tile"><span class="sum-label">${esc(k)}</span><b>${esc(v)}</b></div>`).join('')}</div>
    <p class="sum-cta anim">${esc(t('s7_cta'))}</p>`;
}

const SCREENS = [s1, s2, s3, s4, s5, s6, s7];
export function renderScreen(i, ctx) {
  return card(i, ctx, SCREENS[i](ctx));
}
