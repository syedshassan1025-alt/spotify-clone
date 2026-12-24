const db = require('../db');

const formatTrack = (row) => {
  if (!row) return null;
  return {
    ...row,
    liked: Boolean(row.liked),
  };
};

const Track = {
  findAll({ q, liked } = {}) {
    const conditions = [];
    const params = [];

    if (q && q.trim()) {
      const pattern = `%${q.trim()}%`;
      conditions.push('(title LIKE ? OR artist LIKE ? OR album LIKE ? OR genre LIKE ?)');
      params.push(pattern, pattern, pattern, pattern);
    }

    if (liked === 'true' || liked === true || liked === 1) {
      conditions.push('liked = 1');
    }

    const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const rows = db.prepare(`SELECT * FROM tracks ${where} ORDER BY id ASC`).all(...params);
    return rows.map(formatTrack);
  },

  findById(id) {
    const row = db.prepare('SELECT * FROM tracks WHERE id = ?').get(id);
    return formatTrack(row);
  },

  toggleLike(id) {
    const existing = db.prepare('SELECT id, liked FROM tracks WHERE id = ?').get(id);
    if (!existing) return null;
    const nextLiked = existing.liked ? 0 : 1;
    db.prepare('UPDATE tracks SET liked = ? WHERE id = ?').run(nextLiked, id);
    return this.findById(id);
  },

  create({ slug, title, artist, album, genre, duration, audio_url, cover_url, accent_color, year }) {
    const stmt = db.prepare(`
      INSERT INTO tracks (slug, title, artist, album, genre, duration, audio_url, cover_url, accent_color, year)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const info = stmt.run(
      slug,
      title,
      artist,
      album,
      genre || 'Instrumental',
      duration,
      audio_url,
      cover_url,
      accent_color || '#2e4d3f',
      year || new Date().getFullYear()
    );
    return this.findById(info.lastInsertRowid);
  },
};

module.exports = Track;
