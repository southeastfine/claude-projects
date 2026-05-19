import { useState, useMemo, useCallback, type DragEvent } from 'react';
import {
  Heart,
  Clock,
  ListMusic,
  Plus,
  Music4,
  Trash2,
  Play,


  Search,
  X,
  GripVertical,
} from 'lucide-react';
import { usePlayerStore } from '../../stores/playerStore';
import { useLibraryStore } from '../../stores/libraryStore';
import { usePlaylistStore } from '../../stores/playlistStore';
import { formatTime } from '../../utils/format';
import type { Track, Playlist } from '../../types';

interface Props {
  filter: 'playlists' | 'favorites' | 'recent';
}

// ─── Empty State ────────────────────────────────────────────────────────────

function EmptyState({ icon: Icon, message }: { icon: React.ElementType; message: string }) {
  return (
    <div className="flex flex-col items-center justify-center h-full gap-3 text-surface-500">
      <Icon size={48} strokeWidth={1} />
      <p className="text-sm">{message}</p>
    </div>
  );
}

// ─── Section Header ─────────────────────────────────────────────────────────

function SectionHeader({
  title,
  count,
  action,
}: {
  title: string;
  count: number;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between px-5 py-4 border-b border-white/5">
      <div className="flex items-center gap-2">
        <h2 className="text-lg font-semibold text-white">{title}</h2>
        <span className="text-xs text-surface-500">{count} tracks</span>
      </div>
      {action}
    </div>
  );
}

// ─── Track Row (favorites / recent) ─────────────────────────────────────────

function TrackRow({
  track,
  index,
  isCurrent,
  isPlaying,
  isFav,
  onPlay,
  onToggleFav,
}: {
  track: Track;
  index: number;
  isCurrent: boolean;
  isPlaying: boolean;
  isFav: boolean;
  onPlay: (index: number) => void;
  onToggleFav: (id: string) => void;
}) {
  return (
    <div
      className={`group flex items-center gap-3 px-4 py-2 mx-2 rounded-lg cursor-pointer transition-colors
        ${isCurrent ? 'bg-white/10 text-white' : 'text-surface-300 hover:bg-white/5 hover:text-white'}`}
      onClick={() => onPlay(index)}
    >
      {/* index / play icon */}
      <span className="w-8 text-center flex-shrink-0">
        {isCurrent && isPlaying ? (
          <Music4 size={14} className="text-primary-400 mx-auto animate-pulse" />
        ) : (
          <span className="text-xs text-surface-500 group-hover:hidden tabular-nums">
            {index + 1}
          </span>
        )}
        {!isCurrent || !isPlaying ? (
          <Play size={12} className="text-white hidden group-hover:block mx-auto" fill="currentColor" />
        ) : null}
      </span>

      {/* cover / fallback */}
      {track.coverUrl ? (
        <img
          src={track.coverUrl}
          alt={track.album}
          className="w-8 h-8 rounded object-cover flex-shrink-0"
          onError={(e) => {
            (e.target as HTMLImageElement).style.display = 'none';
            ((e.target as HTMLImageElement).nextElementSibling as HTMLElement).style.display = 'flex';
          }}
        />
      ) : null}
      <div
        className={`w-8 h-8 rounded bg-surface-700 flex-shrink-0 items-center justify-center ${track.coverUrl ? 'hidden' : 'flex'}`}
      >
        <Music4 size={14} className="text-surface-400" />
      </div>

      {/* title + artist */}
      <div className="flex-1 min-w-0">
        <p className={`text-sm truncate ${isCurrent ? 'text-primary-400 font-medium' : 'text-white'}`}>
          {track.title}
        </p>
        <p className="text-xs text-surface-400 truncate">{track.artist}</p>
      </div>

      {/* duration */}
      <span className="text-xs text-surface-500 tabular-nums w-12 text-right flex-shrink-0">
        {formatTime(track.duration)}
      </span>

      {/* favorite toggle */}
      <button
        className={`p-1.5 rounded-md transition-colors flex-shrink-0
          ${isFav
            ? 'text-red-400 hover:text-red-300 opacity-100'
            : 'text-surface-500 hover:text-red-400 opacity-0 group-hover:opacity-100'}`}
        onClick={(e) => {
          e.stopPropagation();
          onToggleFav(track.id);
        }}
        title={isFav ? 'Remove from favorites' : 'Add to favorites'}
      >
        <Heart size={15} fill={isFav ? 'currentColor' : 'none'} />
      </button>
    </div>
  );
}

// ─── Favorites View ─────────────────────────────────────────────────────────

