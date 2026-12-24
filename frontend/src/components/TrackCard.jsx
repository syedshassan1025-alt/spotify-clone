import { Pause, Play } from 'lucide-react';
import { usePlayer } from '../stores/PlayerContext';

export default function TrackCard({ track, contextQueue }) {
  const { currentTrack, isPlaying, playTrack } = usePlayer();
  const isCurrent = currentTrack?.id === track.id;
  const activePlaying = isCurrent && isPlaying;

  return (
    <div
      role="button"
      tabIndex={0}
      id={`track-card-${track.id}`}
      onClick={() => playTrack(track, contextQueue)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          playTrack(track, contextQueue);
        }
      }}
      className="group relative bg-surface-elevated hover:bg-surface-hover rounded-xl p-3.5 transition-all duration-200 cursor-pointer flex flex-col gap-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-spotify-green"
    >
      <div className="relative aspect-square w-full overflow-hidden rounded-lg shadow-lg shadow-black/40 bg-surface-active">
        <img
          src={track.cover_url}
          alt={`${track.album} cover art`}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          loading="lazy"
        />
        <button
          type="button"
          aria-label={activePlaying ? `Pause ${track.title}` : `Play ${track.title}`}
          onClick={(e) => {
            e.stopPropagation();
            playTrack(track, contextQueue);
          }}
          className={`absolute right-2.5 bottom-2.5 w-11 h-11 rounded-full bg-spotify-green hover:bg-spotify-green-bright text-black shadow-xl shadow-black/50 flex items-center justify-center transition-all duration-200 hover:scale-105 ${
            activePlaying
              ? 'opacity-100 translate-y-0'
              : 'opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 focus-visible:opacity-100 focus-visible:translate-y-0'
          }`}
        >
          {activePlaying ? (
            <Pause className="w-5 h-5 fill-black" />
          ) : (
            <Play className="w-5 h-5 fill-black ml-0.5" />
          )}
        </button>
      </div>

      <div className="min-w-0">
        <h3
          className={`text-[15px] font-bold truncate leading-snug ${
            isCurrent ? 'text-spotify-green' : 'text-ink-primary'
          }`}
        >
          {track.title}
        </h3>
        <p className="text-xs text-ink-secondary truncate mt-1">
          {track.artist} · {track.genre}
        </p>
      </div>
    </div>
  );
}
