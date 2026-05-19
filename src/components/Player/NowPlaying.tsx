import { useState, useEffect } from 'react';
import { Music4, Heart, Clock, Play } from 'lucide-react';
import { usePlayerStore } from '../../stores/playerStore';
import { usePlaylistStore } from '../../stores/playlistStore';
import { LyricsDisplay } from '../Lyrics/LyricsDisplay';
import { formatTime } from '../../utils/format';
import type { Track } from '../../types';

export function NowPlayingView() {
  const { currentTrack, isPlaying, queue, queueIndex, skipTo } = usePlayerStore();
  const { toggleFavorite, isFavorite } = usePlaylistStore();
  const [coverError, setCoverError] = useState(false);

  useEffect(() => {
    setCoverError(false);
  }, [currentTrack?.id]);

  if (!currentTrack) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center gap-4 text-surface-500">
        <Music4 size={64} className="text-surface-600" />
        <p className="text-lg">No track playing</p>
        <p className="text-sm text-surface-500">Select a track from your library to start</p>
      </div>
    );
  }

  const fav = isFavorite(currentTrack.id);
  const upcomingTracks = queue.slice(queueIndex + 1);

  return (
    <div className="flex-1 flex overflow-hidden">
      {/* Center: Album art + track info + lyrics */}
      <div className="flex-1 flex flex-col items-center overflow-y-auto px-6 py-8">
        {/* Album Art */}
        <div className="relative mb-6">
          {currentTrack.coverUrl && !coverError ? (
            <img
              src={currentTrack.coverUrl}
              alt={currentTrack.album}
              className={`w-[300px] h-[300px] rounded-2xl object-cover shadow-2xl
                shadow-black/50 ring-1 ring-white/10
                transition-transform duration-[2000ms] ease-in-out
                ${isPlaying ? 'animate-pulse-subtle' : ''}`}
              style={{
                animation: isPlaying ? 'pulse-subtle 3s ease-in-out infinite' : undefined,
              }}
              onError={() => setCoverError(true)}
            />
          ) : (
            <div
              className="w-[300px] h-[300px] rounded-2xl bg-surface-800 flex items-center justify-center
                          shadow-2xl shadow-black/50 ring-1 ring-white/10"
            >
              <Music4 size={96} className="text-surface-600" />
            </div>
          )}
        </div>

        {/* Track Info */}
        <div className="text-center mb-8 w-full max-w-md">
          <div className="flex items-center justify-center gap-3 mb-2">
            <h1 className="text-2xl font-bold text-white truncate">{currentTrack.title}</h1>
            <button
              className={`btn-icon flex-shrink-0 ${fav ? 'text-red-400 hover:text-red-300' : ''}`}
              onClick={() => toggleFavorite(currentTrack.id)}
              title={fav ? 'Remove from favorites' : 'Add to favorites'}
            >
              <Heart size={20} fill={fav ? 'currentColor' : 'none'} />
            </button>
          </div>
          <p className="text-lg text-surface-300 mb-1">{currentTrack.artist}</p>
          <p className="text-sm text-surface-400">{currentTrack.album}</p>
        </div>

        {/* Lyrics */}
        <div className="w-full max-w-lg flex-1 min-h-[200px]">
          <LyricsDisplay />
        </div>
      </div>

      {/* Right: Queue Panel */}
      <aside className="w-[320px] border-l border-white/5 bg-surface-900/50 flex flex-col overflow-hidden">
        <div className="px-4 py-3 border-b border-white/5">
          <h2 className="text-sm font-semibold text-surface-300 flex items-center gap-2">
            <ListMusicIcon size={16} />
            Queue
          </h2>
        </div>

        {upcomingTracks.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-2 text-surface-500 p-4">
            <Music4 size={32} className="text-surface-600" />
            <p className="text-sm">Queue is empty</p>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto">
            {upcomingTracks.map((track, i) => (
              <QueueItem
                key={`${track.id}-${queueIndex + 1 + i}`}
                track={track}
                onClick={() => skipTo(queueIndex + 1 + i)}
              />
            ))}
          </div>
        )}
      </aside>
    </div>
  );
}

function QueueItem({ track, onClick }: { track: Track; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="w-full flex items-center gap-3 px-4 py-2.5 text-left
                 hover:bg-white/5 transition-colors duration-150 group"
    >
      <Play size={14} className="text-surface-500 group-hover:text-white opacity-0 group-hover:opacity-100 transition-all flex-shrink-0" />
      <div className="min-w-0 flex-1">
        <p className="text-sm text-surface-200 truncate">{track.title}</p>
        <p className="text-xs text-surface-500 truncate">{track.artist}</p>
      </div>
      <span className="text-xs text-surface-500 tabular-nums flex-shrink-0 flex items-center gap-1">
        <Clock size={12} />
        {formatTime(track.duration)}
      </span>
    </button>
  );
}

function ListMusicIcon({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
         strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15V6" />
      <path d="M18.5 18a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z" />
      <path d="M12 12H3" />
      <path d="M16 6H3" />
      <path d="M12 18H3" />
    </svg>
  );
}
