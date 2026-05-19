import {
  Library,
  ListMusic,
  Heart,
  Clock,
  Disc3,
  Plus,
  FolderOpen,
} from 'lucide-react';
import { usePlaylistStore } from '../../stores/playlistStore';
import { useLibraryStore } from '../../stores/libraryStore';
import type { ViewType } from '../../types';

const navItems: { view: ViewType; icon: React.ElementType; label: string }[] = [
  { view: 'library', icon: Library, label: 'Music Library' },
  { view: 'playlists', icon: ListMusic, label: 'Playlists' },
  { view: 'favorites', icon: Heart, label: 'Favorites' },
  { view: 'recent', icon: Clock, label: 'Recently Played' },
  { view: 'nowplaying', icon: Disc3, label: 'Now Playing' },
];

interface Props {
  view: ViewType;
  onNavigate: (v: ViewType) => void;
}

export function Sidebar({ view, onNavigate }: Props) {
  const { playlists, createPlaylist, selectPlaylist, selectedPlaylistId } =
    usePlaylistStore();

  return (
    <aside className="w-[240px] min-w-[240px] border-r border-white/5 flex flex-col bg-surface-950">
      <div className="px-4 py-5 border-b border-white/5">
        <h1 className="text-lg font-bold text-white tracking-tight">Music Player</h1>
      </div>

      <nav className="py-3 flex-1 overflow-y-auto">
        <div className="mb-4">
          {navItems.map(({ view: v, icon: Icon, label }) => (
            <div
              key={v}
              className={`sidebar-item ${view === v ? 'active' : ''}`}
              onClick={() => onNavigate(v)}
            >
              <Icon size={18} />
              <span>{label}</span>
            </div>
          ))}
        </div>

        <div className="mx-3 mb-2 flex items-center justify-between">
          <span className="text-xs text-surface-400 font-medium uppercase tracking-wider">
            My Playlists
          </span>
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

        {playlists.map((pl) => (
          <div
            key={pl.id}
            className={`sidebar-item ${selectedPlaylistId === pl.id ? 'active' : ''}`}
            onClick={() => {
              selectPlaylist(pl.id);
              onNavigate('playlists');
            }}
          >
            <ListMusic size={18} />
            <span className="truncate">{pl.name}</span>
            <span className="ml-auto text-xs text-surface-500">{pl.tracks.length}</span>
          </div>
        ))}

        {playlists.length === 0 && (
          <p className="px-4 py-2 text-xs text-surface-500">
            No playlists yet. Click + to create one.
          </p>
        )}
      </nav>

      <div className="px-4 py-3 border-t border-white/5">
        <button
          className="flex items-center gap-2 w-full px-3 py-2 rounded-lg text-sm
                     text-surface-400 hover:text-white hover:bg-white/10 transition-all"
          onClick={() => {
            useLibraryStore.getState().setFilter('folder');
            onNavigate('library');
          }}
        >
          <FolderOpen size={16} />
          Scan Folder for Music
        </button>
      </div>
    </aside>
  );
}
