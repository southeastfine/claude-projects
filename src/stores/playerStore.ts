import { create } from 'zustand';
import type { Track, RepeatMode } from '../types';

interface PlayerState {
  currentTrack: Track | null;
  queue: Track[];
  queueIndex: number;
  isPlaying: boolean;
  volume: number;
  progress: number;
  duration: number;
  repeatMode: RepeatMode;
  isShuffled: boolean;

  setTrack: (track: Track) => void;
  setQueue: (tracks: Track[], startIndex?: number) => void;
  addToQueue: (track: Track) => void;
  removeFromQueue: (index: number) => void;
  clearQueue: () => void;
  play: () => void;
  pause: () => void;
  togglePlay: () => void;
  next: () => void;
  prev: () => void;
  setVolume: (vol: number) => void;
  setProgress: (progress: number) => void;
  setDuration: (duration: number) => void;
  toggleShuffle: () => void;
  cycleRepeat: () => void;
  skipTo: (index: number) => void;
}

export const usePlayerStore = create<PlayerState>((set, get) => ({
  currentTrack: null,
  queue: [],
  queueIndex: -1,
  isPlaying: false,
  volume: 0.7,
  progress: 0,
  duration: 0,
  repeatMode: 'all',
  isShuffled: false,

  setTrack: (track) => set({ currentTrack: track, progress: 0 }),

  setQueue: (tracks, startIndex = 0) => {
    const idx = Math.min(startIndex, tracks.length - 1);
    set({
      queue: tracks,
      queueIndex: idx,
      currentTrack: tracks[idx] || null,
      isPlaying: true,
      progress: 0,
    });
  },

  addToQueue: (track) => {
    const { queue } = get();
    set({ queue: [...queue, track] });
  },

  removeFromQueue: (index) => {
    const { queue, queueIndex, currentTrack } = get();
    const newQueue = queue.filter((_, i) => i !== index);
    const removed = queue[index];
    let newIndex = queueIndex;
    if (index < queueIndex) newIndex--;
    if (removed?.id === currentTrack?.id && newQueue.length > 0) {
      newIndex = Math.min(newIndex, newQueue.length - 1);
    }
    set({ queue: newQueue, queueIndex: newIndex });
  },

  clearQueue: () => set({ queue: [], queueIndex: -1, currentTrack: null, isPlaying: false }),

  play: () => set({ isPlaying: true }),
  pause: () => set({ isPlaying: false }),
  togglePlay: () => set((s) => ({ isPlaying: !s.isPlaying })),

  next: () => {
    const { queue, queueIndex, repeatMode, isShuffled } = get();
    if (queue.length === 0) return;
    let nextIndex: number;
    if (repeatMode === 'one') {
      nextIndex = queueIndex;
    } else if (isShuffled) {
      nextIndex = Math.floor(Math.random() * queue.length);
    } else {
      nextIndex = queueIndex + 1;
      if (nextIndex >= queue.length) {
        nextIndex = repeatMode === 'all' ? 0 : queueIndex;
      }
    }
    set({ queueIndex: nextIndex, currentTrack: queue[nextIndex], progress: 0, isPlaying: true });
  },

  prev: () => {
    const { queue, queueIndex, progress } = get();
    if (queue.length === 0) return;
    if (progress > 3) {
      set({ progress: 0 });
      return;
    }
    let prevIndex = queueIndex - 1;
    if (prevIndex < 0) prevIndex = queue.length - 1;
    set({ queueIndex: prevIndex, currentTrack: queue[prevIndex], progress: 0, isPlaying: true });
  },

  setVolume: (vol) => set({ volume: Math.max(0, Math.min(1, vol)) }),
  setProgress: (progress) => set({ progress }),
  setDuration: (duration) => set({ duration }),

  toggleShuffle: () => set((s) => ({ isShuffled: !s.isShuffled })),
  cycleRepeat: () =>
    set((s) => {
      const modes: RepeatMode[] = ['off', 'all', 'one'];
      const idx = modes.indexOf(s.repeatMode);
      return { repeatMode: modes[(idx + 1) % 3] };
    }),

  skipTo: (index) => {
    const { queue } = get();
    if (index >= 0 && index < queue.length) {
      set({ queueIndex: index, currentTrack: queue[index], progress: 0, isPlaying: true });
    }
  },
}));
