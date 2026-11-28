// Genera archivos de ejemplo en public/samples con el formato real de cada exportación.
import { writeFileSync, mkdirSync } from 'node:fs';
import { makeSpotifyDemo, makeNetflixDemo, makeYouTubeDemo } from '../src/demo.js';
import { zipSync, strToU8 } from 'fflate';

const dir = new URL('../public/samples/', import.meta.url);
mkdirSync(dir, { recursive: true });

const spotify = makeSpotifyDemo();
// Spotify reparte el historial ampliado en varios archivos por años
const mid = Math.floor(spotify.length / 2);
const files = {
  'Spotify Extended Streaming History/Streaming_History_Audio_2024_0.json': JSON.stringify(spotify.slice(0, mid), null, 1),
  'Spotify Extended Streaming History/Streaming_History_Audio_2024-2025_1.json': JSON.stringify(spotify.slice(mid), null, 1),
};
writeFileSync(new URL('spotify-ejemplo.zip', dir), zipSync(Object.fromEntries(Object.entries(files).map(([k, v]) => [k, strToU8(v)]))));

// Versión básica (datos de cuenta) de una parte del historial
const basic = spotify.slice(-4000).filter((r) => r.master_metadata_track_name).map((r) => ({
  endTime: r.ts.slice(0, 16).replace('T', ' '),
  artistName: r.master_metadata_album_artist_name,
  trackName: r.master_metadata_track_name,
  msPlayed: r.ms_played,
}));
writeFileSync(new URL('StreamingHistory_music_0.json', dir), JSON.stringify(basic, null, 2));

const netflix = makeNetflixDemo();
writeFileSync(new URL('ViewingActivity.csv', dir), netflix);

// Versión sencilla (página de la cuenta): Title,Date con fechas d/m/aa
const simple = ['Title,Date'];
for (const line of netflix.split('\n').slice(1)) {
  const m = /^Alex,(\d{4})-(\d{2})-(\d{2}) [^,]*,[^,]*,,("(?:[^"]|"")*"|[^,]*),,/.exec(line);
  if (!m) continue;
  simple.push(`${m[4]},"${+m[3]}/${+m[2]}/${m[1].slice(2)}"`);
}
writeFileSync(new URL('NetflixViewingHistory.csv', dir), simple.join('\n'));
const yt = makeYouTubeDemo();
writeFileSync(new URL('watch-history.json', dir), JSON.stringify(yt, null, 2));
console.log('YouTube:', yt.length, 'entradas');
console.log('Muestras generadas:', spotify.length, 'escuchas,', netflix.split('\n').length - 1, 'filas de Netflix');