function FavoritesView() {
  const tracks = useLibraryStore((s) => s.tracks);
  const { getFavoriteIds, toggleFavorite, isFavorite } = usePlaylistStore();
  const { currentTrack, isPlaying, setQueue } = usePlayerStore();

  const favIds = getFavoriteIds();
  const favTracks = useMemo(
    () => favIds.map((id) => tracks.find((t) => t.id === id)).filter((t): t is Track => t !== undefined),
    [favIds, tracks],
  );

  if (favTracks.length === 0) {
    return <EmptyState icon={Heart} message="No favorites yet" />;
  }

  return (
    <div className="flex flex-col h-full">
      <SectionHeader title="Favorites" count={favTracks.length} />
      <div className="flex-1 overflow-y-auto py-2">
        {favTracks.map((track, i) => (
          <TrackRow
            key={track.id}
            track={track}
            index={i}
            isCurrent={currentTrack?.id === track.id}
            isPlaying={isPlaying}
            isFav={isFavorite(track.id)}
            onPlay={(idx) => setQueue(favTracks, idx)}
            onToggleFav={toggleFavorite}
          />
        ))}
      </div>
    </div>
  );
}

// ─── Recent View ────────────────────────────────────────────────────────────

function RecentView() {
  const tracks = useLibraryStore((s) => s.tracks);
  const { getRecentIds, toggleFavorite, isFavorite } = usePlaylistStore();
  const { currentTrack, isPlaying, setQueue } = usePlayerStore();

  const recentIds = getRecentIds();
  const recentTracks = useMemo(
    () =>
      recentIds
        .map((id) => tracks.find((t) => t.id === id))
        .filter((t): t is Track => t !== undefined),
    [recentIds, tracks],
  );

  if (recentTracks.length === 0) {
    return <EmptyState icon={Clock} message="No recently played tracks" />;
  }

  return (
    <div className="flex flex-col h-full">
      <SectionHeader title="Recently Played" count={recentTracks.length} />
      <div className="flex-1 overflow-y-auto py-2">
        {recentTracks.map((track, i) => (
          <TrackRow
            key={track.id}
            track={track}
            index={i}
            isCurrent={currentTrack?.id === track.id}
            isPlaying={isPlaying}
            isFav={isFavorite(track.id)}
            onPlay={(idx) => setQueue(recentTracks, idx)}
            onToggleFav={toggleFavorite}
          />
        ))}
      </div>
    </div>
  );
}

// ─── Add Tracks Modal ───────────────────────────────────────────────────────

