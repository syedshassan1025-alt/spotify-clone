import { Heart, Home, Library, ListMusic, Search } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { usePlayer } from '../stores/PlayerContext';

export default function Sidebar() {
  const { playlists, likedTracks, currentTrack, isPlaying } = usePlayer();

  const navClass = ({ isActive }) =>
    `flex items-center gap-3.5 px-3 py-2.5 rounded-lg text-sm font-semibold transition-colors ${
      isActive
        ? 'text-ink-primary bg-surface-active/80'
        : 'text-ink-secondary hover:text-ink-primary hover:bg-surface-hover/50'
    }`;

  return (
    <aside className="hidden md:flex flex-col w-[264px] shrink-0 gap-2 h-full select-none">
      {/* Brand + Primary Navigation */}
      <div className="bg-surface rounded-xl p-4 flex flex-col gap-3">
        <NavLink to="/" className="flex items-center gap-2.5 px-2 py-1 group">
          <span className="w-8 h-8 rounded-full bg-spotify-green flex items-center justify-center shrink-0 transition-transform group-hover:scale-105">
            <svg viewBox="0 0 24 24" className="w-4.5 h-4.5 text-black" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
              <path d="M5.5 9.5c4.2-1.2 8.8-.9 13 1" />
              <path d="M6.8 13c3.5-.9 7.2-.7 10.6.8" />
              <path d="M8.2 16.4c2.6-.6 5.4-.5 7.9.6" />
            </svg>
          </span>
          <span className="text-lg font-extrabold tracking-tight text-ink-primary">Wavebox</span>
        </NavLink>

        <nav className="flex flex-col gap-1" aria-label="Main navigation">
          <NavLink to="/" end className={navClass} id="nav-home">
            <Home className="w-5 h-5" />
            <span>Home</span>
          </NavLink>
          <NavLink to="/search" className={navClass} id="nav-search">
            <Search className="w-5 h-5" />
            <span>Search</span>
          </NavLink>
        </nav>
      </div>

      {/* Library Panel */}
      <div className="bg-surface rounded-xl flex-1 flex flex-col min-h-0 overflow-hidden">
        <div className="flex items-center gap-3 px-5 pt-4 pb-3 text-ink-secondary">
          <Library className="w-5 h-5" />
          <span className="text-sm font-bold tracking-tight">Your Library</span>
        </div>

        <div className="flex-1 overflow-y-auto px-2 pb-3 space-y-1">
          <NavLink
            to="/liked"
            id="nav-liked-songs"
            className={({ isActive }) =>
              `flex items-center gap-3 p-2 rounded-lg transition-colors ${
                isActive ? 'bg-surface-active/80' : 'hover:bg-surface-hover/70'
              }`
            }
          >
            <div className="w-11 h-11 rounded-md bg-gradient-to-br from-emerald-600 to-teal-900 flex items-center justify-center shrink-0">
              <Heart className="w-5 h-5 text-white fill-white" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-ink-primary truncate">Liked Songs</p>
              <p className="text-xs text-ink-secondary truncate">
                Playlist · {likedTracks.length} {likedTracks.length === 1 ? 'track' : 'tracks'}
              </p>
            </div>
          </NavLink>

          <div className="pt-2 pb-1 px-3 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
            <ListMusic className="w-3.5 h-3.5" />
            <span>Curated Playlists</span>
          </div>

          {playlists.map((playlist) => {
            const isActivePlaylist = isPlaying && currentTrack?.cover_url === playlist.cover_url;
            return (
              <NavLink
                key={playlist.id}
                to={`/playlist/${playlist.id}`}
                id={`nav-playlist-${playlist.id}`}
                className={({ isActive }) =>
                  `flex items-center gap-3 p-2 rounded-lg transition-colors ${
                    isActive ? 'bg-surface-active/80' : 'hover:bg-surface-hover/70'
                  }`
                }
              >
                <img
                  src={playlist.cover_url}
                  alt={playlist.name}
                  className="w-11 h-11 rounded-md object-cover shrink-0 bg-surface-elevated"
                />
                <div className="min-w-0 flex-1">
                  <p
                    className={`text-sm font-semibold truncate ${
                      isActivePlaylist ? 'text-spotify-green' : 'text-ink-primary'
                    }`}
                  >
                    {playlist.name}
                  </p>
                  <p className="text-xs text-ink-secondary truncate">
                    {playlist.owner} · {playlist.track_count} tracks
                  </p>
                </div>
              </NavLink>
            );
          })}
        </div>
      </div>
    </aside>
  );
}
