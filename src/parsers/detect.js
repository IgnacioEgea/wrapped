// Detecta el formato de cada archivo (JSON de Spotify, CSV de Netflix, o ZIP con ellos) y lo normaliza.
import { unzipSync, strFromU8 } from 'fflate';
import { parseSpotify, looksLikeSpotify } from './spotify.js';
import { parseNetflix, looksLikeNetflix } from './netflix.js';
import { parseCSV } from './csv.js';
import { parseYouTube, looksLikeYouTube, looksLikeYouTubeHtml } from './youtube.js';

async function readEntries(file) {
  const name = file.name || 'archivo';
  const buf = new Uint8Array(await file.arrayBuffer());
  // ZIP: firma PK\x03\x04
  if (buf[0] === 0x50 && buf[1] === 0x4b && buf[2] === 0x03 && buf[3] === 0x04) {
    const files = unzipSync(buf, {
      filter: (f) => /\.(json|csv|html)$/i.test(f.name) && !/__MACOSX/.test(f.name),
    });
    return Object.entries(files).map(([n, data]) => ({ name: n, text: strFromU8(data) }));
  }
  return [{ name, text: new TextDecoder().decode(buf) }];
}

export function parseText(name, text, opts) {
  const trimmed = text.trimStart().replace(/^﻿/, '');
  if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
    try {
      const json = JSON.parse(trimmed);
      if (looksLikeSpotify(json)) return parseSpotify(json);
      if (looksLikeYouTube(json)) return parseYouTube(json);
    } catch { /* no es JSON válido */ }
    return null;
  }
  if (/^<(!doctype|html)/i.test(trimmed)) return looksLikeYouTubeHtml(trimmed) ? { platform: 'youtube', variant: 'html', events: [], html: true } : null;
  const firstLine = parseCSV(trimmed.split(/\r?\n/, 1)[0] || '')[0] || [];
  if (looksLikeNetflix(firstLine.map((h) => h.trim()))) return parseNetflix(trimmed, opts);
  return null;
}

// Devuelve { platform, events, variants, profiles, files, ignored }
export async function parseFiles(fileList, opts = {}) {
  const results = [];
  const ignored = [];
  let sawYouTubeHtml = false;
  for (const file of fileList) {
    let entries;
    try { entries = await readEntries(file); } catch { ignored.push(file.name); continue; }
    for (const e of entries) {
      const r = parseText(e.name, e.text, opts);
      if (r && r.html) { sawYouTubeHtml = true; ignored.push(e.name); }
      else if (r && r.events.length) results.push({ ...r, file: e.name });
      else ignored.push(e.name);
    }
  }
  if (!results.length) return { error: sawYouTubeHtml ? 'youtube_html' : 'unrecognized', ignored };
  // Si hay mezcla de plataformas, nos quedamos con la que tenga más eventos.
  const by = {};
  for (const r of results) (by[r.platform] ||= []).push(r);
  const platform = Object.keys(by).sort((a, b) => by[b].reduce((s, r) => s + r.events.length, 0) - by[a].reduce((s, r) => s + r.events.length, 0))[0];
  const chosen = by[platform];
  // Si hay historial ampliado de Spotify, se descarta el básico para no duplicar.
  const hasExtended = chosen.some((r) => r.variant === 'extended');
  const hasActivity = chosen.some((r) => r.variant === 'activity');
  const used = chosen.filter((r) => !(hasExtended && r.variant === 'basic') && !(hasActivity && r.variant === 'history'));
  // Deduplicar (mismo archivo subido dos veces, solapes)
  const seen = new Set();
  const events = [];
  for (const r of used) for (const ev of r.events) {
    const k = ev.t + '|' + ev.title + '|' + ev.ms;
    if (seen.has(k)) continue;
    seen.add(k); events.push(ev);
  }
  events.sort((a, b) => a.t - b.t);
  return {
    platform,
    events,
    variants: [...new Set(used.map((r) => r.variant))],
    profiles: [...new Set(used.flatMap((r) => r.profiles || []))],
    files: used.map((r) => r.file),
    ignored: [...ignored, ...chosen.filter((r) => !used.includes(r)).map((r) => r.file), ...Object.keys(by).filter((p) => p !== platform).flatMap((p) => by[p].map((r) => r.file))],
  };
}
