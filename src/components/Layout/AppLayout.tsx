import { useState } from 'react';
import { Sidebar } from './Sidebar';
import { BottomPlayer } from './BottomPlayer';
import { MiniPlayer } from '../MiniPlayer/MiniPlayer';
import { LibraryView } from '../Library/LibraryView';
import { PlaylistView } from '../Playlist/PlaylistView';
import { NowPlayingView } from '../Player/NowPlaying';
import type { ViewType } from '../../types';

export function AppLayout() {
  const [view, setView] = useState<ViewType>('library');
  const [isMiniPlayer, setIsMiniPlayer] = useState(false);

  return (
    <div className="flex flex-col h-full bg-surface-950">
      {isMiniPlayer ? (
        <MiniPlayer onExpand={() => setIsMiniPlayer(false)} />
      ) : (
        <>
          <div className="flex flex-1 min-h-0">
            <Sidebar view={view} onNavigate={setView} />
            <main className="flex-1 min-w-0 overflow-hidden flex flex-col">
              {view === 'library' && <LibraryView />}
              {(view === 'playlists' || view === 'favorites' || view === 'recent') && (
                <PlaylistView filter={view} />
              )}
              {view === 'nowplaying' && <NowPlayingView />}
            </main>
          </div>
          <BottomPlayer onMiniPlayer={() => setIsMiniPlayer(true)} />
        </>
      )}
    </div>
  );
}
