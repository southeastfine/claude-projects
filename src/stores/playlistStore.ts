import { create } from 'zustand';
import type { Playlist } from '../types';
import { generateId } from '../utils/format';

interface PlaylistState {
  playlists: Playlist[];
  selectedPlaylistId: string | null;

  createPlaylist: (name: string, description?: string) => string;
  deletePlaylist: (id: string) => void;
  renamePlaylist: (id: string, name: string) => void;
  addToPlaylist: (playlistId: string, trackId: string) => void;
  removeFromPlaylist: (playlistId: string, trackId: string) => void;
  reorderPlaylist: (playlistId: string, fromIndex: number, toIndex: number) => void;
  selectPlaylist: (id: string | null) => void;
  getPlaylist: (id: string) => Playlist | undefined;

  favorites: string[];
  toggleFavorite: (trackId: string) => void;
  isFavorite: (trackId: string) => boolean;
  getFavoriteIds: () => string[];

  recentTracks: string[];
  addToRecent: (trackId: string) => void;
  getRecentIds: () => string[];
}

export const usePlaylistStore = create<PlaylistState>((set, get) => ({
  playlists: [],
  selectedPlaylistId: null,
  favorites: [],
  recentTracks: [],

  createPlaylist: (name, description = '') => {
    const id = generateId();
    const now = Date.now();
    const playlist: Playlist = {
      id,
      name,
      description,
      tracks: [],
      createdAt: now,
      updatedAt: now,
    };
    set((s) => ({ playlists: [...s.playlists, playlist] }));
    return id;
  },

  deletePlaylist: (id) =>
    set((s) => ({
      playlists: s.playlists.filter((p) => p.id !== id),
      selectedPlaylistId: s.selectedPlaylistId === id ? null : s.selectedPlaylistId,
    })),

  renamePlaylist: (id, name) =>
    set((s) => ({
      playlists: s.playlists.map((p) =>
        p.id === id ? { ...p, name, updatedAt: Date.now() } : p,
      ),
    })),

  addToPlaylist: (playlistId, trackId) =>
    set((s) => ({
      playlists: s.playlists.map((p) =>
        p.id === playlistId && !p.tracks.includes(trackId)
          ? { ...p, tracks: [...p.tracks, trackId], updatedAt: Date.now() }
          : p,
      ),
    })),

  removeFromPlaylist: (playlistId, trackId) =>
    set((s) => ({
      playlists: s.playlists.map((p) =>
        p.id === playlistId
          ? { ...p, tracks: p.tracks.filter((t) => t !== trackId), updatedAt: Date.now() }
          : p,
      ),
    })),

  reorderPlaylist: (playlistId, fromIndex, toIndex) =>
    set((s) => ({
      playlists: s.playlists.map((p) => {
        if (p.id !== playlistId) return p;
        const tracks = [...p.tracks];
        const [moved] = tracks.splice(fromIndex, 1);
        tracks.splice(toIndex, 0, moved);
        return { ...p, tracks, updatedAt: Date.now() };
      }),
    })),

  selectPlaylist: (id) => set({ selectedPlaylistId: id }),
  getPlaylist: (id) => get().playlists.find((p) => p.id === id),

  toggleFavorite: (trackId) =>
    set((s) => {
      const exists = s.favorites.includes(trackId);
      return {
        favorites: exists
          ? s.favorites.filter((id) => id !== trackId)
          : [trackId, ...s.favorites],
      };
    }),
  isFavorite: (trackId) => get().favorites.includes(trackId),
  getFavoriteIds: () => get().favorites,

  addToRecent: (trackId) =>
    set((s) => ({
      recentTracks: [trackId, ...s.recentTracks.filter((id) => id !== trackId)].slice(0, 100),
    })),
  getRecentIds: () => get().recentTracks,
}));
