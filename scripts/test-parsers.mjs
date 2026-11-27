// Comprobaciones rápidas de lectores y estadísticas con los archivos de ejemplo.
import { readFileSync } from 'node:fs';
import { unzipSync, strFromU8 } from 'fflate';
import assert from 'node:assert/strict';
import { parseText } from '../src/parsers/detect.js';
import { splitTitle } from '../src/parsers/netflix.js';
import { computeStats, getPeriods } from '../src/stats.js';

const s = (p) => new URL('../public/samples/' + p, import.meta.url);

const zip = unzipSync(readFileSync(s('spotify-ejemplo.zip')));
const sp = Object.entries(zip).map(([n, d]) => parseText(n, strFromU8(d)));
assert.equal(sp[0].platform, 'spotify'); assert.equal(sp[0].variant, 'extended');
const events = sp.flatMap((r) => r.events).sort((a, b) => a.t - b.t);
const periods = getPeriods(events);
const st = computeStats(events, 'spotify', periods[0]);
console.log('Spotify último año:', Math.round(st.hours), 'h;', st.topGroups.map((g) => g.name).join(', '), '| racha', st.streak.len, '| hora', st.favHour, '| dato', st.facts[0].id);
assert.ok(st.hours > 100 && st.topGroups.length === 5 && st.topTitles.length === 5);

const basic = parseText('StreamingHistory_music_0.json', readFileSync(s('StreamingHistory_music_0.json'), 'utf8'));
assert.equal(basic.variant, 'basic'); assert.ok(basic.events.length > 1000);

const nf = parseText('ViewingActivity.csv', readFileSync(s('ViewingActivity.csv'), 'utf8'));
nf.events.sort((a, b) => a.t - b.t);
assert.equal(nf.variant, 'activity'); assert.deepEqual(nf.profiles.sort(), ['Alex', 'Invitado']);
assert.ok(!nf.events.some((e) => /hook/.test(e.title)));
const ns = computeStats(nf.events.filter((e) => e.profile === 'Alex'), 'netflix', getPeriods(nf.events)[0]);
console.log('Netflix último año:', Math.round(ns.hours), 'h;', ns.topGroups.map((g) => g.name).join(', '), '| racha', ns.streak.len, '| dato', ns.facts[0].id);

const nh = parseText('NetflixViewingHistory.csv', readFileSync(s('NetflixViewingHistory.csv'), 'utf8'));
assert.equal(nh.variant, 'history'); assert.ok(nh.events[0].estimated);
const d = new Date(nh.events.find((e) => true).t); assert.ok(d.getFullYear() >= 2023);

assert.deepEqual(splitTitle('Glass Onion: Un misterio de Knives Out').kind, 'movie');
assert.deepEqual(splitTitle('Dark: Temporada 1: Secretos').group, 'Dark');
assert.deepEqual(splitTitle('The Crown: Season 5: Queen Victoria Syndrome (Episode 1)').kind, 'episode');
assert.deepEqual(splitTitle('Klaus').kind, 'movie');
console.log('OK: todas las comprobaciones pasan');
