import { useState, useEffect, useRef, useCallback } from 'react';
import type { LibraryFilter } from '../../types';
import { useLibraryStore } from '../../stores/libraryStore';
import { usePlayerStore } from '../../stores/playerStore';
import { SongList } from './SongList';
import { loadTracks, saveTracks } from '../../data/db';
import { scanFiles, scanDirectory } from '../../utils/metadata';
import {
  Search,
  List,
  User,
  Disc,
  FolderOpen,
  Upload,
  Loader2,
  ArrowLeft,
  X,
} from 'lucide-react';

const FILTER_TABS: { key: LibraryFilter; icon: React.ElementType; label: string }[] = [
  { key: 'all', icon: List, label: 'All' },
  { key: 'artist', icon: User, label: 'Artists' },
  { key: 'album', icon: Disc, label: 'Albums' },
  { key: 'folder', icon: FolderOpen, label: 'Folders' },
];

export function LibraryView() {
  const {
    tracks,
    filter,
    searchQuery,
    isLoading,
    setTracks,
    addTracks,
    setFilter,
    setSearchQuery,
    setLoading,
    filteredTracks,
    artists,
    albums,
    getTracksByArtist,
    getTracksByAlbum,
  } = useLibraryStore();

  const setQueue = usePlayerStore((s) => s.setQueue);

  const [drillType, setDrillType] = useState<'artist' | 'album' | null>(null);
  const [drillValue, setDrillValue] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load persisted tracks on mount
  useEffect(() => {
    let cancelled = false;
    const init = async () => {
      setLoading(true);
      try {
        const saved = await loadTracks();
        if (!cancelled && saved.length > 0) {
          setTracks(saved);
        }
      } catch (err) {
        console.error('Failed to load tracks from IndexedDB:', err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    init();
    return () => {
      cancelled = true;
    };
  }, [setTracks, setLoading]);

  // ── Scan folder via File System Access API ──
  const handleScanFolder = useCallback(async () => {
    if (!('showDirectoryPicker' in window)) {
      console.warn('File System Access API is not available in this browser.');
      return;
    }
    try {
      const dirHandle = await (window as unknown as { showDirectoryPicker(): Promise<FileSystemDirectoryHandle> }).showDirectoryPicker();
      setLoading(true);
      const { tracks: scanned } = await scanDirectory(dirHandle);
      if (scanned.length > 0) {
        addTracks(scanned);
        await saveTracks(useLibraryStore.getState().tracks);
      }
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        // User cancelled – silent
        return;
      }
      console.error('Failed to scan folder:', err);
    } finally {
      setLoading(false);
    }
  }, [addTracks, setLoading]);

  // ── Add files via file input ──
  const handleFileSelect = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files;
      if (!files || files.length === 0) return;

      setLoading(true);
      try {
        const scanned = await scanFiles(files);
        if (scanned.length > 0) {
          addTracks(scanned);
          await saveTracks(useLibraryStore.getState().tracks);
        }
      } catch (err) {
        console.error('Failed to scan files:', err);
      } finally {
        setLoading(false);
        // Reset so the same files can be re-selected
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
      }
    },
    [addTracks, setLoading],
  );

  // ── Play handler ──
  const handlePlay = useCallback(
    (index: number) => {
      const all = filteredTracks();
      if (all.length > 0) {
        setQueue(all, index);
      }
    },
    [filteredTracks, setQueue],
  );

  const enterDrill = useCallback((type: 'artist' | 'album', value: string) => {
    setDrillType(type);
    setDrillValue(value);
  }, []);

  const exitDrill = useCallback(() => {
    setDrillType(null);
    setDrillValue('');
  }, []);

  // ── Loading (initial, no tracks yet) ──
  if (isLoading && tracks.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <Loader2 size={36} className="animate-spin text-primary-400" />
      </div>
    );
  }

  // ── Drill-down view (artist / album) ──
  if (drillType && drillValue) {
    const drillTracks =
      drillType === 'artist'
        ? getTracksByArtist(drillValue)
        : getTracksByAlbum(drillValue);

    return (
      <div className="flex flex-col h-full p-6 overflow-hidden">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6 flex-shrink-0">
          <button
            className="p-1.5 rounded-lg text-surface-400 hover:text-white hover:bg-white/10 transition-colors"
            onClick={exitDrill}
            aria-label="Back to library"
          >
            <ArrowLeft size={20} />
          </button>
          <div className="min-w-0">
            <h2 className="text-xl font-bold text-white truncate">{drillValue}</h2>
            <p className="text-xs text-surface-400">
              {drillTracks.length} {drillTracks.length === 1 ? 'track' : 'tracks'}
            </p>
          </div>
        </div>

        {/* Track list */}
        <div className="flex-1 overflow-y-auto">
          <SongList
            tracks={drillTracks}
            showAlbum={drillType === 'artist'}
            showIndex
            onPlay={(index) => setQueue(drillTracks, index)}
            emptyMessage={`No tracks found for this ${drillType}.`}
          />
        </div>
      </div>
    );
  }

  // ── Main library view ──
  const displayTracks = filteredTracks();
  const artistList = artists();
  const albumList = albums();

  return (
    <div className="flex flex-col h-full p-6 overflow-hidden">
      {/* ═══ Top bar ═══ */}
      <div className="flex items-center gap-3 mb-6 flex-shrink-0">
        {/* Search */}
        <div className="relative flex-1 max-w-sm">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-surface-500 pointer-events-none"
          />
          <input
            type="text"
            placeholder="Search tracks, artists, albums..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-9 py-2.5 bg-white/5 border border-white/5 rounded-lg
                       text-sm text-white placeholder-surface-500
                       focus:outline-none focus:border-primary-500/50 focus:bg-white/10
                       transition-colors"
          />
          {searchQuery && (
            <button
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded text-surface-400 hover:text-white transition-colors"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
            >
              <X size={14} />
            </button>
          )}
        </div>

        {/* Filter tabs */}
        <div className="flex items-center bg-white/5 rounded-lg p-1 flex-shrink-0">
          {FILTER_TABS.map(({ key, icon: Icon, label }) => (
            <button
              key={key}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                filter === key
                  ? 'bg-white/10 text-white shadow-sm'
                  : 'text-surface-400 hover:text-white hover:bg-white/5'
              }`}
              onClick={() => {
                setFilter(key);
                exitDrill();
              }}
            >
              <Icon size={14} />
              <span className="hidden sm:inline">{label}</span>
            </button>
          ))}
        </div>

        {/* Loading spinner (incremental) */}
        {isLoading && (
          <Loader2 size={18} className="animate-spin text-surface-400 flex-shrink-0 ml-1" />
        )}

        {/* Action buttons */}
        <div className="flex items-center gap-2 ml-auto flex-shrink-0">
          <input
            ref={fileInputRef}
            type="file"
            accept="audio/*"
            multiple
            className="hidden"
            onChange={handleFileSelect}
          />
          <button
            className="btn-text flex items-center gap-1.5 px-3 py-2"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload size={15} />
            <span className="hidden sm:inline">Add Files</span>
          </button>
          <button
            className="btn-text flex items-center gap-1.5 px-3 py-2"
            onClick={handleScanFolder}
          >
            <FolderOpen size={15} />
            <span className="hidden sm:inline">Scan Folder</span>
          </button>
        </div>
      </div>

      {/* ═══ Content area ═══ */}
      <div className="flex-1 overflow-y-auto">
        {/* All tracks */}
        {filter === 'all' && (
          <SongList
            tracks={displayTracks}
            showAlbum
            showIndex
            onPlay={handlePlay}
            emptyMessage="No tracks yet. Add some music to get started."
          />
        )}

        {/* Artist grid */}
        {filter === 'artist' && (
          <>
            {artistList.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
                {artistList.map((artist) => {
                  const count = getTracksByArtist(artist).length;
                  return (
                    <button
                      key={artist}
                      className="flex flex-col items-center gap-3 p-5 rounded-xl bg-white/5 border border-white/5
                                 hover:bg-white/10 hover:border-white/10 transition-all text-left group cursor-pointer"
                      onClick={() => enterDrill('artist', artist)}
                    >
                      <div className="w-16 h-16 rounded-full bg-white/10 flex items-center justify-center
                                      group-hover:bg-white/10 transition-colors flex-shrink-0">
                        <User size={26} className="text-surface-400" />
                      </div>
                      <div className="text-center w-full min-w-0">
                        <p className="text-sm font-medium text-white truncate">
                          {artist}
                        </p>
                        <p className="text-xs text-surface-500 mt-0.5">
                          {count} {count === 1 ? 'track' : 'tracks'}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-20 text-surface-500 select-none">
                <User size={52} className="mb-4 opacity-30" />
                <p className="text-sm">No artists found. Import some music first.</p>
              </div>
            )}
          </>
        )}

        {/* Album grid */}
        {filter === 'album' && (
          <>
            {albumList.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
                {albumList.map((album) => {
                  const albumTracks = getTracksByAlbum(album);
                  const count = albumTracks.length;
                  const artist = albumTracks[0]?.artist ?? 'Unknown Artist';
                  return (
                    <button
                      key={album}
                      className="flex flex-col items-center gap-3 p-5 rounded-xl bg-white/5 border border-white/5
                                 hover:bg-white/10 hover:border-white/10 transition-all text-left group cursor-pointer"
                      onClick={() => enterDrill('album', album)}
                    >
                      <div className="w-16 h-16 rounded-lg bg-white/10 flex items-center justify-center
                                      group-hover:bg-white/10 transition-colors flex-shrink-0">
                        <Disc size={26} className="text-surface-400" />
                      </div>
                      <div className="text-center w-full min-w-0">
                        <p className="text-sm font-medium text-white truncate">
                          {album}
                        </p>
                        <p className="text-xs text-surface-500 truncate mt-0.5">
                          {artist}
                        </p>
                        <p className="text-[0.7rem] text-surface-500 mt-0.5">
                          {count} {count === 1 ? 'track' : 'tracks'}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-20 text-surface-500 select-none">
                <Disc size={52} className="mb-4 opacity-30" />
                <p className="text-sm">No albums found. Import some music first.</p>
              </div>
            )}
          </>
        )}

        {/* Folder scan prompt */}
        {filter === 'folder' && (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-20 h-20 rounded-2xl bg-white/5 flex items-center justify-center mb-6">
              <FolderOpen size={36} className="text-surface-500" />
            </div>
            <h3 className="text-lg font-semibold text-white mb-2">
              Scan a Music Folder
            </h3>
            <p className="text-sm text-surface-400 max-w-sm mb-6 leading-relaxed">
              Choose a folder on your computer to import all supported audio files
              (MP3, FLAC, WAV, AAC, OGG, M4A, WMA, OPUS).
            </p>
            <button
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg
                         bg-primary-500 text-white font-medium text-sm
                         hover:bg-primary-400 active:scale-[0.98] transition-all"
              onClick={handleScanFolder}
            >
              <FolderOpen size={17} />
              Choose Folder
            </button>
            {tracks.length > 0 && (
              <p className="text-xs text-surface-500 mt-3">
                {tracks.length} {tracks.length === 1 ? 'track' : 'tracks'} already in library
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
