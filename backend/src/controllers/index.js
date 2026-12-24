const trackController = require('./trackController');
const playlistController = require('./playlistController');

module.exports = {
  ...trackController,
  ...playlistController,
};
