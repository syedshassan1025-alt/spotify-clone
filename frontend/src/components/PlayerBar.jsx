import {
  Heart,
  ListMusic,
  Pause,
  Play,
  Repeat,
  Repeat1,
  Shuffle,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { usePlayer } from '../stores/PlayerContext';
import { formatTime } from '../utils/format';

export default function PlayerBar() {
  const {
    currentTrack,
    isPlaying,
    currentTime,
    duration,
    volume,
    isMuted,
    shuffle,
    repeatMode,
    showQueue,
    audioError,
    togglePlay,
    playNext,
    playPrev,
    seekTo,
    changeVolume,
    toggleMute,
    toggleShuffle,
    cycleRepeat,
    toggleQueue,
    toggleLike,
  } = usePlayer();

  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;
  const effectiveVolume = isMuted ? 0 : volume;
  const volumePct = Math.round(effectiveVolume * 100);

  return (
    <footer
      aria-label="Audio player"
      className="h-[88px] shrink-0 bg-canvas border-t border-white/5 px-4 md:px-6 grid grid-cols-[minmax(0,1fr)_auto] md:grid-cols-[minmax(0,1fr)_minmax(280px,1.5fr)_minmax(0,1fr)] items-center gap-4 select-none"
    >
      {/* Left: Active Track Meta */}
      <div className="flex items-center gap-3.5 min-w-0">
        {currentTrack ? (
          <>
            <img
              src={currentTrack.cover_url}
              alt={currentTrack.album}
              className="w-14 h-14 rounded-md object-cover shrink-0 shadow-md shadow-black/50 bg-surface-elevated"
            />
            <div className="min-w-0">
              <p id="player-track-title" className="text-sm font-semibold text-ink-primary truncate">
                {currentTrack.title}
              </p>
              <p id="player-track-artist" className="text-xs text-ink-secondary truncate mt-0.5">
                {audioError || `${currentTrack.artist} · ${currentTrack.album}`}
              </p>
            </div>
            <button
              type="button"
              id="player-like-btn"
              aria-label={currentTrack.liked ? 'Remove from Liked Songs' : 'Save to Liked Songs'}
              onClick={() => toggleLike(currentTrack.id)}
              className={`ml-1 p-1.5 rounded-full transition-colors shrink-0 hidden sm:flex ${
                currentTrack.liked
                  ? 'text-spotify-green'
                  : 'text-ink-secondary hover:text-ink-primary'
              }`}
            >
              <Heart className={`w-4 h-4 ${currentTrack.liked ? 'fill-spotify-green' : ''}`} />
            </button>
          </>
        ) : (
          <div className="text-xs text-ink-muted">Select a track to play</div>
        )}
      </div>

      {/* Center: Transport Controls + Scrubber */}
      <div className="flex flex-col items-center gap-2 w-full">
        <div className="flex items-center gap-3 sm:gap-5">
          <button
            type="button"
            id="btn-shuffle"
            aria-label={shuffle ? 'Disable shuffle' : 'Enable shuffle'}
            aria-pressed={shuffle}
            onClick={toggleShuffle}
            className={`hidden sm:flex p-1.5 rounded-full transition-colors relative ${
              shuffle ? 'text-spotify-green' : 'text-ink-secondary hover:text-ink-primary'
            }`}
          >
            <Shuffle className="w-4 h-4" />
            {shuffle && (
              <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-spotify-green" />
            )}
          </button>

          <button
            type="button"
            id="btn-prev"
            aria-label="Previous track"
            onClick={playPrev}
            disabled={!currentTrack}
            className="p-1.5 text-ink-secondary hover:text-ink-primary disabled:opacity-40 transition-colors"
          >
            <SkipBack className="w-5 h-5 fill-current" />
          </button>

          <button
            type="button"
            id="btn-play-pause"
            aria-label={isPlaying ? 'Pause' : 'Play'}
            onClick={togglePlay}
            disabled={!currentTrack}
            className="w-9 h-9 rounded-full bg-white hover:scale-105 active:scale-95 text-black flex items-center justify-center transition-transform disabled:opacity-40"
          >
            {isPlaying ? (
              <Pause className="w-4 h-4 fill-black" />
            ) : (
              <Play className="w-4 h-4 fill-black ml-0.5" />
            )}
          </button>

          <button
            type="button"
            id="btn-next"
            aria-label="Next track"
            onClick={() => playNext(false)}
            disabled={!currentTrack}
            className="p-1.5 text-ink-secondary hover:text-ink-primary disabled:opacity-40 transition-colors"
          >
            <SkipForward className="w-5 h-5 fill-current" />
          </button>

          <button
            type="button"
            id="btn-repeat"
            aria-label={`Repeat mode: ${repeatMode}`}
            onClick={cycleRepeat}
            className={`hidden sm:flex p-1.5 rounded-full transition-colors relative ${
              repeatMode !== 'off'
                ? 'text-spotify-green'
                : 'text-ink-secondary hover:text-ink-primary'
            }`}
          >
            {repeatMode === 'one' ? (
              <Repeat1 className="w-4 h-4" />
            ) : (
              <Repeat className="w-4 h-4" />
            )}
            {repeatMode !== 'off' && (
              <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-spotify-green" />
            )}
          </button>
        </div>

        {/* Progress Bar */}
        <div className="hidden md:flex items-center gap-2.5 w-full max-w-xl">
          <span id="player-current-time" className="text-[11px] text-ink-secondary tabular-nums w-9 text-right">
            {formatTime(currentTime)}
          </span>
          <div className="group relative flex-1 flex items-center h-4">
            <div className="w-full h-1 rounded-full bg-white/20 overflow-hidden pointer-events-none">
              <div
                className="h-full bg-white group-hover:bg-spotify-green rounded-full transition-colors"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <input
              type="range"
              id="player-seek-slider"
              aria-label="Seek audio position"
              min={0}
              max={duration || 1}
              step={0.1}
              value={Math.min(currentTime, duration || 1)}
              onChange={(e) => seekTo(Number(e.target.value))}
              className="range-slider absolute inset-0"
            />
          </div>
          <span id="player-duration" className="text-[11px] text-ink-secondary tabular-nums w-9">
            {formatTime(duration)}
          </span>
        </div>
      </div>

      {/* Right: Queue & Volume */}
      <div className="hidden md:flex items-center justify-end gap-3">
        <button
          type="button"
          id="btn-toggle-queue"
          aria-label="Toggle queue panel"
          aria-pressed={showQueue}
          onClick={toggleQueue}
          className={`p-2 rounded-full transition-colors ${
            showQueue ? 'text-spotify-green bg-surface-hover/70' : 'text-ink-secondary hover:text-ink-primary'
          }`}
        >
          <ListMusic className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2 w-28">
          <button
            type="button"
            id="btn-mute"
            aria-label={isMuted ? 'Unmute' : 'Mute'}
            onClick={toggleMute}
            className="text-ink-secondary hover:text-ink-primary transition-colors shrink-0"
          >
            {effectiveVolume === 0 ? (
              <VolumeX className="w-4 h-4" />
            ) : (
              <Volume2 className="w-4 h-4" />
            )}
          </button>
          <div className="group relative flex-1 flex items-center h-4">
            <div className="w-full h-1 rounded-full bg-white/20 overflow-hidden pointer-events-none">
              <div
                className="h-full bg-white group-hover:bg-spotify-green rounded-full transition-colors"
                style={{ width: `${volumePct}%` }}
              />
            </div>
            <input
              type="range"
              id="player-volume-slider"
              aria-label="Volume"
              min={0}
              max={1}
              step={0.01}
              value={effectiveVolume}
              onChange={(e) => changeVolume(Number(e.target.value))}
              className="range-slider absolute inset-0"
            />
          </div>
        </div>
      </div>
    </footer>
  );
}
