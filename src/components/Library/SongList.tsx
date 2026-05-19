import { useState, useCallback } from 'react';
import type { Track } from '../../types';
import { usePlayerStore } from '../../stores/playerStore';
import { usePlaylistStore } from '../../stores/playlistStore';
import { formatTime } from '../../utils/format';
import { Music4, Heart, Play } from 'lucide-react';

interface SongListProps {
  tracks: Track[];
  showAlbum?: boolean;
  showIndex?: boolean;
  onPlay?: (index: number) => void;
  emptyMessage?: string;
  contextMenu?: (track: Track) => React.ReactNode;
}

export function SongList({
  tracks,
  showAlbum = false,
  showIndex = false,
  onPlay,
  emptyMessage,
  contextMenu,
}: SongListProps) {
  const currentTrack = usePlayerStore((s) => s.currentTrack);
  const toggleFavorite = usePlaylistStore((s) => s.toggleFavorite);
  const isFavorite = usePlaylistStore((s) => s.isFavorite);
  const [coverErrors, setCoverErrors] = useState<Set<string>>(new Set());

  const handleCoverError = useCallback((trackId: string) => {
    setCoverErrors((prev) => {
      const next = new Set(prev);
      next.add(trackId);
      return next;
    });
  }, []);

  const showContextCol = Boolean(contextMenu);

  if (tracks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-surface-500 select-none">
        <Music4 size={56} className="mb-4 opacity-30" />
        <p className="text-sm">{emptyMessage ?? 'No tracks found'}</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full table-fixed">
        <colgroup>
          {showIndex && <col className="w-[3.5rem]" />}
          <col className="w-[3.25rem]" />
          <col />
          {showAlbum && <col className="w-[30%] max-w-[220px]" />}
          <col className="w-[5rem]" />
          <col className="w-[3rem]" />
          {showContextCol && <col className="w-[2.5rem]" />}
        </colgroup>

        <thead>
          <tr className="text-left text-[0.7rem] text-surface-500 uppercase tracking-widest border-b border-white/5 select-none">
            {showIndex && <th className="py-3 pr-3 pl-3 font-medium">#</th>}
            <th className="py-3 pr-3 pl-3 font-medium" />
            <th className="py-3 pr-3 pl-3 font-medium">Title</th>
            {showAlbum && <th className="py-3 pr-3 pl-3 font-medium">Album</th>}
            <th className="py-3 pr-3 pl-3 font-medium text-right">Duration</th>
            <th className="py-3 pr-3 pl-3 font-medium" />
            {showContextCol && <th className="py-3 pr-3 pl-3 font-medium" />}
          </tr>
        </thead>

        <tbody>
          {tracks.map((track, idx) => {
            const isCurrent = currentTrack?.id === track.id;
            const fav = isFavorite(track.id);
            const coverFailed = coverErrors.has(track.id);

            return (
              <tr
                key={track.id}
                className={`group cursor-pointer border-b border-white/[0.03] transition-colors hover:bg-white/5 ${
                  isCurrent ? 'bg-white/[0.06]' : ''
                }`}
                onClick={() => onPlay?.(idx)}
                onDoubleClick={() => onPlay?.(idx)}
              >
                {/* Index / Play */}
                {showIndex && (
                  <td className="py-2.5 pr-3 pl-3">
                    <span className="group-hover:hidden text-xs text-surface-500 tabular-nums">
                      {isCurrent ? (
                        <Play
                          size={12}
                          className="text-primary-400"
                          fill="currentColor"
                        />
                      ) : (
                        idx + 1
                      )}
                    </span>
                    <button
                      className="hidden group-hover:inline-flex items-center justify-center p-0.5 rounded
                                 text-white hover:text-primary-400 transition-colors"
                      onClick={(e) => {
                        e.stopPropagation();
                        onPlay?.(idx);
                      }}
                      aria-label={`Play ${track.title}`}
                    >
                      <Play size={14} fill="currentColor" />
                    </button>
                  </td>
                )}

                {/* Cover */}
                <td className="py-2.5 pr-3 pl-3">
                  {track.coverUrl && !coverFailed ? (
                    <img
                      src={track.coverUrl}
                      alt=""
                      className="w-9 h-9 rounded object-cover bg-surface-800 flex-shrink-0"
                      loading="lazy"
                      onError={() => handleCoverError(track.id)}
                    />
                  ) : (
                    <div className="w-9 h-9 rounded bg-white/10 flex items-center justify-center flex-shrink-0">
                      <Music4 size={16} className="text-surface-500" />
                    </div>
                  )}
                </td>

                {/* Title + Artist */}
                <td className="py-2.5 pr-3 pl-3 min-w-0">
                  <div
                    className={`text-sm font-medium truncate ${
                      isCurrent ? 'text-primary-400' : 'text-white'
                    }`}
                  >
                    {track.title}
                  </div>
                  <div className="text-xs text-surface-500 truncate mt-0.5">
                    {track.artist}
                  </div>
                </td>

                {/* Album */}
                {showAlbum && (
                  <td className="py-2.5 pr-3 pl-3 min-w-0">
                    <span className="text-sm text-surface-400 truncate block">
                      {track.album}
                    </span>
                  </td>
                )}

                {/* Duration */}
                <td className="py-2.5 pr-3 pl-3">
                  <span className="text-sm text-surface-400 tabular-nums float-right">
                    {formatTime(track.duration)}
                  </span>
                </td>

                {/* Favorite */}
                <td className="py-2.5 pr-3 pl-3">
                  <button
                    className={`p-1 rounded-md transition-colors hover:bg-white/10 ${
                      fav
                        ? 'text-red-400 hover:text-red-300'
                        : 'text-surface-500 hover:text-red-400 opacity-0 group-hover:opacity-100'
                    }`}
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleFavorite(track.id);
                    }}
                    aria-label={fav ? 'Remove from favorites' : 'Add to favorites'}
                  >
                    <Heart
                      size={15}
                      fill={fav ? 'currentColor' : 'none'}
                    />
                  </button>
                </td>

                {/* Context menu slot */}
                {showContextCol && (
                  <td className="py-2.5 pr-3 pl-3">
                    <div onClick={(e) => e.stopPropagation()} className="flex">
                      {contextMenu!(track)}
                    </div>
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
