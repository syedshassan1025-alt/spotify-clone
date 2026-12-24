import { Clock, Heart, Pause, Play } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { fetchPlaylistById } from '../services/api';
import { usePlayer } from '../stores/PlayerContext';
import { formatTotalDuration } from '../utils/format';
import TrackRow from './TrackRow';

export default function Playlist({ mode = 'playlist' }) {
  const { id } = useParams();
  const { likedTracks, tracks: allTracks, currentTrack, isPlaying, playTrack, togglePlay } =
    usePlayer();

  const [playlistData, setPlaylistData] = useState(null);
  const [loading, setLoading] = useState(mode === 'playlist');
  const [error, setError] = useState(null);

  useEffect(() => {
    if (mode === 'liked') {
      setLoading(false);
      setError(null);
      return;
    }

    let active = true;
    setLoading(true);
    setError(null);
    fetchPlaylistById(id)
      .then((data) => {
        if (active) setPlaylistData(data);
      })
      .catch((err) => {
        if (active) setError(err?.response?.data?.error || 'Could not load playlist.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id, mode]);

  if (loading) {
    return (
      <div className="px-5 md:px-7 py-8 space-y-6 animate-pulse">
        <div className="flex items-end gap-6">
          <div className="w-48 h-48 rounded-lg bg-surface-elevated shrink-0" />
          <div className="space-y-3 flex-1">
            <div className="h-4 w-20 bg-surface-hover rounded" />
            <div className="h-12 w-72 bg-surface-hover rounded" />
            <div className="h-4 w-56 bg-surface-hover rounded" />
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="px-5 md:px-7 py-16 text-center">
        <p className="text-lg font-bold text-ink-primary">{error}</p>
      </div>
    );
  }

  const isLiked = mode === 'liked';
  // Keep track `liked` states live from PlayerContext
  const trackMap = new Map(allTracks.map((t) => [t.id, t]));
  const displayTracks = isLiked
    ? likedTracks
    : (playlistData?.tracks || []).map((t) => trackMap.get(t.id) || t);

  const title = isLiked ? 'Liked Songs' : playlistData?.name || 'Playlist';
  const description = isLiked
    ? 'Tracks you saved from your local SQLite library.'
    : playlistData?.description || '';
  const accentColor = isLiked ? '#1c5240' : playlistData?.accent_color || '#2f4734';
  const totalDuration = displayTracks.reduce((sum, t) => sum + (t.duration || 0), 0);

  const isCurrentInPlaylist = displayTracks.some((t) => t.id === currentTrack?.id);
  const playlistActive = isCurrentInPlaylist && isPlaying;

  const handleHeroPlay = () => {
    if (displayTracks.length === 0) return;
    if (isCurrentInPlaylist) {
      togglePlay();
    } else {
      playTrack(displayTracks[0], displayTracks);
    }
  };

  return (
    <div className="relative pb-10">
      {/* Header Ambient Backdrop */}
      <div
        className="px-5 md:px-7 pt-6 pb-7 flex flex-col sm:flex-row sm:items-end gap-6"
        style={{
          background: `linear-gradient(180deg, ${accentColor}cc 0%, rgba(18, 18, 18, 0.4) 100%)`,
        }}
      >
        {isLiked ? (
          <div className="w-40 h-40 md:w-48 md:h-48 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-950 shadow-2xl shadow-black/50 flex items-center justify-center shrink-0">
            <Heart className="w-20 h-20 text-white fill-white" />
          </div>
        ) : (
          <img
            src={playlistData?.cover_url}
            alt={title}
            className="w-40 h-40 md:w-48 md:h-48 rounded-lg object-cover shadow-2xl shadow-black/50 shrink-0"
          />
        )}

        <div className="min-w-0 space-y-2.5">
          <p className="text-xs font-bold uppercase tracking-wider text-white/90">Playlist</p>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight">
            {title}
          </h1>
          {description && <p className="text-sm text-white/80 max-w-xl">{description}</p>}
          <p className="text-xs font-semibold text-white/80">
            {isLiked ? 'You' : playlistData?.owner} · {displayTracks.length}{' '}
            {displayTracks.length === 1 ? 'track' : 'tracks'} · {formatTotalDuration(totalDuration)}
          </p>
        </div>
      </div>

      {/* Controls + Tracklist */}
      <div className="px-5 md:px-7 pt-5 space-y-5">
        <div className="flex items-center gap-4">
          <button
            type="button"
            id="playlist-play-btn"
            disabled={displayTracks.length === 0}
            onClick={handleHeroPlay}
            aria-label={playlistActive ? `Pause ${title}` : `Play ${title}`}
            className="w-14 h-14 rounded-full bg-spotify-green hover:bg-spotify-green-bright hover:scale-105 active:scale-95 text-black flex items-center justify-center shadow-xl shadow-black/40 transition-all disabled:opacity-40"
          >
            {playlistActive ? (
              <Pause className="w-6 h-6 fill-black" />
            ) : (
              <Play className="w-6 h-6 fill-black ml-0.5" />
            )}
          </button>
        </div>

        {displayTracks.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-base font-semibold text-ink-primary">No tracks saved yet</p>
            <p className="text-sm text-ink-secondary mt-1">
              Click the heart icon on any track to add it to {title}.
            </p>
          </div>
        ) : (
          <div>
            <div className="grid grid-cols-[28px_minmax(0,2fr)_minmax(0,1.2fr)_44px_48px] items-center gap-4 px-3 pb-2 border-b border-white/10 text-xs font-semibold uppercase tracking-wider text-ink-muted">
              <span className="text-center">#</span>
              <span>Title</span>
              <span className="hidden sm:block">Album</span>
              <span />
              <span className="flex justify-end">
                <Clock className="w-3.5 h-3.5" aria-label="Duration" />
              </span>
            </div>
            <div className="mt-2 space-y-0.5">
              {displayTracks.map((track, idx) => (
                <TrackRow
                  key={track.id}
                  track={track}
                  index={idx}
                  contextQueue={displayTracks}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
