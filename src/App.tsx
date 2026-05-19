import { useEffect } from 'react';
import { AppLayout } from './components/Layout/AppLayout';
import { useAudioPlayer } from './hooks/useAudioPlayer';
import { useMediaSession } from './hooks/useMediaSession';
import { loadTracks, loadPlaylists, loadFavorites, loadRecent } from './data/db';
import { useLibraryStore } from './stores/libraryStore';
import { usePlaylistStore } from './stores/playlistStore';

export default function App() {
  useAudioPlayer();
  useMediaSession();

  useEffect(() => {
    (async () => {
      const [tracks, playlists, favorites, recent] = await Promise.all([
        loadTracks(),
        loadPlaylists(),
        loadFavorites(),
        loadRecent(),
      ]);
      if (tracks.length > 0) useLibraryStore.getState().setTracks(tracks);
      if (playlists.length > 0) usePlaylistStore.setState({ playlists });
      if (favorites.length > 0) usePlaylistStore.setState({ favorites });
      if (recent.length > 0) usePlaylistStore.setState({ recentTracks: recent });
    })();
  }, []);

  return <AppLayout />;
}
