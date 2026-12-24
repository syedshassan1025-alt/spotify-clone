# Wavebox — Local Spotify Clone

A clean, localhost-only Spotify clone built with **React (Vite) + Tailwind CSS**, **Node.js + Express**, and **SQLite** (`better-sqlite3`).

Both servers bind strictly to `127.0.0.1` so the app is only reachable locally:
- **Frontend:** `http://localhost:3000` (proxies `/api` and `/audio` to the backend)
- **Backend API & Audio Server:** `http://127.0.0.1:3001`

## Project Structure

```text
spotify-clone/
├── backend/
│   ├── src/
│   │   ├── controllers/     # Express route handlers (tracks, playlists)
│   │   ├── models/          # SQLite models (Track, Playlist)
│   │   ├── routes/          # Express routers (/api/tracks, /api/playlists)
│   │   ├── db.js            # SQLite connection & schema setup
│   │   ├── seed.js          # Idempotent sample catalog seeder
│   │   └── index.js         # Express app bound to 127.0.0.1:3001
│   ├── public/audio/        # 8 local stereo sample WAV tracks
│   ├── data/                # SQLite database file (data/spotify.db)
│   └── package.json
├── frontend/
│   ├── public/covers/       # Album cover artwork
│   ├── src/
│   │   ├── components/      # Sidebar, TopBar, Home, Search, Playlist, QueuePanel, PlayerBar
│   │   ├── services/        # Axios API client
│   │   ├── stores/          # PlayerContext (library state + HTML5 audio engine)
│   │   ├── utils/           # Time formatting & greeting helpers
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   ├── vite.config.js
│   └── package.json
└── README.md
```

## Getting Started (Localhost Only)

### 1. Start the Backend (port 3001)

```bash
cd backend
npm install
npm start
```

The backend automatically initializes `backend/data/spotify.db` and seeds 8 sample tracks and 3 curated playlists on first startup.

To re-run the seed script manually:

```bash
npm run seed
```

### 2. Start the Frontend (port 3000)

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:3000** in your browser.

> **Note for npm 12+ users:** npm 12 may block native install scripts by default. If prompted about `better-sqlite3` (backend) or `esbuild` (frontend), approve and rebuild them:
> ```bash
> npm install-scripts approve better-sqlite3 && npm rebuild better-sqlite3
> npm install-scripts approve esbuild && npm rebuild esbuild
> ```

## Features

- **Working HTML5 audio player** with 8 local stereo `.wav` sample tracks served with HTTP byte-range support (`206 Partial Content`) for smooth seeking.
- **Full playback controls:** play/pause (plus `Space` keyboard shortcut), previous/next, shuffle, repeat (`off` / `all` / `one`), scrubbable progress bar, mute/volume slider, and slide-over **Queue** panel.
- **SQLite-backed library:** curated playlists (`Late Night Drives`, `Morning Focus`, `Coastal Unwind`), live track search by title/artist/album/genre, genre filter chips, and persistent **Liked Songs**.

## API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Health check |
| `GET` | `/api/tracks` | List tracks (supports `?q=...` and `?liked=true`) |
| `GET` | `/api/tracks/:id` | Get a single track |
| `PATCH` | `/api/tracks/:id/like` | Toggle liked state in SQLite |
| `POST` | `/api/tracks` | Add a track record |
| `GET` | `/api/playlists` | List all playlists with track counts |
| `GET` | `/api/playlists/:id` | Get a playlist with ordered tracks |
| `POST` | `/api/playlists/:id/tracks` | Add `{ trackId }` to a playlist |
| `GET` | `/audio/:file.wav` | Stream local sample audio with range support |
