export interface Track {
  id: string;
  title: string;
  artist: string;
  album: string;
  duration: number;
  filePath: string;
  fileHandle?: FileSystemFileHandle;
  coverUrl?: string;
  lyricsPath?: string;
  format: string;
  size: number;
  addedAt: number;
}

export interface Playlist {
  id: string;
  name: string;
  description: string;
  tracks: string[];
  createdAt: number;
  updatedAt: number;
}

export interface LyricsLine {
  time: number;
  text: string;
}

export type RepeatMode = 'off' | 'all' | 'one';
export type ViewType = 'library' | 'playlists' | 'favorites' | 'recent' | 'nowplaying';
export type LibraryFilter = 'all' | 'artist' | 'album' | 'folder';
