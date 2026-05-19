import { useState, useEffect, useRef, useCallback } from 'react';
import { usePlayerStore } from '../../stores/playerStore';
import { parseLrcFile } from '../../utils/format';
import type { LyricsLine } from '../../types';

export function LyricsDisplay() {
  const currentTrack = usePlayerStore((s) => s.currentTrack);
  const progress = usePlayerStore((s) => s.progress);

  const [lyrics, setLyrics] = useState<LyricsLine[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const currentLineRef = useRef<HTMLParagraphElement>(null);
  const prevTrackIdRef = useRef<string | null>(null);

  const loadLyrics = useCallback(async (track: typeof currentTrack) => {
    if (!track) {
      setLyrics(null);
      setLoading(false);
      setError(false);
      return;
    }

    setLoading(true);
    setError(false);
    setLyrics(null);

    try {
      let text: string | null = null;

      if (track.lyricsPath) {
        const resp = await fetch(track.lyricsPath);
        if (resp.ok) text = await resp.text();
      }

      if (text) {
        const parsed = parseLrcFile(text);
        if (parsed.length > 0) {
          setLyrics(parsed);
        } else {
          setError(true);
        }
      } else {
        setError(true);
      }
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const trackId = currentTrack?.id ?? null;
    if (trackId !== prevTrackIdRef.current) {
      prevTrackIdRef.current = trackId;
      loadLyrics(currentTrack);
    }
  }, [currentTrack, loadLyrics]);

  const currentLineIndex = findCurrentLineIndex(lyrics, progress);

  useEffect(() => {
    if (!containerRef.current || !currentLineRef.current) return;
    const container = containerRef.current;
    const line = currentLineRef.current;
    const containerHeight = container.clientHeight;
    const lineTop = line.offsetTop;
    const lineHeight = line.offsetHeight;
    const targetScroll = lineTop - containerHeight / 2 + lineHeight / 2;
    container.scrollTo({ top: targetScroll, behavior: 'smooth' });
  }, [currentLineIndex]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-sm text-surface-500 animate-pulse">Loading lyrics...</p>
      </div>
    );
  }

  if (error || !lyrics || lyrics.length === 0) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-sm text-surface-500">No lyrics available</p>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="h-full overflow-y-auto scroll-smooth px-4"
    >
      <div className="h-[50%] min-h-[120px]" />
      <div className="flex flex-col gap-2">
        {lyrics.map((line, i) => {
          const isCurrent = i === currentLineIndex;
          const isPast = i < currentLineIndex;
          return (
            <p
              key={i}
              ref={isCurrent ? currentLineRef : undefined}
              className={`transition-all duration-500 ease-in-out px-2 py-1 rounded ${
                isCurrent
                  ? 'text-primary-400 text-xl font-bold'
                  : isPast
                    ? 'text-surface-400 text-base'
                    : 'text-surface-500 text-base'
              }`}
            >
              {line.text || ' '}
            </p>
          );
        })}
      </div>
      <div className="h-[50%] min-h-[120px]" />
    </div>
  );
}

function findCurrentLineIndex(lyrics: LyricsLine[] | null, progress: number): number {
  if (!lyrics || lyrics.length === 0) return -1;
  for (let i = lyrics.length - 1; i >= 0; i--) {
    if (lyrics[i].time <= progress) return i;
  }
  return -1;
}
