import { useState } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import Home from './components/Home';
import PlayerBar from './components/PlayerBar';
import Playlist from './components/Playlist';
import QueuePanel from './components/QueuePanel';
import Search from './components/Search';
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';
import { PlayerProvider } from './stores/PlayerContext';

function AppShell() {
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <div className="h-screen w-screen overflow-hidden flex flex-col bg-canvas text-ink-primary">
      {/* Main workspace row */}
      <div className="flex-1 min-h-0 flex gap-2 p-2 pb-0">
        <Sidebar />

        <main className="flex-1 min-w-0 bg-surface rounded-xl overflow-y-auto flex flex-col relative">
          <TopBar searchValue={searchQuery} onSearchChange={setSearchQuery} />
          <div className="flex-1">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/search" element={<Search query={searchQuery} />} />
              <Route path="/liked" element={<Playlist mode="liked" />} />
              <Route path="/playlist/:id" element={<Playlist mode="playlist" />} />
              <Route path="*" element={<Home />} />
            </Routes>
          </div>
        </main>

        <QueuePanel />
      </div>

      {/* Persistent bottom audio player */}
      <PlayerBar />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <PlayerProvider>
        <AppShell />
      </PlayerProvider>
    </BrowserRouter>
  );
}
