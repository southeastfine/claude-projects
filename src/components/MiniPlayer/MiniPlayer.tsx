import { useState, useEffect } from 'react';
import { Play, Pause, Music4, ChevronRight, SkipForward } from 'lucide-react';
import { usePlayerStore } from '../../stores/playerStore';
import { formatTime } from '../../utils/format';

interface Props {
  onExpand: () => void;
}

export function MiniPlayer({ onExpand }: Props) {
  const { currentTrack, isPlaying, togglePlay, next, progress, duration } =
    usePlayerStore();
  const [coverError, setCoverError] = useState(false);

  useEffect(() => {
    setCoverError(false);
  }, [currentTrack?.id]);

  if (!currentTrack) return null;

  const progressPct = duration > 0 ? (progress / duration) * 100 : 0;

  return (
    <div className="fixed top-3 left-1/2 -translate-x-1/2 z-40 w-[400px] max-w-[calc(100vw-2rem)]">
      <div className="bg-surface-900 border border-white/5 rounded-lg shadow-2xl overflow-hidden">
        {/* ── Main row ── */}
        <div className="flex items-center gap-3 px-3 py-2.5">
          {/* Cover art + info (clickable to expand) */}
          <div
            className="flex items-center gap-3 flex-1 min-w-0 cursor-pointer"
            onClick={onExpand}
            title="Expand player"
          >
            {/* Cover thumbnail */}
            {currentTrack.coverUrl && !coverError ? (
              <img
                src={currentTrack.coverUrl}
                alt={currentTrack.album}
                className="w-9 h-9 rounded object-cover shadow flex-shrink-0"
                onError={() => setCoverError(true)}
              />
            ) : (
              <div className="w-9 h-9 rounded bg-surface-700 flex items-center justify-center flex-shrink-0">
                <Music4 size={18} className="text-surface-400" />
              </div>
            )}

            {/* Title + artist */}
            <div className="min-w-0">
              <p className="text-sm font-medium text-white truncate">
                {currentTrack.title}
              </p>
              <p className="text-xs text-surface-400 truncate">
                {currentTrack.artist}
              </p>
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center gap-1 flex-shrink-0">
            <button
              className="flex items-center justify-center w-8 h-8 rounded-full bg-white text-black
                         hover:bg-gray-200 transition-all active:scale-95"
              onClick={togglePlay}
              title={isPlaying ? 'Pause' : 'Play'}
            >
              {isPlaying ? (
                <Pause size={16} fill="currentColor" />
              ) : (
                <Play size={16} fill="currentColor" className="ml-0.5" />
              )}
            </button>

            <button
              className="btn-icon"
              onClick={() => next()}
              title="Next track"
            >
              <SkipForward size={16} fill="currentColor" />
            </button>

            <button
              className="btn-icon"
              onClick={onExpand}
              title="Expand player"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>

        {/* ── Progress bar ── */}
        <div className="h-1 bg-surface-700">
          <div
            className="h-full bg-primary-500 transition-[width] duration-200 ease-linear rounded-r-sm"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {/* ── Time display ── */}
        <div className="flex items-center justify-between px-3 py-1">
          <span className="text-[10px] text-surface-500 tabular-nums">
            {formatTime(progress)}
          </span>
          <span className="text-[10px] text-surface-500 tabular-nums">
            {formatTime(duration)}
          </span>
        </div>
      </div>
    </div>
  );
}
