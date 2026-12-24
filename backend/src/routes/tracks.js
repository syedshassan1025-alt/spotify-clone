const express = require('express');
const { listTracks, getTrack, toggleTrackLike, createTrack } = require('../controllers');

const router = express.Router();

router.get('/', listTracks);
router.get('/:id', getTrack);
router.patch('/:id/like', toggleTrackLike);
router.post('/', createTrack);

module.exports = router;
