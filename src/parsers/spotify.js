// Spotify: historial ampliado (Streaming_History_Audio_*.json) y datos básicos de cuenta (StreamingHistory*.json).

export function looksLikeSpotify(json) {
  if (!Array.isArray(json) || !json.length) return null;
  const s = json.find((x) => x && typeof x === 'object') || {};
  if ('ts' in s && 'ms_played' in s) return 'extended';
  if ('endTime' in s && 'msPlayed' in s) return 'basic';
  return null;
}

export function parseSpotify(json) {
  const kind = looksLikeSpotify(json);
  const out = [];
  if (kind === 'extended') {
    for (const r of json) {
      const ms = +r.ms_played || 0;
      if (ms <= 0) continue;
      const end = Date.parse(r.ts);
      if (Number.isNaN(end)) continue;
      if (r.master_metadata_track_name) {
        out.push({
          t: end - ms, ms, kind: 'music',
          title: r.master_metadata_track_name,
          group: r.master_metadata_album_artist_name || '—',
          sub: r.master_metadata_album_album_name || '',
          skipped: r.skipped === true || (r.reason_end === 'fwdbtn' && ms < 30000),
        });
      } else if (r.episode_name || r.episode_show_name) {
        out.push({ t: end - ms, ms, kind: 'podcast', title: r.episode_name || '—', group: r.episode_show_name || '—' });
      } else if (r.audiobook_title) {
        out.push({ t: end - ms, ms, kind: 'podcast', title: r.audiobook_chapter_title || r.audiobook_title, group: r.audiobook_title });
      }
    }
  } else if (kind === 'basic') {
    for (const r of json) {
      const ms = +r.msPlayed || 0;
      if (ms <= 0) continue;
      // endTime viene en UTC con formato "2024-01-31 23:59"
      const end = Date.parse(String(r.endTime).replace(' ', 'T') + 'Z');
      if (Number.isNaN(end)) continue;
      if (r.trackName || r.artistName) {
        out.push({ t: end - ms, ms, kind: 'music', title: r.trackName || '—', group: r.artistName || '—', skipped: ms < 30000 });
      } else if (r.podcastName || r.episodeName) {
        out.push({ t: end - ms, ms, kind: 'podcast', title: r.episodeName || '—', group: r.podcastName || '—' });
      }
    }
  }
  return { platform: 'spotify', variant: kind, events: out };
}
