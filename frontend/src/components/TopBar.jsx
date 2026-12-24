import { ChevronLeft, ChevronRight, Home, Search, X } from 'lucide-react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';

export default function TopBar({ searchValue, onSearchChange }) {
  const navigate = useNavigate();
  const location = useLocation();
  const isSearchPage = location.pathname === '/search';

  return (
    <header className="sticky top-0 z-20 flex items-center justify-between gap-4 px-5 md:px-7 py-3.5 bg-surface/75 backdrop-blur-md">
      <div className="flex items-center gap-3 flex-1 min-w-0">
        {/* History Navigation */}
        <div className="hidden sm:flex items-center gap-2 shrink-0">
          <button
            type="button"
            id="btn-history-back"
            onClick={() => navigate(-1)}
            aria-label="Go back"
            className="w-8 h-8 rounded-full bg-black/60 hover:bg-black/90 text-ink-secondary hover:text-ink-primary flex items-center justify-center transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            id="btn-history-forward"
            onClick={() => navigate(1)}
            aria-label="Go forward"
            className="w-8 h-8 rounded-full bg-black/60 hover:bg-black/90 text-ink-secondary hover:text-ink-primary flex items-center justify-center transition-colors"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Mobile Nav Shortcuts */}
        <div className="flex md:hidden items-center gap-1.5 shrink-0">
          <NavLink
            to="/"
            end
            aria-label="Home"
            className={({ isActive }) =>
              `p-2 rounded-full ${isActive ? 'bg-surface-active text-white' : 'text-ink-secondary'}`
            }
          >
            <Home className="w-5 h-5" />
          </NavLink>
          <NavLink
            to="/search"
            aria-label="Search"
            className={({ isActive }) =>
              `p-2 rounded-full ${isActive ? 'bg-surface-active text-white' : 'text-ink-secondary'}`
            }
          >
            <Search className="w-5 h-5" />
          </NavLink>
        </div>

        {/* Search bar on Search view */}
        {isSearchPage && (
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              role="searchbox"
              id="global-search-input"
              value={searchValue}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="What do you want to play?"
              autoFocus
              className="w-full h-10 pl-10 pr-9 rounded-full bg-surface-hover text-sm text-ink-primary placeholder:text-ink-muted border border-transparent focus:border-white/30 focus:bg-surface-active focus:outline-none transition-colors"
            />
            {searchValue && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => onSearchChange('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-secondary hover:text-ink-primary"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Local status text */}
      <div className="hidden sm:flex items-center gap-2 text-xs font-medium text-ink-secondary shrink-0">
        <span className="w-1.5 h-1.5 rounded-full bg-spotify-green" aria-hidden="true" />
        <span>Local SQLite Library</span>
      </div>
    </header>
  );
}
