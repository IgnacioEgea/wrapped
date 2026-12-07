import '@fontsource-variable/bricolage-grotesque';
import '@fontsource-variable/inter';
import './style.css';
import { t, getLang, setLang } from './i18n.js';
import { parseFiles, parseText } from './parsers/detect.js';
import { computeStats, getPeriods } from './stats.js';
import { renderScreen, periodLabel, SCREEN_COUNT } from './story.js';
import { makeSpotifyDemo, makeNetflixDemo, makeYouTubeDemo } from './demo.js';
import { cardToBlob, shareOrDownload, zipCards, downloadBlob } from './export.js';
import { track, trackView } from './analytics.js';

const app = document.getElementById('app');
const state = {
  data: null,        // { platform, events, profiles, demo }
  profile: null,
  periodId: 'last12',
  screen: 0,
  tab: 'artists',
  factIndex: 0,
  stats: null,
  busy: false,
};

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const icon = {
  lock: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10V7a5 5 0 0 1 10 0v3"/><rect x="4" y="10" width="16" height="11" rx="2.5"/></svg>',
  upload: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 16V4m0 0-5 5m5-5 5 5"/><path d="M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/></svg>',
  down: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v12m0 0-5-5m5 5 5-5"/><path d="M4 20h16"/></svg>',
  share: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="m8.2 10.8 7.6-4.4M8.2 13.2l7.6 4.4"/></svg>',
  close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  left: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg>',
  right: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg>',
  dice: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="3.5"/><circle cx="9" cy="9" r="1.2" fill="currentColor"/><circle cx="15" cy="15" r="1.2" fill="currentColor"/><circle cx="15" cy="9" r="1.2" fill="currentColor"/><circle cx="9" cy="15" r="1.2" fill="currentColor"/></svg>',
  wifi: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 8.5a15 15 0 0 1 20 0M5 12a10 10 0 0 1 14 0M8.5 15.5a5 5 0 0 1 7 0"/><circle cx="12" cy="19" r="1.2" fill="currentColor"/><path d="M3 3l18 18"/></svg>',
  server: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="13" width="18" height="7" rx="2"/><path d="M3 3l18 18"/></svg>',
  user: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/><path d="M3 3l18 18"/></svg>',
};

