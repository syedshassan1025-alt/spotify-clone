import axios from 'axios';

export const api = axios.create({
  baseURL: '/api',
  timeout: 10000,
});

export async function fetchTracks(params = {}) {
  const { data } = await api.get('/tracks', { params });
  return data;
}

export async function toggleTrackLike(trackId) {
  const { data } = await api.patch(`/tracks/${trackId}/like`);
  return data;
}

export async function fetchPlaylists() {
  const { data } = await api.get('/playlists');
  return data;
}

export async function fetchPlaylistById(playlistId) {
  const { data } = await api.get(`/playlists/${playlistId}`);
  return data;
}
