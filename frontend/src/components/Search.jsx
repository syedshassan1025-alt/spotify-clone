import { Clock, Search as SearchIcon } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { fetchTracks } from '../services/api';
import { usePlayer } from '../stores/PlayerContext';
import TrackCard from './TrackCard';
import TrackRow from './TrackRow';

export default function Search({ query }) {
  const { tracks: libraryTracks } = usePlayer();
  const [selectedGenre, setSelectedGenre] = useState('All');
  const [results, setResults] = useState(libraryTracks);
  const [searching, setSearching] = useState(false);

  const genres = useMemo(() => {
    const unique = Array.from(new Set(libraryTracks.map((t) => t.genre)));
    return ['All', ...unique];
  }, [libraryTracks]);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      if (!query.trim()) {
        setResults(libraryTracks);
        setSearching(false);
        return;
      }
      setSearching(true);
      try {
        const data = await fetchTracks({ q: query });
        if (active) setResults(data);
      } catch {
        // Fallback to client filter if request fails
        if (active) {
          const lower = query.toLowerCase();
          setResults(
            libraryTracks.filter(
              (t) =>
                t.title.toLowerCase().includes(lower) ||
                t.artist.toLowerCase().includes(lower) ||
                t.album.toLowerCase().includes(lower) ||
                t.genre.toLowerCase().includes(lower)
            )
          );
        }
      } finally {
        if (active) setSearching(false);
      }
    }, 150);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query, libraryTracks]);

  const filtered = useMemo(() => {
    if (selectedGenre === 'All') return results;
    return results.filter((t) => t.genre === selectedGenre);
  }, [results, selectedGenre]);

  return (
    <div className="px-5 md:px-7 pt-2 pb-8 space-y-6">
      <div className="space-y-4">
        <h1 className="text-3xl font-extrabold tracking-tight text-ink-primary">Search</h1>

        {/* Genre Chips */}
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter by genre">
          {genres.map((genre) => {
            const active = selectedGenre === genre;
            return (
              <button
                key={genre}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedGenre(genre)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-white text-black'
                    : 'bg-surface-hover text-ink-primary hover:bg-surface-active'
                }`}
              >
                {genre}
              </button>
            );
          })}
        </div>
      </div>

      {searching ? (
        <p className="text-sm text-ink-secondary">Searching tracks…</p>
      ) : filtered.length === 0 ? (
        <div className="py-16 flex flex-col items-center justify-center text-center gap-3">
          <SearchIcon className="w-10 h-10 text-ink-muted" />
          <p className="text-lg font-bold text-ink-primary">No matching tracks found</p>
          <p className="text-sm text-ink-secondary">
            Try a different title, artist, album, or reset the genre filter.
          </p>
        </div>
      ) : (
        <div className="space-y-8">
          <section>
            <h2 className="text-lg font-bold text-ink-primary mb-3">
              {query.trim() ? `Results for "${query.trim()}"` : 'Browse All Tracks'}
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
              {filtered.map((track, idx) => (
                <TrackRow key={track.id} track={track} index={idx} contextQueue={filtered} />
              ))}
            </div>
          </section>

          <section>
            <h2 className="text-lg font-bold text-ink-primary mb-4">Artwork View</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {filtered.map((track) => (
                <TrackCard key={track.id} track={track} contextQueue={filtered} />
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