// ---------- Navegación ----------
function route() {
  render();
  trackView();
}
function render() {
  const h = location.hash.replace(/^#\/?/, '');
  if (h.startsWith('wrapped') && state.data) return renderStory();
  if (h.startsWith('guia') || h.startsWith('guide')) return renderGuide(h.includes('netflix') ? 'netflix' : h.includes('youtube') ? 'youtube' : 'spotify');
  return renderHome();
}
window.addEventListener('hashchange', route);

function topbar(extra = '') {
  return `<header class="topbar">
    <a class="logo" href="#/">${t('brand')}</a>
    <nav>${extra}<button class="navlink linklike" data-scroll="que-es">${esc(t('nav_what'))}</button><a class="navlink" href="#/guia">${esc(t('nav_guide'))}</a>${langToggle()}</nav>
  </header>`;
}
function langToggle() {
  const l = getLang();
  return `<div class="lang" role="group" aria-label="Idioma / Language"><button data-lang="es" aria-pressed="${l === 'es'}">ES</button><button data-lang="en" aria-pressed="${l === 'en'}">EN</button></div>`;
}
function bindLang(root) {
  root.querySelectorAll('[data-lang]').forEach((b) => b.addEventListener('click', () => { setLang(b.dataset.lang); track('idioma', { idioma: b.dataset.lang }); render(); }));
}

// ---------- Portada ----------
let previewCache = null;
function previewCards() {
  if (previewCache && previewCache.lang === getLang()) return previewCache.html;
  const parsed = parseText('demo.json', JSON.stringify(makeSpotifyDemo()));
  parsed.events.sort((a, b) => a.t - b.t);
  const s = computeStats(parsed.events, 'spotify', getPeriods(parsed.events)[0]);
  const ctx = { s, platform: 'spotify', demo: true, tab: 'artists', factIndex: 0 };
  const html = [1, 2, 4].map((i) => renderScreen(i, ctx)).join('');
  previewCache = { lang: getLang(), html };
  return html;
}

function renderHome() {
  document.body.dataset.view = 'home';
  app.innerHTML = `
  ${topbar()}
  <main class="home">
    <section class="hero">
      <div class="hero-copy">
        <p class="eyebrow">${esc(t('hero_kicker'))}</p>
        <h1>${t('hero_title')}</h1>
        <p class="hero-sub">${esc(t('hero_sub'))}</p>
        <div class="privacy-inline">${icon.lock}<span><b>${esc(t('privacy_title'))}.</b> ${esc(t('privacy_1'))}</span></div>
        <label class="drop" id="drop" tabindex="0">
          <input type="file" id="file" multiple accept=".zip,.json,.csv,application/json,text/csv,application/zip" hidden>
          <span class="drop-icon">${icon.upload}</span>
          <span class="drop-title">${esc(t('drop_title'))}</span>
          <span class="drop-sub">${esc(t('drop_sub'))}</span>
          <span class="btn btn-primary">${esc(t('drop_button'))}</span>
          <span class="drop-status" id="drop-status" role="status" aria-live="polite"></span>
        </label>
        <div class="demo-row">
          <span>${esc(t('demo_title'))}</span>
          <button class="btn btn-ghost" data-demo="spotify">${esc(t('demo_spotify'))}</button>
          <button class="btn btn-ghost" data-demo="netflix">${esc(t('demo_netflix'))}</button>
          <button class="btn btn-ghost" data-demo="youtube">${esc(t('demo_youtube'))}</button>
        </div>
      </div>
      <div class="hero-art" aria-hidden="true"><div class="stack">${previewCards()}</div></div>
    </section>

    <section class="what" id="que-es">
      <div class="what-intro">
        <p class="eyebrow">${esc(t('what_kicker'))}</p>
        <h2>${esc(t('what_title'))}</h2>
        <p>${esc(t('what_body'))}</p>
        <p class="what-platforms">${t('what_platforms')}</p>
      </div>
      <div class="why">
        <h3 class="why-title">${esc(t('why_title'))}</h3>
        <ul>${t('why').map(([h, p], i) => `<li class="why-${i + 1}"><h4>${esc(h)}</h4><p>${esc(p)}</p></li>`).join('')}</ul>
      </div>
    </section>

    <section class="privacy-band" id="privacidad">
      <div class="privacy-head">
        <span class="badge">${icon.lock}${esc(t('privacy_badge'))}</span>
        <h2>${esc(t('privacy_title'))}</h2>
      </div>
      <ul class="privacy-list">
        <li>${icon.server}<p>${esc(t('privacy_1'))}</p></li>
        <li>${icon.user}<p>${esc(t('privacy_2'))}</p></li>
        <li>${icon.wifi}<p>${esc(t('privacy_3'))}</p></li>
      </ul>
    </section>

    <section class="how">
      <h2>${esc(t('how_title'))}</h2>
      <ol>${t('how').map(([h, p], i) => `<li><span>${i + 1}</span><h3>${esc(h)}</h3><p>${esc(p)}</p></li>`).join('')}</ol>
      <p class="how-demo">${esc(t('how_demo'))} <button class="linklike" data-demo="spotify">${esc(t('demo_spotify'))}</button> · <button class="linklike" data-demo="netflix">${esc(t('demo_netflix'))}</button> · <button class="linklike" data-demo="youtube">${esc(t('demo_youtube'))}</button></p>
    </section>

    <section class="nodata">
      <div>
        <h2>${esc(t('no_data_title'))}</h2>
        <p>${esc(t('no_data_sub'))}</p>
      </div>
      <div class="nodata-links">
        <a class="platform-card pc-spotify" href="#/guia/spotify"><b>Spotify</b><span>${esc(t('guide_spotify_time'))}</span>${icon.right}</a>
        <a class="platform-card pc-netflix" href="#/guia/netflix"><b>Netflix</b><span>${esc(t('guide_netflix_time'))}</span>${icon.right}</a>
        <a class="platform-card pc-youtube" href="#/guia/youtube"><b>YouTube</b><span>${esc(t('guide_youtube_time'))}</span>${icon.right}</a>
      </div>
    </section>

    <section class="samples">
      <h2>${esc(t('samples_title'))}</h2>
      <p>${esc(t('samples_sub'))}</p>
      <div class="sample-links">
        <a href="samples/spotify-ejemplo.zip" download>spotify-ejemplo.zip</a>
        <a href="samples/StreamingHistory_music_0.json" download>StreamingHistory_music_0.json</a>
        <a href="samples/ViewingActivity.csv" download>ViewingActivity.csv</a>
        <a href="samples/NetflixViewingHistory.csv" download>NetflixViewingHistory.csv</a>
        <a href="samples/watch-history.json" download>watch-history.json</a>
      </div>
    </section>
    <section class="faq">
      <h2>${esc(t('faq_title'))}</h2>
      <div class="faq-list">${t('faq').map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div>
    </section>

    <section class="about">
      <h2>${esc(t('about_title'))}</h2>
      <p>${esc(t('about_body'))}</p>
      <a href="https://github.com/IgnacioEgea/wrapped" target="_blank" rel="noopener">${esc(t('about_code'))} ${icon.right}</a>
    </section>
  </main>
  <footer class="site-foot"><span class="logo">${t('brand')}</span><span>${esc(t('footer'))}</span></footer>`;
  bindLang(app);
  bindDrop();
  app.querySelectorAll('[data-scroll]').forEach((b) => b.addEventListener('click', () => document.getElementById(b.dataset.scroll)?.scrollIntoView({ behavior: 'smooth' })));
  app.querySelectorAll('[data-demo]').forEach((b) => b.addEventListener('click', () => loadDemo(b.dataset.demo)));
  window.scrollTo(0, 0);
}

function bindDrop() {
  const drop = document.getElementById('drop');
  const input = document.getElementById('file');
  const status = document.getElementById('drop-status');
  const handle = async (files) => {
    if (!files.length) return;
    drop.classList.add('loading');
    status.textContent = t('drop_reading');
    status.className = 'drop-status';
    try {
      const res = await parseFiles([...files], { preferDayFirst: getLang() === 'es' });
      if (res.error) {
        status.textContent = t(res.error === 'youtube_html' ? 'drop_error_youtube_html' : 'drop_error');
        status.className = 'drop-status error';
        track('archivo-error', { motivo: res.error });
        return;
      }
      track('archivo', { plataforma: res.platform });
      startStory({ ...res, demo: false });
    } catch (e) {
      console.error(e);
      status.textContent = t('drop_error');
      status.className = 'drop-status error';
      track('archivo-error', { motivo: 'lectura' });
    } finally {
      drop.classList.remove('loading');
    }
  };
  input.addEventListener('change', () => handle(input.files));
  drop.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); input.click(); } });
  ['dragenter', 'dragover'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add('over'); }));
  ['dragleave', 'drop'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.remove('over'); }));
  drop.addEventListener('drop', (e) => handle(e.dataTransfer.files));
}

