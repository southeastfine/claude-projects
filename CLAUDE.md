# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

- `npm run dev` — Start Vite dev server (localhost:5173)
- `npm run build` — TypeScript check + production build
- `npm run lint` — ESLint
- `npx tsc --noEmit` — TypeScript type check only
- `npm run preview` — Preview production build

## Architecture

**Stack**: React 19 + Vite + TypeScript + Tailwind CSS v3 + Zustand v5 + lucide-react

### State Management (Zustand v5)

Three stores — all mutations go through store actions:

- `playerStore` — currentTrack, queue, isPlaying, volume, progress, repeat/shuffle. Controls the singleton Audio element.
- `libraryStore` — all scanned tracks, search/filter state. `filteredTracks()` returns computed subset.
- `playlistStore` — playlists (CRUD + drag-reorder), favorites (string[] of track IDs), recentTracks (ordered string[], capped at 100).

**Important**: Zustand v5's `subscribe` no longer supports `subscribe(selector, callback)`. Only `subscribe((state, prevState) => {})`. Always use this single-listener pattern.

### Audio Engine

The Audio element is a **module-level singleton** in `useAudioPlayer.ts`. The hook subscribes to playerStore and wires playback. The standalone `seek(time)` function is exported directly — callable from any component without calling the hook.

### Data Persistence

IndexedDB via `idb` library (`data/db.ts`). Stores: tracks, playlists, favorites, recent. Loaded on mount in `App.tsx`. `fileHandle` is **not** serialized (stripped when saving tracks), so it's only available during the current session after a folder scan.

### File Import

- **File System Access API** (`window.showDirectoryPicker`) for folder scanning — recursively walks directories, extracts metadata via `music-metadata`, creates object URLs for album art.
- **File input** for individual file selection. Both paths call `scanFiles`/`scanDirectory` → `addTracks` (dedup by filePath) → `saveTracks`.

### UI Component Tree

```
AppLayout
├── Sidebar (navigation + playlist list)
├── main content area (switches by ViewType)
│   ├── LibraryView (search + filter tabs + song/artist/album grid)
│   ├── PlaylistView (favorites/recent/playlist management)
│   └── NowPlayingView (album art + info + lyrics + queue)
└── BottomPlayer (always-visible player bar)
    ├── ProgressBar (drag-to-seek)
    ├── PlayerControls (play/pause/prev/next/shuffle/repeat)
    └── VolumeControl (hover-to-reveal slider)
```

### Key Dev Notes

- Node.js 20.19+ or 22.12+ required (the `tsc -b` in build depends on it; downgrade to Vite 5 for older Node)
- Tailwind v3 — opacity shorthands like `bg-white/8` don't work; use `bg-white/10` or arbitrary `bg-white/[0.08]`
- `music-metadata` is large (~250KB in bundle) due to format parsers; lazy-imported via dynamic `import()`
- The template `App.css` and `assets/` folder should be deleted after scaffolding
- Strict TypeScript with `noUnusedLocals` and `noUnusedParameters` — unused imports/vars cause build errors
