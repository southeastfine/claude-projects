import { useCallback, useRef, useState } from 'react';
import { usePlayerStore } from '../../stores/playerStore';
import { seek } from '../../hooks/useAudioPlayer';

export function ProgressBar() {
  const { progress, duration } = usePlayerStore();
  const barRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragProgress, setDragProgress] = useState(0);

  const pct = duration > 0 ? ((isDragging ? dragProgress : progress) / duration) * 100 : 0;

  const updateFromMouse = useCallback(
    (e: React.MouseEvent) => {
      if (!barRef.current || duration <= 0) return;
      const rect = barRef.current.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      setDragProgress(ratio * duration);
    },
    [duration],
  );

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    updateFromMouse(e);
  };

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      if (isDragging) updateFromMouse(e);
    },
    [isDragging, updateFromMouse],
  );

  const handleMouseUp = useCallback(
    (e: React.MouseEvent) => {
      if (isDragging) {
        setIsDragging(false);
        if (!barRef.current || duration <= 0) return;
        const rect = barRef.current.getBoundingClientRect();
        const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
        seek(ratio * duration);
      }
    },
    [isDragging, duration, seek],
  );

  return (
    <div
      ref={barRef}
      className="h-1 group cursor-pointer relative bg-surface-700 hover:h-1.5 transition-all"
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={() => setIsDragging(false)}
    >
      <div
        className="h-full bg-primary-500 group-hover:bg-primary-400 transition-colors rounded-r-sm relative"
        style={{ width: `${pct}%` }}
      >
        <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full
                        opacity-0 group-hover:opacity-100 transition-opacity shadow-md" />
      </div>
    </div>
  );
}