function loadDemo(platform) {
  const parsed = platform === 'spotify'
    ? parseText('demo.json', JSON.stringify(makeSpotifyDemo()))
    : platform === 'youtube'
      ? parseText('watch-history.json', JSON.stringify(makeYouTubeDemo()))
      : parseText('ViewingActivity.csv', makeNetflixDemo());
  parsed.events.sort((a, b) => a.t - b.t);
  track('demo', { plataforma: platform });
  startStory({ platform, events: parsed.events, profiles: parsed.profiles || [], demo: true });
}

function startStory(data) {
  state.data = data;
  state.seen = new Set();
  // Perfil con más visionados por defecto
  if (data.profiles && data.profiles.length > 1) {
    const counts = {};
    for (const e of data.events) counts[e.profile] = (counts[e.profile] || 0) + 1;
    state.profile = data.profiles.sort((a, b) => counts[b] - counts[a])[0];
  } else state.profile = null;
  state.periodId = 'last12';
  state.screen = 0;
  state.tab = 'artists';
  state.factIndex = 0;
  recompute();
  location.hash = '#/wrapped';
}

function profileEvents() {
  const ev = state.data.events;
  return state.profile ? ev.filter((e) => e.profile === state.profile) : ev;
}
function recompute() {
  const events = profileEvents();
  const periods = getPeriods(events);
  state.periods = periods;
  const period = periods.find((p) => p.id === state.periodId) || periods[0];
  state.periodId = period.id;
  state.stats = computeStats(events, state.data.platform, period);
}

// ---------- Guía ----------
function renderGuide(which) {
  document.body.dataset.view = 'guide';
  const steps = t('guide_' + which);
  app.innerHTML = `
  ${topbar()}
  <main class="guide">
    <a class="back" href="#/">${icon.left}${esc(t('nav_home'))}</a>
    <h1>${esc(t('guide_title'))}</h1>
    <p class="hero-sub">${esc(t('guide_sub'))}</p>
    <div class="tabs" role="tablist">
      <a role="tab" class="tab tab-spotify" aria-selected="${which === 'spotify'}" href="#/guia/spotify">Spotify<small>${esc(t('guide_spotify_time'))}</small></a>
      <a role="tab" class="tab tab-netflix" aria-selected="${which === 'netflix'}" href="#/guia/netflix">Netflix<small>${esc(t('guide_netflix_time'))}</small></a>
      <a role="tab" class="tab tab-youtube" aria-selected="${which === 'youtube'}" href="#/guia/youtube">YouTube<small>${esc(t('guide_youtube_time'))}</small></a>
    </div>
    <ol class="steps steps-${which}">
      ${steps.map(([title, body], i) => `<li style="--i:${i}"><span class="step-n">${i + 1}</span><div><h3>${esc(title)}</h3><p>${body}</p></div></li>`).join('')}
    </ol>
    <p class="tip">${esc(t('guide_' + which + '_tip'))}</p>
    <div class="privacy-inline">${icon.lock}<span><b>${esc(t('privacy_title'))}.</b> ${esc(t('privacy_1'))}</span></div>
    <a class="btn btn-primary" href="#/">${esc(t('guide_cta'))}</a>
  </main>`;
  bindLang(app);
  window.scrollTo(0, 0);
}

