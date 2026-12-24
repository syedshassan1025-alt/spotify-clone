const express = require('express');
const tracksRouter = require('./tracks');
const playlistsRouter = require('./playlists');

const router = express.Router();

router.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'spotify-clone-backend' });
});

router.use('/tracks', tracksRouter);
router.use('/playlists', playlistsRouter);

module.exports = router;
