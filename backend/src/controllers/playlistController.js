const { Playlist } = require('../models');

const listPlaylists = (req, res) => {
  const playlists = Playlist.findAll();
  res.json(playlists);
};

const getPlaylist = (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'Invalid playlist ID' });
  }
  const playlist = Playlist.findById(id);
  if (!playlist) {
    return res.status(404).json({ error: 'Playlist not found' });
  }
  res.json(playlist);
};

const addTrackToPlaylist = (req, res) => {
  const playlistId = Number(req.params.id);
  const trackId = Number(req.body?.trackId);
  if (!Number.isInteger(playlistId) || !Number.isInteger(trackId)) {
    return res.status(400).json({ error: 'Valid playlist id param and trackId body field are required' });
  }
  const result = Playlist.addTrack(playlistId, trackId);
  if (result.error) {
    return res.status(result.status).json({ error: result.error });
  }
  res.status(201).json(result.data);
};

module.exports = {
  listPlaylists,
  getPlaylist,
  addTrackToPlaylist,
};
