import { useEffect } from 'react';
import { usePlayerStore } from '../stores/playerStore';

export function useMediaSession() {
  useEffect(() => {
    if (!('mediaSession' in navigator)) return;

    const unsub = usePlayerStore.subscribe((state, prevState) => {
      if (state.currentTrack?.id === prevState.currentTrack?.id) return;

      if (!state.currentTrack) {
        navigator.mediaSession.metadata = null;
        return;
      }
      const track = state.currentTrack;
      navigator.mediaSession.metadata = new MediaMetadata({
        title: track.title,
        artist: track.artist,
        album: track.album,
        artwork: track.coverUrl
          ? [{ src: track.coverUrl, sizes: '300x300', type: 'image/jpeg' }]
          : [],
      });
    });

    navigator.mediaSession.setActionHandler('play', () => {
      usePlayerStore.getState().play();
    });
    navigator.mediaSession.setActionHandler('pause', () => {
      usePlayerStore.getState().pause();
    });
    navigator.mediaSession.setActionHandler('previoustrack', () => {
      usePlayerStore.getState().prev();
    });
    navigator.mediaSession.setActionHandler('nexttrack', () => {
      usePlayerStore.getState().next();
    });

    return unsub;
  }, []);
}
