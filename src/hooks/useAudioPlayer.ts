import { useEffect } from 'react';
import { usePlayerStore } from '../stores/playerStore';
import { usePlaylistStore } from '../stores/playlistStore';

const audio = new Audio();
audio.preload = 'auto';
audio.volume = 0.7;

export function seek(time: number) {
  audio.currentTime = time;
  usePlayerStore.getState().setProgress(time);
}

export function useAudioPlayer() {
  const addToRecent = usePlaylistStore((s) => s.addToRecent);

  useEffect(() => {
    const unsub = usePlayerStore.subscribe((state, prevState) => {
      if (state.currentTrack?.id !== prevState.currentTrack?.id && state.currentTrack) {
        const track = state.currentTrack;
        addToRecent(track.id);
        if (track.fileHandle) {
          track.fileHandle.getFile().then((file) => {
            audio.src = URL.createObjectURL(file);
            audio.load();
          });
        }
      }

      if (state.isPlaying !== prevState.isPlaying) {
        if (state.isPlaying) audio.play().catch(() => {});
        else audio.pause();
      }

      if (state.volume !== prevState.volume) {
        audio.volume = state.volume;
      }
    });

    const onTimeUpdate = () => usePlayerStore.getState().setProgress(audio.currentTime);
    const onDurationChange = () => {
      if (audio.duration && isFinite(audio.duration)) {
        usePlayerStore.getState().setDuration(audio.duration);
      }
    };
    const onEnded = () => usePlayerStore.getState().next();
    const onPlay = () => usePlayerStore.getState().play();
    const onPause = () => usePlayerStore.getState().pause();

    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('durationchange', onDurationChange);
    audio.addEventListener('ended', onEnded);
    audio.addEventListener('play', onPlay);
    audio.addEventListener('pause', onPause);

    return () => {
      unsub();
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('durationchange', onDurationChange);
      audio.removeEventListener('ended', onEnded);
      audio.removeEventListener('play', onPlay);
      audio.removeEventListener('pause', onPause);
    };
  }, [addToRecent]);
}
