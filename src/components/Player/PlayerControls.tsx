import { Play, Pause, SkipBack, SkipForward, Shuffle, Repeat, Repeat1 } from 'lucide-react';
import { usePlayerStore } from '../../stores/playerStore';

export function PlayerControls() {
  const { isPlaying, togglePlay, next, prev, isShuffled, toggleShuffle, repeatMode, cycleRepeat } =
    usePlayerStore();

  return (
    <div className="flex items-center gap-3">
      <button
        className={`btn-icon ${isShuffled ? 'text-primary-400' : ''}`}
        onClick={toggleShuffle}
        title={isShuffled ? 'Shuffle on' : 'Shuffle off'}
      >
        <Shuffle size={17} />
      </button>

      <button className="btn-icon" onClick={prev} title="Previous">
        <SkipBack size={20} fill="currentColor" />
      </button>

      <button
        className="flex items-center justify-center w-10 h-10 rounded-full bg-white text-black
                   hover:bg-gray-200 transition-all duration-200 hover:scale-105 active:scale-95"
        onClick={togglePlay}
        title={isPlaying ? 'Pause' : 'Play'}
      >
        {isPlaying ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" className="ml-0.5" />}
      </button>

      <button className="btn-icon" onClick={next} title="Next">
        <SkipForward size={20} fill="currentColor" />
      </button>

      <button
        className={`btn-icon relative ${repeatMode !== 'off' ? 'text-primary-400' : ''}`}
        onClick={cycleRepeat}
        title={`Repeat: ${repeatMode}`}
      >
        <Repeat size={17} />
        {repeatMode === 'one' && (
          <Repeat1 size={11} className="absolute -top-0.5 -right-0.5" />
        )}
      </button>
    </div>
  );
}
