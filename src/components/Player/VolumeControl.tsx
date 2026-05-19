import { useState, useCallback } from 'react';
import { Volume2, Volume1, VolumeX } from 'lucide-react';
import { usePlayerStore } from '../../stores/playerStore';

export function VolumeControl() {
  const { volume, setVolume } = usePlayerStore();
  const [isHovered, setIsHovered] = useState(false);

  const Icon = volume === 0 ? VolumeX : volume < 0.5 ? Volume1 : Volume2;

  const handleWheel = useCallback(
    (e: React.WheelEvent) => {
      e.preventDefault();
      const delta = e.deltaY > 0 ? -0.05 : 0.05;
      setVolume(volume + delta);
    },
    [volume, setVolume],
  );

  return (
    <div
      className="flex items-center gap-2 group"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onWheel={handleWheel}
    >
      <button
        className="btn-icon"
        onClick={() => setVolume(volume === 0 ? 0.7 : 0)}
        title={volume === 0 ? 'Unmute' : 'Mute'}
      >
        <Icon size={17} />
      </button>
      <div
        className={`overflow-hidden transition-all duration-200 ${isHovered ? 'w-24 opacity-100' : 'w-0 opacity-0'}`}
      >
        <div
          className="h-1 bg-surface-700 rounded-full cursor-pointer hover:h-1.5 transition-all"
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const ratio = (e.clientX - rect.left) / rect.width;
            setVolume(ratio);
          }}
        >
          <div
            className="h-full bg-white rounded-full"
            style={{ width: `${volume * 100}%` }}
          />
        </div>
      </div>
    </div>
  );
}