function AddTracksModal({
  playlist,
  onClose,
}: {
  playlist: Playlist;
  onClose: () => void;
}) {
  const [query, setQuery] = useState('');
  const tracks = useLibraryStore((s) => s.tracks);
  const { addToPlaylist } = usePlaylistStore();

  const availableTracks = useMemo(() => {
    const q = query.toLowerCase();
    return tracks.filter(
      (t) =>
        !playlist.tracks.includes(t.id) &&
        (!q || t.title.toLowerCase().includes(q) || t.artist.toLowerCase().includes(q)),
    );
  }, [tracks, playlist.tracks, query]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60"
      onClick={onClose}
    >
      <div
        className="w-[420px] max-h-[480px] bg-surface-800 border border-white/5 rounded-xl shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-white/5">
          <h3 className="text-sm font-semibold text-white">
            Add tracks to {playlist.name}
          </h3>
          <button className="btn-icon" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        {/* search */}
        <div className="px-4 py-3">
          <div className="flex items-center gap-2 px-3 py-2 bg-surface-700 rounded-lg border border-white/5">
            <Search size={14} className="text-surface-400 flex-shrink-0" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search library..."
              className="bg-transparent text-sm text-white placeholder-surface-500 outline-none flex-1"
            />
            {query && (
              <button onClick={() => setQuery('')} className="text-surface-400 hover:text-white">
                <X size={14} />
              </button>
            )}
          </div>
        </div>

        {/* track list */}
        <div className="flex-1 overflow-y-auto">
          {availableTracks.length === 0 ? (
            <p className="text-xs text-surface-500 text-center py-8">
              {query ? 'No matching tracks found' : 'All library tracks are already in this playlist'}
            </p>
          ) : (
            availableTracks.map((track) => (
              <div
                key={track.id}
                className="flex items-center gap-3 px-4 py-2 hover:bg-white/5 cursor-pointer transition-colors"
                onClick={() => {
                  addToPlaylist(playlist.id, track.id);
                }}
              >
                <Plus size={14} className="text-surface-400 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-white truncate">{track.title}</p>
                  <p className="text-xs text-surface-400 truncate">{track.artist}</p>
                </div>
                <span className="text-xs text-surface-500 flex-shrink-0">
                  {formatTime(track.duration)}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Playlists View ─────────────────────────────────────────────────────────

function PlaylistsView() {
  const {
    playlists,
    selectedPlaylistId,
    selectPlaylist,
    createPlaylist,
    deletePlaylist,
    removeFromPlaylist,
    reorderPlaylist,
  } = usePlaylistStore();
  const { currentTrack, isPlaying, setQueue } = usePlayerStore();
  const tracks = useLibraryStore((s) => s.tracks);

  const [showAddModal, setShowAddModal] = useState(false);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  const selectedPlaylist = useMemo(
    () => playlists.find((p) => p.id === selectedPlaylistId) ?? null,
    [playlists, selectedPlaylistId],
  );

  const playlistTracks = useMemo(() => {
    if (!selectedPlaylist) return [];
    return selectedPlaylist.tracks
      .map((id) => tracks.find((t) => t.id === id))
      .filter((t): t is Track => t !== undefined);
  }, [selectedPlaylist, tracks]);

  const handleDragStart = useCallback((index: number) => {
    setDragIndex(index);
  }, []);

  const handleDragOver = useCallback((e: DragEvent, index: number) => {
    e.preventDefault();
    setDragOverIndex(index);
  }, []);

  const handleDragLeave = useCallback(() => {
    setDragOverIndex(null);
  }, []);

  const handleDrop = useCallback(
    (playlistId: string, toIndex: number) => {
      if (dragIndex !== null && dragIndex !== toIndex) {
        reorderPlaylist(playlistId, dragIndex, toIndex);
      }
      setDragIndex(null);
      setDragOverIndex(null);
    },
    [dragIndex, reorderPlaylist],
  );

  const handleDragEnd = useCallback(() => {
    setDragIndex(null);
    setDragOverIndex(null);
  }, []);

  const handleDeletePlaylist = useCallback(
    (id: string, name: string) => {
      if (window.confirm(`Delete playlist "${name}"?`)) {
        deletePlaylist(id);
      }
    },
    [deletePlaylist],
  );

  return (
    <div className="flex h-full">
      {/* ── Left panel: playlist list ── */}
      <aside className="w-[240px] min-w-[200px] border-r border-white/5 bg-surface-950 flex flex-col">
        <div className="px-4 py-3 border-b border-white/5 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-white">Playlists</h2>
          <button
            className="p-1 rounded hover:bg-white/10 text-surface-400 hover:text-white transition-colors"
            onClick={() => {
              const name = prompt('Playlist name:');
              if (name?.trim()) createPlaylist(name.trim());
            }}
            title="New playlist"
          >
            <Plus size={14} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto py-2">
          {playlists.length === 0 ? (
            <p className="px-4 py-6 text-xs text-surface-500 text-center">
              No playlists yet. Click + to create one.
            </p>
          ) : (
            playlists.map((pl) => (
              <div
                key={pl.id}
                className={`group flex items-center gap-2 px-3 py-2.5 mx-2 rounded-lg cursor-pointer transition-colors
                  ${selectedPlaylistId === pl.id ? 'bg-white/10 text-white' : 'text-surface-300 hover:bg-white/5 hover:text-white'}`}
                onClick={() => selectPlaylist(pl.id)}
              >
                <ListMusic size={16} className="flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm truncate">{pl.name}</p>
                  <p className="text-xs text-surface-500">{pl.tracks.length} tracks</p>
                </div>
                <button
                  className="p-1 rounded hover:bg-white/10 text-surface-500 hover:text-red-400
                             opacity-0 group-hover:opacity-100 transition-all flex-shrink-0"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeletePlaylist(pl.id, pl.name);
                  }}
                  title="Delete playlist"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))
          )}
        </div>
      </aside>

      {/* ── Right panel: selected playlist detail ── */}
      <main className="flex-1 flex flex-col min-w-0">
        {selectedPlaylist ? (
          <>
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/5">
              <div>
                <h2 className="text-lg font-semibold text-white">{selectedPlaylist.name}</h2>
                {selectedPlaylist.description && (
                  <p className="text-xs text-surface-400 mt-0.5">
                    {selectedPlaylist.description}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-2">
                <button
                  className="btn-text bg-white/10 hover:bg-white/10"
                  onClick={() => setShowAddModal(true)}
                >
                  <Plus size={14} className="inline mr-1" />
                  Add tracks
                </button>
                {playlistTracks.length > 0 && (
                  <button
                    className="btn-text bg-primary-500/20 text-primary-400 hover:bg-primary-500/30"
                    onClick={() => setQueue(playlistTracks, 0)}
                  >
                    <Play size={14} className="inline mr-1" fill="currentColor" />
                    Play all
                  </button>
                )}
              </div>
            </div>

            {playlistTracks.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center gap-3 text-surface-500">
                <ListMusic size={40} strokeWidth={1} />
                <p className="text-sm">This playlist is empty</p>
                <button className="btn-text" onClick={() => setShowAddModal(true)}>
                  Add some tracks
                </button>
              </div>
            ) : (
              <div className="flex-1 overflow-y-auto py-2">
                {playlistTracks.map((track, i) => {
                  const isCurrent = currentTrack?.id === track.id;
                  const isDragging = dragIndex === i;
                  const isOver = dragOverIndex === i;

                  return (
                    <div
                      key={track.id}
                      draggable
                      onDragStart={() => handleDragStart(i)}
                      onDragOver={(e) => handleDragOver(e, i)}
                      onDragLeave={handleDragLeave}
                      onDrop={() => handleDrop(selectedPlaylist.id, i)}
                      onDragEnd={handleDragEnd}
                      className={`group flex items-center gap-2 px-3 py-2 mx-2 rounded-lg cursor-pointer transition-colors
                        ${isCurrent ? 'bg-white/10 text-white' : 'text-surface-300 hover:bg-white/5 hover:text-white'}
                        ${isDragging ? 'opacity-40' : ''}
                        ${isOver ? 'border-t-2 border-primary-400' : ''}`}
                      onClick={() => setQueue(playlistTracks, i)}
                    >
                      {/* drag handle */}
                      <span className="flex-shrink-0 text-surface-600 group-hover:text-surface-400 cursor-grab active:cursor-grabbing">
                        <GripVertical size={14} />
                      </span>

                      {/* play / index */}
                      <span className="w-6 text-center flex-shrink-0">
                        {isCurrent && isPlaying ? (
                          <Music4 size={12} className="text-primary-400 mx-auto animate-pulse" />
                        ) : (
                          <span className="text-xs text-surface-500 group-hover:hidden tabular-nums">
                            {i + 1}
                          </span>
                        )}
                        {!isCurrent || !isPlaying ? (
                          <Play
                            size={10}
                            className="text-white hidden group-hover:block mx-auto"
                            fill="currentColor"
                          />
                        ) : null}
                      </span>

                      {/* track info */}
                      <div className="flex-1 min-w-0">
                        <p
                          className={`text-sm truncate ${isCurrent ? 'text-primary-400 font-medium' : 'text-white'}`}
                        >
                          {track.title}
                        </p>
                        <p className="text-xs text-surface-400 truncate">{track.artist}</p>
                      </div>

                      {/* duration */}
                      <span className="text-xs text-surface-500 tabular-nums w-12 text-right flex-shrink-0">
                        {formatTime(track.duration)}
                      </span>

                      {/* remove */}
                      <button
                        className="p-1 rounded hover:bg-white/10 text-surface-500 hover:text-red-400
                                   opacity-0 group-hover:opacity-100 transition-all flex-shrink-0"
                        onClick={(e) => {
                          e.stopPropagation();
                          removeFromPlaylist(selectedPlaylist.id, track.id);
                        }}
                        title="Remove from playlist"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center gap-4 text-surface-500">
            <ListMusic size={48} strokeWidth={1} />
            <div className="text-center">
              <p className="text-sm">Select a playlist</p>
              <p className="text-xs mt-1 text-surface-600">
                or{' '}
                <button
                  className="text-primary-400 hover:text-primary-300 underline"
                  onClick={() => {
                    const name = prompt('Playlist name:');
                    if (name?.trim()) {
                      const id = createPlaylist(name.trim());
                      selectPlaylist(id);
                    }
                  }}
                >
                  create a new one
                </button>
              </p>
            </div>
          </div>
        )}
      </main>

      {/* ── Add tracks modal ── */}
      {showAddModal && selectedPlaylist && (
        <AddTracksModal
          playlist={selectedPlaylist}
          onClose={() => setShowAddModal(false)}
        />
      )}
    </div>
  );
}

// ─── Root Component ─────────────────────────────────────────────────────────

export function PlaylistView({ filter }: Props) {
  switch (filter) {
    case 'favorites':
      return <FavoritesView />;
    case 'recent':
      return <RecentView />;
    case 'playlists':
      return <PlaylistsView />;
  }
}
