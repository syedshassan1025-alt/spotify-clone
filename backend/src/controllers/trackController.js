const { Track } = require('../models');

const listTracks = (req, res) => {
  const { q, liked } = req.query;
  const tracks = Track.findAll({ q, liked });
  res.json(tracks);
};

const getTrack = (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'Invalid track ID' });
  }
  const track = Track.findById(id);
  if (!track) {
    return res.status(404).json({ error: 'Track not found' });
  }
  res.json(track);
};

const toggleTrackLike = (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'Invalid track ID' });
  }
  const track = Track.toggleLike(id);
  if (!track) {
    return res.status(404).json({ error: 'Track not found' });
  }
  res.json(track);
};

const createTrack = (req, res) => {
  const { title, artist, album, genre, duration, audio_url, cover_url, accent_color, year } = req.body || {};
  if (!title || !artist || !album || !audio_url || !cover_url) {
    return res.status(400).json({
      error: 'title, artist, album, audio_url, and cover_url are required',
    });
  }
  const slug = `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now()}`;
  const track = Track.create({
    slug,
    title,
    artist,
    album,
    genre,
    duration: Number(duration) || 18,
    audio_url,
    cover_url,
    accent_color,
    year: Number(year) || new Date().getFullYear(),
  });
  res.status(201).json(track);
};

module.exports = {
  listTracks,
  getTrack,
  toggleTrackLike,
  createTrack,
};
