import { Clock, Pause, Play, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';
import { usePlayer } from '../stores/PlayerContext';
import { getGreeting } from '../utils/format';
import TrackCard from './TrackCard';
import TrackRow from './TrackRow';

export default function Home() {
  const {
    tracks,
    playlists,
    loadingLibrary,
    libraryError,
    reloadLibrary,
    currentTrack,
    isPlaying,
    playTrack,
  } = usePlayer();

  const ambientColor = currentTrack?.accent_color || '#2f4734';

  if (loadingLibrary) {
    return (
      <div className="px-5 md:px-7 py-6 space-y-6 animate-pulse">
        <div className="h-9 w-56 rounded-lg bg-surface-hover" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-16 rounded-lg bg-surface-elevated" />
          ))}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="aspect-[4/5] rounded-xl bg-surface-elevated" />
          ))}
        </div>
      </div>
    );
  }

  if (libraryError) {
    return (
      <div className="px-5 md:px-7 py-16 flex flex-col items-center justify-center text-center gap-4">
        <p className="text-lg font-bold text-ink-primary">Backend connection unavailable</p>
        <p className="text-sm text-ink-secondary max-w-md">{libraryError}</p>
        <button
          type="button"
          onClick={reloadLibrary}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-spotify-green hover:bg-spotify-green-bright text-black text-sm font-bold transition-colors"
        >
          <RefreshCw className="w-4 h-4" />
          Retry connection
        </button>
      </div>
    );
  }

  return (
    <div className="relative pb-8">
      {/* Dynamic subtle ambient wash tinted by active album */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-80 transition-colors duration-700"
        style={{
          background: `linear-gradient(180deg, ${ambientColor}80 0%, rgba(18, 18, 18, 0) 100%)`,
        }}
      />

      <div className="relative px-5 md:px-7 pt-2 space-y-9">
        {/* Greeting + Quick Playlist Access */}
        <section>
          <h1 className="text-3xl font-extrabold tracking-tight text-ink-primary mb-5">
            {getGreeting()}
          </h1>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {playlists.map((playlist) => {
              const isPlaylistPlaying =
                isPlaying && currentTrack?.cover_url === playlist.cover_url;
              return (
                <Link
                  key={playlist.id}
                  to={`/playlist/${playlist.id}`}
                  id={`quick-playlist-${playlist.id}`}
                  className="group flex items-center gap-4 h-16 rounded-lg overflow-hidden bg-white/[0.07] hover:bg-white/[0.14] transition-colors pr-3"
                >
                  <img
                    src={playlist.cover_url}
                    alt={playlist.name}
                    className="w-16 h-16 object-cover shrink-0 shadow-md"
                  />
                  <span className="text-sm font-bold text-ink-primary truncate flex-1">
                    {playlist.name}
                  </span>
                  <span
                    className={`w-10 h-10 rounded-full bg-spotify-green text-black shadow-lg flex items-center justify-center shrink-0 transition-all duration-200 ${
                      isPlaylistPlaying
                        ? 'opacity-100 scale-100'
                        : 'opacity-0 scale-90 group-hover:opacity-100 group-hover:scale-100'
                    }`}
                    aria-hidden="true"
                  >
                    {isPlaylistPlaying ? (
                      <Pause className="w-4 h-4 fill-black" />
                    ) : (
                      <Play className="w-4 h-4 fill-black ml-0.5" />
                    )}
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Featured Sample Tracks Grid */}
        <section>
          <div className="flex items-end justify-between mb-4">
            <h2 className="text-xl font-bold tracking-tight text-ink-primary">
              Ready to Play
            </h2>
            <button
              type="button"
              onClick={() => playTrack(tracks[0], tracks)}
              className="text-xs font-bold uppercase tracking-wider text-ink-secondary hover:text-ink-primary transition-colors"
            >
              Play all
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {tracks.slice(0, 4).map((track) => (
              <TrackCard key={track.id} track={track} contextQueue={tracks} />
            ))}
          </div>
        </section>

        {/* Full Track Catalog Table */}
        <section>
          <h2 className="text-xl font-bold tracking-tight text-ink-primary mb-3">
            Sample Library
          </h2>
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
            {tracks.map((track, idx) => (
              <TrackRow key={track.id} track={track} index={idx} contextQueue={tracks} />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
