const db = require('../db');

const formatTrack = (row) => ({
  ...row,
  liked: Boolean(row.liked),
});

const Playlist = {
  findAll() {
    const playlists = db
      .prepare(`
        SELECT p.*, COUNT(pt.track_id) AS track_count, COALESCE(SUM(t.duration), 0) AS total_duration
        FROM playlists p
        LEFT JOIN playlist_tracks pt ON pt.playlist_id = p.id
        LEFT JOIN tracks t ON t.id = pt.track_id
        GROUP BY p.id
        ORDER BY p.id ASC
      `)
      .all();

    return playlists.map((row) => ({ ...row }));
  },

  findById(id) {
    const playlist = db.prepare('SELECT * FROM playlists WHERE id = ?').get(id);
    if (!playlist) return null;

    const tracks = db
      .prepare(`
        SELECT t.*, pt.position
        FROM playlist_tracks pt
        INNER JOIN tracks t ON t.id = pt.track_id
        WHERE pt.playlist_id = ?
        ORDER BY pt.position ASC
      `)
      .all(id)
      .map(formatTrack);

    const total_duration = tracks.reduce((sum, track) => sum + track.duration, 0);

    return {
      ...playlist,
      track_count: tracks.length,
      total_duration,
      tracks,
    };
  },

  addTrack(playlistId, trackId) {
    const playlist = db.prepare('SELECT id FROM playlists WHERE id = ?').get(playlistId);
    if (!playlist) return { error: 'Playlist not found', status: 404 };

    const track = db.prepare('SELECT id FROM tracks WHERE id = ?').get(trackId);
    if (!track) return { error: 'Track not found', status: 404 };

    const maxPos = db
      .prepare('SELECT COALESCE(MAX(position), 0) AS max_pos FROM playlist_tracks WHERE playlist_id = ?')
      .get(playlistId).max_pos;

    db.prepare(`
      INSERT OR IGNORE INTO playlist_tracks (playlist_id, track_id, position)
      VALUES (?, ?, ?)
    `).run(playlistId, trackId, maxPos + 1);

    return { data: this.findById(playlistId) };
  },
};

module.exports = Playlist;
