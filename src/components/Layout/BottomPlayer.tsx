import { usePlayerStore } from '../../stores/playerStore';
import { usePlaylistStore } from '../../stores/playlistStore';
import { PlayerControls } from '../Player/PlayerControls';
import { ProgressBar } from '../Player/ProgressBar';
import { VolumeControl } from '../Player/VolumeControl';
import { Heart, Minimize2, Music4 } from 'lucide-react';
import { formatTime } from '../../utils/format';
import { useEffect, useState } from 'react';

interface Props {
  onMiniPlayer: () => void;
}

export function BottomPlayer({ onMiniPlayer }: Props) {
  const { currentTrack, progress, duration, isPlaying } = usePlayerStore();
  const { toggleFavorite, isFavorite } = usePlaylistStore();
  const [coverError, setCoverError] = useState(false);

  useEffect(() => {
    setCoverError(false);
  }, [currentTrack?.id]);

  if (!currentTrack) {
    return (
      <footer className="h-[72px] min-h-[72px] border-t border-white/5 bg-surface-900 flex items-center justify-center text-surface-500 text-sm">
        No track selected — scan a folder or add files to get started
      </footer>
    );
  }

  const fav = isFavorite(currentTrack.id);

  return (
    <footer className="h-[72px] min-h-[72px] border-t border-white/5 bg-surface-900 flex flex-col">
      <ProgressBar />
      <div className="flex items-center gap-4 px-4 flex-1">
        <div className="flex items-center gap-3 w-[240px] min-w-[180px]">
          {currentTrack.coverUrl && !coverError ? (
            <img
              src={currentTrack.coverUrl}
              alt={currentTrack.album}
              className={`w-11 h-11 rounded-md object-cover shadow-lg ${isPlaying ? 'animate-spin-slow' : ''}`}
              onError={() => setCoverError(true)}
            />
          ) : (
            <div className="w-11 h-11 rounded-md bg-surface-700 flex items-center justify-center">
              <Music4 size={20} className="text-surface-400" />
            </div>
          )}
          <div className="min-w-0">
            <p className="text-sm font-medium text-white truncate">{currentTrack.title}</p>
            <p className="text-xs text-surface-400 truncate">{currentTrack.artist}</p>
          </div>
          <button
            className={`btn-icon ${fav ? 'text-red-400 hover:text-red-300' : ''}`}
            onClick={() => toggleFavorite(currentTrack.id)}
            title={fav ? 'Remove from favorites' : 'Add to favorites'}
          >
            <Heart size={16} fill={fav ? 'currentColor' : 'none'} />
          </button>
        </div>

        <div className="flex-1 flex justify-center">
          <PlayerControls />
        </div>

        <div className="flex items-center gap-2 w-[240px] min-w-[180px] justify-end">
          <span className="text-xs text-surface-400 tabular-nums w-[80px] text-right">
            {formatTime(progress)} / {formatTime(duration)}
          </span>
          <VolumeControl />
          <button
            className="btn-icon"
            onClick={onMiniPlayer}
            title="Mini player"
          >
            <Minimize2 size={16} />
          </button>
        </div>
      </div>
    </footer>
  );
}