// ---------- Historia ----------
function ctx() {
  return { s: state.stats, platform: state.data.platform, demo: state.data.demo, tab: state.tab, factIndex: state.factIndex };
}

function renderStory() {
  document.body.dataset.view = 'story';
  const periods = state.periods;
  const profiles = state.data.profiles || [];
  app.innerHTML = `
  <div class="story" id="story">
    <div class="story-bg" id="story-bg"></div>
    <header class="story-bar">
      <a class="logo" href="#/">${t('brand')}</a>
      <div class="selectors">
        <label class="select"><span>${esc(t('story_period'))}</span>
          <select id="period">${periods.map((p) => `<option value="${p.id}"${p.id === state.periodId ? ' selected' : ''}>${esc(periodLabel(p))}</option>`).join('')}</select>
        </label>
        ${profiles.length > 1 ? `<label class="select"><span>${esc(t('story_profile'))}</span>
          <select id="profile">${profiles.map((p) => `<option${p === state.profile ? ' selected' : ''}>${esc(p)}</option>`).join('')}</select></label>` : ''}
      </div>
      <div class="bar-right">${langToggle()}<a class="icon-btn" href="#/" aria-label="${esc(t('story_close'))}" title="${esc(t('story_close'))}">${icon.close}</a></div>
    </header>
    <div class="progress" id="progress">${Array.from({ length: SCREEN_COUNT }, (_, i) => `<button data-go="${i}" aria-label="${i + 1}"><i></i></button>`).join('')}</div>
    <div class="stage">
      <button class="nav-btn prev" id="prev" aria-label="${esc(t('story_prev'))}">${icon.left}</button>
      <div class="card-slot" id="slot"></div>
      <button class="nav-btn next" id="next" aria-label="${esc(t('story_next'))}">${icon.right}</button>
    </div>
    <div class="story-actions" id="actions"></div>
    <p class="hint">${esc(t('story_hint'))}</p>
    <div class="toast" id="toast" role="status" aria-live="polite"></div>
  </div>`;
  bindLang(app);
  document.getElementById('period').addEventListener('change', (e) => { state.periodId = e.target.value; track('periodo', { periodo: e.target.value.startsWith('y') ? 'año' : e.target.value }); state.factIndex = 0; recompute(); showScreen(state.screen, false); });
  document.getElementById('profile')?.addEventListener('change', (e) => { state.profile = e.target.value; state.factIndex = 0; recompute(); renderStory(); });
  document.getElementById('prev').addEventListener('click', () => go(-1));
  document.getElementById('next').addEventListener('click', () => go(1));
  document.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => showScreen(+b.dataset.go)));
  const slot = document.getElementById('slot');
  // Tocar el lado izquierdo/derecho de la tarjeta para avanzar, deslizar en móvil
  slot.addEventListener('click', (e) => {
    if (e.target.closest('a,button')) return;
    const r = slot.getBoundingClientRect();
    go(e.clientX - r.left < r.width * 0.3 ? -1 : 1);
  });
  let x0 = null;
  slot.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  slot.addEventListener('touchend', (e) => {
    if (x0 == null) return;
    const dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 50) { e.preventDefault(); go(dx < 0 ? 1 : -1); }
  });
  showScreen(state.screen, false);
}

function go(d) {
  const n = state.screen + d;
  if (n < 0 || n >= SCREEN_COUNT) return;
  showScreen(n, true, d);
}

function showScreen(i, animate = true, dir = 1) {
  state.screen = i;
  if (state.seen && !state.seen.has(i)) {
    state.seen.add(i);
    track('pantalla', { n: i + 1, plataforma: state.data.platform });
  }
  const slot = document.getElementById('slot');
  if (!slot) return;
  const s = state.stats;
  if (s.empty) {
    slot.innerHTML = `<article class="card theme-1"><div class="card-body"><p class="lead">${esc(t('empty_period'))}</p></div></article>`;
  } else {
    slot.innerHTML = renderScreen(i, ctx());
  }
  const card = slot.firstElementChild;
  card.classList.add('enter');
  if (animate) card.style.setProperty('--dir', dir);
  requestAnimationFrame(() => card.classList.add('in'));
  countUp(card);
  document.getElementById('story-bg').className = 'story-bg bg-' + (i + 1);
  document.querySelectorAll('#progress button').forEach((b, k) => { b.classList.toggle('done', k < i); b.classList.toggle('on', k === i); });
  document.getElementById('prev').disabled = i === 0;
  document.getElementById('next').disabled = i === SCREEN_COUNT - 1;
  renderActions();
}

