import { Pause, Play, X } from 'lucide-react';
import { usePlayer } from '../stores/PlayerContext';

export default function QueuePanel() {
  const { showQueue, toggleQueue, queue, currentTrack, isPlaying, playTrack } = usePlayer();

  if (!showQueue) return null;

  const currentIdx = currentTrack ? queue.findIndex((t) => t.id === currentTrack.id) : -1;
  const upNext =
    currentIdx >= 0 ? [...queue.slice(currentIdx + 1), ...queue.slice(0, currentIdx)] : queue;

  return (
    <aside
      id="queue-panel"
      aria-label="Playback queue"
      className="hidden lg:flex flex-col w-[300px] shrink-0 bg-surface rounded-xl overflow-hidden h-full"
    >
      <div className="flex items-center justify-between px-4 py-3.5 border-b border-white/5">
        <h2 className="text-sm font-bold text-ink-primary">Queue</h2>
        <button
          type="button"
          onClick={toggleQueue}
          aria-label="Close queue panel"
          className="p-1.5 rounded-full text-ink-secondary hover:text-ink-primary hover:bg-surface-hover transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {currentTrack && (
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-ink-secondary mb-2.5">
              Now Playing
            </p>
            <div className="flex items-center gap-3 p-2 rounded-lg bg-surface-elevated">
              <img
                src={currentTrack.cover_url}
                alt={currentTrack.album}
                className="w-12 h-12 rounded object-cover shrink-0"
              />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-spotify-green truncate">
                  {currentTrack.title}
                </p>
                <p className="text-xs text-ink-secondary truncate">{currentTrack.artist}</p>
              </div>
              <button
                type="button"
                aria-label={isPlaying ? 'Pause current track' : 'Play current track'}
                onClick={() => playTrack(currentTrack)}
                className="p-1.5 rounded-full text-ink-primary hover:bg-surface-active transition-colors"
              >
                {isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current" />}
              </button>
            </div>
          </div>
        )}

        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-ink-secondary mb-2.5">
            Next Up
          </p>
          <div className="space-y-1">
            {upNext.map((track) => (
              <button
                key={track.id}
                type="button"
                onClick={() => playTrack(track)}
                className="w-full flex items-center gap-3 p-2 rounded-lg hover:bg-surface-hover/80 transition-colors text-left"
              >
                <img
                  src={track.cover_url}
                  alt={track.album}
                  className="w-10 h-10 rounded object-cover shrink-0"
                />
                <div className="min-w-0">
                  <p className="text-sm font-medium text-ink-primary truncate">{track.title}</p>
                  <p className="text-xs text-ink-secondary truncate">{track.artist}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </aside>
  );
}
