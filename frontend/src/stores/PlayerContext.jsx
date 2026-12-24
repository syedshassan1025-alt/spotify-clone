import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { fetchPlaylists, fetchTracks, toggleTrackLike as apiToggleLike } from '../services/api';

const PlayerContext = createContext(null);

export function PlayerProvider({ children }) {
  const audioRef = useRef(null);

  const [tracks, setTracks] = useState([]);
  const [playlists, setPlaylists] = useState([]);
  const [loadingLibrary, setLoadingLibrary] = useState(true);
  const [libraryError, setLibraryError] = useState(null);

  const [queue, setQueue] = useState([]);
  const [currentTrack, setCurrentTrack] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [isMuted, setIsMuted] = useState(false);
  const [shuffle, setShuffle] = useState(false);
  const [repeatMode, setRepeatMode] = useState('all'); // 'off' | 'all' | 'one'
  const [showQueue, setShowQueue] = useState(false);
  const [audioError, setAudioError] = useState(null);

  // Load initial catalog from SQLite API
  const loadLibrary = useCallback(async () => {
    setLoadingLibrary(true);
    setLibraryError(null);
    try {
      const [trackList, playlistList] = await Promise.all([fetchTracks(), fetchPlaylists()]);
      setTracks(trackList);
      setPlaylists(playlistList);
      setQueue((prev) => (prev.length > 0 ? prev : trackList));
      setCurrentTrack((prev) => prev || trackList[0] || null);
    } catch (err) {
      setLibraryError(
        err?.response?.data?.error ||
          'Could not connect to the local backend API on port 3001. Make sure the backend server is running.'
      );
    } finally {
      setLoadingLibrary(false);
    }
  }, []);

  useEffect(() => {
    loadLibrary();
  }, [loadLibrary]);

  // Create and wire a single HTMLAudioElement instance
  useEffect(() => {
    const audio = new Audio();
    audio.preload = 'metadata';
    audio.volume = volume;
    audioRef.current = audio;

    const handleLoadedMetadata = () => {
      if (Number.isFinite(audio.duration)) {
        setDuration(audio.duration);
      }
      setAudioError(null);
    };

    const handleTimeUpdate = () => {
      setCurrentTime(audio.currentTime);
    };

    const handlePlay = () => {
      setIsPlaying(true);
      setAudioError(null);
    };

    const handlePause = () => {
      setIsPlaying(false);
    };

    const handleError = () => {
      setIsPlaying(false);
      setAudioError('Unable to play this audio file.');
    };

    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('play', handlePlay);
    audio.addEventListener('pause', handlePause);
    audio.addEventListener('error', handleError);

    return () => {
      audio.pause();
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('pause', handlePause);
      audio.removeEventListener('error', handleError);
    };
  }, []);

  // Keep audio element source synced with currentTrack without reloading unnecessarily
  const lastLoadedUrlRef = useRef(null);
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !currentTrack) return;

    if (lastLoadedUrlRef.current !== currentTrack.audio_url) {
      lastLoadedUrlRef.current = currentTrack.audio_url;
      audio.src = currentTrack.audio_url;
      setCurrentTime(0);
      setDuration(currentTrack.duration || 0);
      if (isPlaying) {
        audio.play().catch(() => setIsPlaying(false));
      }
    }
  }, [currentTrack, isPlaying]);

  // Keep volume & mute synced
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = isMuted ? 0 : volume;
  }, [volume, isMuted]);

  const playNext = useCallback(
    (autoTriggered = false) => {
      const list = queue.length > 0 ? queue : tracks;
      if (list.length === 0) return;

      const audio = audioRef.current;
      if (autoTriggered && repeatMode === 'one' && audio) {
        audio.currentTime = 0;
        audio.play().catch(() => setIsPlaying(false));
        return;
      }

      const currentIdx = currentTrack ? list.findIndex((t) => t.id === currentTrack.id) : -1;

      if (shuffle && list.length > 1) {
        let nextIdx = currentIdx;
        while (nextIdx === currentIdx) {
          nextIdx = Math.floor(Math.random() * list.length);
        }
        const nextTrack = list[nextIdx];
        setCurrentTrack(nextTrack);
        setIsPlaying(true);
        if (audio) {
          lastLoadedUrlRef.current = nextTrack.audio_url;
          audio.src = nextTrack.audio_url;
          audio.play().catch(() => setIsPlaying(false));
        }
        return;
      }

      const isLast = currentIdx === list.length - 1;
      if (autoTriggered && isLast && repeatMode === 'off') {
        setIsPlaying(false);
        if (audio) audio.currentTime = 0;
        setCurrentTime(0);
        return;
      }

      const nextTrack = list[(currentIdx + 1) % list.length];
      setCurrentTrack(nextTrack);
      setIsPlaying(true);
      if (audio) {
        lastLoadedUrlRef.current = nextTrack.audio_url;
        audio.src = nextTrack.audio_url;
        audio.play().catch(() => setIsPlaying(false));
      }
    },
    [queue, tracks, currentTrack, shuffle, repeatMode]
  );

  // Wire ended listener whenever playNext updates
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const handleEnded = () => playNext(true);
    audio.addEventListener('ended', handleEnded);
    return () => audio.removeEventListener('ended', handleEnded);
  }, [playNext]);

  const playPrev = useCallback(() => {
    const audio = audioRef.current;
    if (audio && audio.currentTime > 3) {
      audio.currentTime = 0;
      setCurrentTime(0);
      return;
    }

    const list = queue.length > 0 ? queue : tracks;
    if (list.length === 0) return;

    const currentIdx = currentTrack ? list.findIndex((t) => t.id === currentTrack.id) : 0;
    const prevTrack = list[(currentIdx - 1 + list.length) % list.length];
    setCurrentTrack(prevTrack);
    setIsPlaying(true);
    if (audio) {
      lastLoadedUrlRef.current = prevTrack.audio_url;
      audio.src = prevTrack.audio_url;
      audio.play().catch(() => setIsPlaying(false));
    }
  }, [queue, tracks, currentTrack]);

  const playTrack = useCallback(
    (track, nextQueue) => {
      if (!track) return;
      const audio = audioRef.current;

      if (nextQueue && nextQueue.length > 0) {
        setQueue(nextQueue);
      }

      if (currentTrack?.id === track.id && audio) {
        if (isPlaying) {
          audio.pause();
        } else {
          if (lastLoadedUrlRef.current !== track.audio_url) {
            lastLoadedUrlRef.current = track.audio_url;
            audio.src = track.audio_url;
          }
          audio.play().catch(() => setIsPlaying(false));
        }
        return;
      }

      setCurrentTrack(track);
      setCurrentTime(0);
      setDuration(track.duration || 0);
      setIsPlaying(true);
      if (audio) {
        lastLoadedUrlRef.current = track.audio_url;
        audio.src = track.audio_url;
        audio.play().catch(() => setIsPlaying(false));
      }
    },
    [currentTrack, isPlaying]
  );

  const togglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const target = currentTrack || tracks[0];
    if (!target) return;

    if (!currentTrack) {
      playTrack(target, tracks);
      return;
    }

    if (isPlaying) {
      audio.pause();
    } else {
      if (lastLoadedUrlRef.current !== target.audio_url) {
        lastLoadedUrlRef.current = target.audio_url;
        audio.src = target.audio_url;
      }
      audio.play().catch(() => setIsPlaying(false));
    }
  }, [currentTrack, tracks, isPlaying, playTrack]);

  const seekTo = useCallback((seconds) => {
    const audio = audioRef.current;
    if (!audio || !Number.isFinite(seconds)) return;
    const clamped = Math.max(0, Math.min(seconds, audio.duration || duration || seconds));
    audio.currentTime = clamped;
    setCurrentTime(clamped);
  }, [duration]);

  const changeVolume = useCallback((val) => {
    const next = Math.max(0, Math.min(1, val));
    setVolume(next);
    if (next > 0) setIsMuted(false);
  }, []);

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => !prev);
  }, []);

  const toggleShuffle = useCallback(() => {
    setShuffle((prev) => !prev);
  }, []);

  const cycleRepeat = useCallback(() => {
    setRepeatMode((prev) => (prev === 'off' ? 'all' : prev === 'all' ? 'one' : 'off'));
  }, []);

  const toggleQueue = useCallback(() => {
    setShowQueue((prev) => !prev);
  }, []);

  const toggleLike = useCallback(async (trackId) => {
    try {
      const updated = await apiToggleLike(trackId);
      setTracks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
      setQueue((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
      setCurrentTrack((prev) => (prev?.id === updated.id ? updated : prev));
    } catch (err) {
      console.error('Failed to toggle like:', err);
    }
  }, []);

  // Spacebar shortcut for play/pause when not typing in an input
  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = e.target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || e.target?.isContentEditable) return;
      if (e.code === 'Space') {
        e.preventDefault();
        togglePlay();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [togglePlay]);

  const likedTracks = useMemo(() => tracks.filter((t) => t.liked), [tracks]);

  const value = useMemo(
    () => ({
      tracks,
      likedTracks,
      playlists,
      loadingLibrary,
      libraryError,
      reloadLibrary: loadLibrary,
      queue,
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
      playTrack,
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
    }),
    [
      tracks,
      likedTracks,
      playlists,
      loadingLibrary,
      libraryError,
      loadLibrary,
      queue,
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
      playTrack,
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
    ]
  );

  return <PlayerContext.Provider value={value}>{children}</PlayerContext.Provider>;
}

export function usePlayer() {
  const ctx = useContext(PlayerContext);
  if (!ctx) throw new Error('usePlayer must be used inside PlayerProvider');
  return ctx;
}