function renderActions() {
  const el = document.getElementById('actions');
  const i = state.screen;
  const s = state.stats;
  let extra = '';
  if (!s.empty && i === 2 && (state.data.platform === 'spotify' || state.data.platform === 'youtube')) {
    const yt = state.data.platform === 'youtube';
    extra = `<div class="seg" role="group">
      <button data-tab="artists" aria-pressed="${state.tab === 'artists'}">${esc(t(yt ? 'story_tab_channels' : 'story_tab_artists'))}</button>
      <button data-tab="songs" aria-pressed="${state.tab === 'songs'}">${esc(t(yt ? 'story_tab_videos' : 'story_tab_songs'))}</button></div>`;
  }
  if (!s.empty && i === 5 && s.facts.length > 1) extra = `<button class="btn btn-ghost" id="fact">${icon.dice}${esc(t('story_other_fact'))}</button>`;
  const touch = matchMedia('(pointer: coarse)').matches && navigator.canShare;
  el.innerHTML = `${extra}
    <button class="btn btn-primary" id="dl" ${s.empty ? 'disabled' : ''}>${touch ? icon.share : icon.down}${esc(touch ? t('story_share') : t('story_download'))}</button>
    <button class="btn btn-ghost" id="dlall" ${s.empty ? 'disabled' : ''}>${icon.down}${esc(t('story_download_all'))}</button>`;
  el.querySelectorAll('[data-tab]').forEach((b) => b.addEventListener('click', () => { state.tab = b.dataset.tab; showScreen(2, false); }));
  el.querySelector('#fact')?.addEventListener('click', () => { state.factIndex++; track('otro-dato'); showScreen(5, false); });
  el.querySelector('#dl').addEventListener('click', exportCurrent);
  el.querySelector('#dlall').addEventListener('click', exportAll);
}

function fileBase() {
  const p = state.data.platform;
  const per = state.stats.period.year || (state.periodId === 'all' ? 'historial' : 'ultimo-ano');
  return `wrapped-${p}-${per}`;
}

async function withBusy(fn) {
  if (state.busy) return;
  state.busy = true;
  toast(t('story_exporting'), true);
  try { await fn(); toast(t('story_saved')); }
  catch (e) { console.error(e); toast('Error'); }
  finally { state.busy = false; }
}
function exportCurrent() {
  const touch = matchMedia('(pointer: coarse)').matches && navigator.canShare;
  track(touch ? 'compartir' : 'descargar', { pantalla: state.screen + 1, plataforma: state.data.platform });
  withBusy(async () => {
    const blob = await cardToBlob(renderScreen(state.screen, ctx()));
    await shareOrDownload(blob, `${fileBase()}-${state.screen + 1}.png`, t('brand'));
  });
}
function exportAll() {
  track('descargar-todas', { plataforma: state.data.platform });
  withBusy(async () => {
    const c = ctx();
    const list = Array.from({ length: SCREEN_COUNT }, (_, i) => renderScreen(i, c));
    downloadBlob(await zipCards(list, fileBase()), `${fileBase()}.zip`);
  });
}

let toastTimer;
function toast(msg, sticky = false) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  if (!sticky) toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
}

function countUp(root) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.querySelectorAll('[data-count]').forEach((el) => {
    const target = +el.dataset.count;
    const fmt = new Intl.NumberFormat(t('locale'));
    if (reduce || target < 2) { el.textContent = fmt.format(target); return; }
    const t0 = performance.now();
    const dur = 1100;
    const step = (now) => {
      const p = Math.min(1, (now - t0) / dur);
      const e = 1 - Math.pow(1 - p, 4);
      el.textContent = fmt.format(Math.round(target * e));
      if (p < 1 && el.isConnected) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
}

document.addEventListener('keydown', (e) => {
  if (document.body.dataset.view !== 'story' || e.target.closest('select')) return;
  if (e.key === 'ArrowRight') go(1);
  else if (e.key === 'ArrowLeft') go(-1);
  else if (e.key === 'Escape') location.hash = '#/';
});

setLang(getLang());
route();
