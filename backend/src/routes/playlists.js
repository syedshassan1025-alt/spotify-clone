const express = require('express');
const { listPlaylists, getPlaylist, addTrackToPlaylist } = require('../controllers');

const router = express.Router();

router.get('/', listPlaylists);
router.get('/:id', getPlaylist);
router.post('/:id/tracks', addTrackToPlaylist);

module.exports = router;
