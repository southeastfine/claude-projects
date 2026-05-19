import { create } from 'zustand';
import type { Track, LibraryFilter } from '../types';

interface LibraryState {
  tracks: Track[];
  filter: LibraryFilter;
  searchQuery: string;
  isLoading: boolean;

  setTracks: (tracks: Track[]) => void;
  addTracks: (tracks: Track[]) => void;
  removeTrack: (id: string) => void;
  setFilter: (filter: LibraryFilter) => void;
  setSearchQuery: (query: string) => void;
  setLoading: (loading: boolean) => void;

  filteredTracks: () => Track[];
  artists: () => string[];
  albums: () => string[];
  getTracksByArtist: (artist: string) => Track[];
  getTracksByAlbum: (album: string) => Track[];
}

export const useLibraryStore = create<LibraryState>((set, get) => ({
  tracks: [],
  filter: 'all',
  searchQuery: '',
  isLoading: false,

  setTracks: (tracks) => set({ tracks }),
  addTracks: (tracks) => {
    const existing = get().tracks;
    const newTracks = tracks.filter((t) => !existing.some((e) => e.filePath === t.filePath));
    set({ tracks: [...existing, ...newTracks] });
  },
  removeTrack: (id) => set((s) => ({ tracks: s.tracks.filter((t) => t.id !== id) })),
  setFilter: (filter) => set({ filter }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setLoading: (loading) => set({ isLoading: loading }),

  filteredTracks: () => {
    const { tracks, searchQuery } = get();
    let result = tracks;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          t.artist.toLowerCase().includes(q) ||
          t.album.toLowerCase().includes(q),
      );
    }
    return result;
  },

  artists: () => [...new Set(get().tracks.map((t) => t.artist || 'Unknown'))].sort(),
  albums: () => [...new Set(get().tracks.map((t) => t.album || 'Unknown'))].sort(),

  getTracksByArtist: (artist) => get().tracks.filter((t) => t.artist === artist),
  getTracksByAlbum: (album) => get().tracks.filter((t) => t.album === album),
}));
