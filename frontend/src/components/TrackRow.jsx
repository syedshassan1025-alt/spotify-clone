import { Heart, Pause, Play } from 'lucide-react';
import { usePlayer } from '../stores/PlayerContext';
import { formatTime } from '../utils/format';

export default function TrackRow({ track, index, contextQueue, showAlbum = true }) {
  const { currentTrack, isPlaying, playTrack, toggleLike } = usePlayer();
  const isCurrent = currentTrack?.id === track.id;
  const activePlaying = isCurrent && isPlaying;

  return (
    <div
      role="row"
      tabIndex={0}
      id={`track-row-${track.id}`}
      onDoubleClick={() => playTrack(track, contextQueue)}
      onClick={() => playTrack(track, contextQueue)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          playTrack(track, contextQueue);
        }
      }}
      className={`group grid items-center gap-4 px-3 py-2.5 rounded-lg cursor-pointer transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-spotify-green ${
        showAlbum
          ? 'grid-cols-[28px_minmax(0,2fr)_minmax(0,1.2fr)_44px_48px]'
          : 'grid-cols-[28px_minmax(0,1fr)_44px_48px]'
      } ${isCurrent ? 'bg-surface-active/60' : 'hover:bg-surface-hover/70'}`}
    >
      {/* Track Number / Play / Equalizer */}
      <div className="flex items-center justify-center w-7 text-sm tabular-nums">
        {activePlaying ? (
          <div className="flex items-end gap-[2px] h-3.5 group-hover:hidden" aria-hidden="true">
            <span className="w-[3px] h-full bg-spotify-green rounded-full eq-bar" />
            <span className="w-[3px] h-full bg-spotify-green rounded-full eq-bar eq-bar-2" />
            <span className="w-[3px] h-full bg-spotify-green rounded-full eq-bar eq-bar-3" />
          </div>
        ) : (
          <span
            className={`group-hover:hidden ${isCurrent ? 'text-spotify-green font-semibold' : 'text-ink-secondary'}`}
          >
            {index + 1}
          </span>
        )}
        <button
          type="button"
          aria-label={activePlaying ? `Pause ${track.title}` : `Play ${track.title}`}
          onClick={(e) => {
            e.stopPropagation();
            playTrack(track, contextQueue);
          }}
          className="hidden group-hover:flex items-center justify-center text-ink-primary"
        >
          {activePlaying ? (
            <Pause className="w-4 h-4 fill-current" />
          ) : (
            <Play className="w-4 h-4 fill-current ml-0.5" />
          )}
        </button>
      </div>

      {/* Title + Artist */}
      <div className="flex items-center gap-3 min-w-0">
        <img
          src={track.cover_url}
          alt={track.album}
          className="w-10 h-10 rounded object-cover shrink-0 bg-surface-elevated"
          loading="lazy"
        />
        <div className="min-w-0">
          <p className={`text-sm font-semibold truncate ${isCurrent ? 'text-spotify-green' : 'text-ink-primary'}`}>
            {track.title}
          </p>
          <p className="text-xs text-ink-secondary truncate">{track.artist}</p>
        </div>
      </div>

      {/* Album */}
      {showAlbum && (
        <p className="hidden sm:block text-sm text-ink-secondary truncate">{track.album}</p>
      )}

      {/* Like Toggle */}
      <div className="flex justify-end">
        <button
          type="button"
          id={`like-row-${track.id}`}
          aria-label={track.liked ? `Remove ${track.title} from Liked Songs` : `Save ${track.title} to Liked Songs`}
          onClick={(e) => {
            e.stopPropagation();
            toggleLike(track.id);
          }}
          className={`p-1.5 rounded-full transition-colors ${
            track.liked
              ? 'text-spotify-green opacity-100'
              : 'text-ink-secondary opacity-0 group-hover:opacity-100 hover:text-ink-primary focus-visible:opacity-100'
          }`}
        >
          <Heart className={`w-4 h-4 ${track.liked ? 'fill-spotify-green' : ''}`} />
        </button>
      </div>

      {/* Duration */}
      <span className="text-xs text-ink-secondary text-right tabular-nums">
        {formatTime(track.duration)}
      </span>
    </div>
  );
}
