const db = require('./db');

const SAMPLE_TRACKS = [
  {
    slug: 'midnight-drift',
    title: 'Midnight Drift',
    artist: 'Kora Vale',
    album: 'After Rain',
    genre: 'Downtempo',
    duration: 18,
    audio_url: '/audio/midnight-drift.wav',
    cover_url: '/covers/midnight-drift.png',
    accent_color: '#5a3d28',
    year: 2026,
    liked: 1,
  },
  {
    slug: 'sodium-glow',
    title: 'Sodium Glow',
    artist: 'Kora Vale',
    album: 'After Rain',
    genre: 'Lo-Fi',
    duration: 16,
    audio_url: '/audio/sodium-glow.wav',
    cover_url: '/covers/midnight-drift.png',
    accent_color: '#4a3122',
    year: 2026,
    liked: 0,
  },
  {
    slug: 'coastal-haze',
    title: 'Coastal Haze',
    artist: 'Nori & Finch',
    album: 'Blue Hour',
    genre: 'Ambient',
    duration: 20,
    audio_url: '/audio/coastal-haze.wav',
    cover_url: '/covers/coastal-haze.jpg',
    accent_color: '#2d4750',
    year: 2025,
    liked: 1,
  },
  {
    slug: 'amber-vinyl',
    title: 'Amber Vinyl',
    artist: 'Theo Marrow',
    album: 'Late Afternoon',
    genre: 'Lo-Fi',
    duration: 18,
    audio_url: '/audio/amber-vinyl.wav',
    cover_url: '/covers/amber-vinyl.jpg',
    accent_color: '#6b4738',
    year: 2025,
    liked: 1,
  },
  {
    slug: 'dusty-needle',
    title: 'Dusty Needle',
    artist: 'Theo Marrow',
    album: 'Late Afternoon',
    genre: 'Chillhop',
    duration: 16,
    audio_url: '/audio/dusty-needle.wav',
    cover_url: '/covers/amber-vinyl.jpg',
    accent_color: '#54382c',
    year: 2025,
    liked: 0,
  },
  {
    slug: 'pine-trail',
    title: 'Pine Trail',
    artist: 'Cedar Hollow',
    album: 'Morning Canopy',
    genre: 'Indie Folk',
    duration: 18,
    audio_url: '/audio/pine-trail.wav',
    cover_url: '/covers/pine-trail.jpg',
    accent_color: '#2f4734',
    year: 2026,
    liked: 0,
  },
  {
    slug: 'desert-pulse',
    title: 'Desert Pulse',
    artist: 'Solen',
    album: 'Dune Sketches',
    genre: 'Electronic',
    duration: 18,
    audio_url: '/audio/desert-pulse.wav',
    cover_url: '/covers/desert-pulse.jpg',
    accent_color: '#693a24',
    year: 2026,
    liked: 0,
  },
  {
    slug: 'glass-horizon',
    title: 'Glass Horizon',
    artist: 'Maren Holt',
    album: 'Still Water',
    genre: 'Ambient',
    duration: 20,
    audio_url: '/audio/glass-horizon.wav',
    cover_url: '/covers/glass-horizon.jpg',
    accent_color: '#31404f',
    year: 2024,
    liked: 1,
  },
];

const SAMPLE_PLAYLISTS = [
  {
    slug: 'late-night-drives',
    name: 'Late Night Drives',
    description: 'Warm analog tones and steady low-end grooves for empty streets.',
    cover_url: '/covers/midnight-drift.png',
    accent_color: '#5a3d28',
    owner: 'Local Library',
    trackSlugs: ['midnight-drift', 'sodium-glow', 'desert-pulse', 'amber-vinyl'],
  },
  {
    slug: 'morning-focus',
    name: 'Morning Focus',
    description: 'Gentle acoustic patterns and sunlit textures for deep work.',
    cover_url: '/covers/pine-trail.jpg',
    accent_color: '#2f4734',
    owner: 'Local Library',
    trackSlugs: ['pine-trail', 'amber-vinyl', 'dusty-needle', 'glass-horizon'],
  },
  {
    slug: 'coastal-unwind',
    name: 'Coastal Unwind',
    description: 'Soft horizon pads and slow-breathing melodies to reset.',
    cover_url: '/covers/coastal-haze.jpg',
    accent_color: '#2d4750',
    owner: 'Local Library',
    trackSlugs: ['coastal-haze', 'glass-horizon', 'pine-trail', 'midnight-drift'],
  },
];

function seed({ force = false } = {}) {
  const count = db.prepare('SELECT COUNT(*) AS count FROM tracks').get().count;
  if (count > 0 && !force) {
    return { seeded: false, tracks: count };
  }

  const insertTrack = db.prepare(`
    INSERT OR IGNORE INTO tracks (slug, title, artist, album, genre, duration, audio_url, cover_url, accent_color, year, liked)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertPlaylist = db.prepare(`
    INSERT OR IGNORE INTO playlists (slug, name, description, cover_url, accent_color, owner)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  const insertPlaylistTrack = db.prepare(`
    INSERT OR IGNORE INTO playlist_tracks (playlist_id, track_id, position)
    VALUES (?, ?, ?)
  `);

  const runSeed = db.transaction(() => {
    for (const track of SAMPLE_TRACKS) {
      insertTrack.run(
        track.slug,
        track.title,
        track.artist,
        track.album,
        track.genre,
        track.duration,
        track.audio_url,
        track.cover_url,
        track.accent_color,
        track.year,
        track.liked
      );
    }

    const trackRows = db.prepare('SELECT id, slug FROM tracks').all();
    const trackIdBySlug = new Map(trackRows.map((row) => [row.slug, row.id]));

    for (const playlist of SAMPLE_PLAYLISTS) {
      insertPlaylist.run(
        playlist.slug,
        playlist.name,
        playlist.description,
        playlist.cover_url,
        playlist.accent_color,
        playlist.owner
      );
      const playlistRow = db.prepare('SELECT id FROM playlists WHERE slug = ?').get(playlist.slug);
      if (!playlistRow) continue;

      playlist.trackSlugs.forEach((slug, index) => {
        const trackId = trackIdBySlug.get(slug);
        if (trackId) {
          insertPlaylistTrack.run(playlistRow.id, trackId, index + 1);
        }
      });
    }
  });

  runSeed();
  const finalTracks = db.prepare('SELECT COUNT(*) AS count FROM tracks').get().count;
  const finalPlaylists = db.prepare('SELECT COUNT(*) AS count FROM playlists').get().count;
  return { seeded: true, tracks: finalTracks, playlists: finalPlaylists };
}

if (require.main === module) {
  const result = seed({ force: true });
  console.log('Seed complete:', result);
}

module.exports = seed;
