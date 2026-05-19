import { openDB, type IDBPDatabase } from 'idb';
import type { Track, Playlist } from '../types';

const DB_NAME = 'music-player';
const DB_VERSION = 1;

let dbInstance: IDBPDatabase | null = null;

async function getDb(): Promise<IDBPDatabase> {
  if (dbInstance) return dbInstance;

  dbInstance = await openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains('tracks')) {
        db.createObjectStore('tracks', { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains('playlists')) {
        db.createObjectStore('playlists', { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains('favorites')) {
        db.createObjectStore('favorites', { keyPath: 'trackId' });
      }
      if (!db.objectStoreNames.contains('recent')) {
        db.createObjectStore('recent', { keyPath: 'trackId' });
      }
    },
  });

  return dbInstance;
}

export async function saveTracks(tracks: Track[]): Promise<void> {
  const db = await getDb();
  const tx = db.transaction('tracks', 'readwrite');
  for (const track of tracks) {
    const { fileHandle, ...serializable } = track;
    await tx.store.put(serializable);
  }
  await tx.done;
}

export async function loadTracks(): Promise<Track[]> {
  const db = await getDb();
  return db.getAll('tracks');
}

export async function savePlaylists(playlists: Playlist[]): Promise<void> {
  const db = await getDb();
  const tx = db.transaction('playlists', 'readwrite');
  await tx.store.clear();
  for (const p of playlists) {
    await tx.store.put(p);
  }
  await tx.done;
}

export async function loadPlaylists(): Promise<Playlist[]> {
  const db = await getDb();
  return db.getAll('playlists');
}

export async function saveFavorites(ids: string[]): Promise<void> {
  const db = await getDb();
  const tx = db.transaction('favorites', 'readwrite');
  await tx.store.clear();
  for (const id of ids) {
    await tx.store.put({ trackId: id });
  }
  await tx.done;
}

export async function loadFavorites(): Promise<string[]> {
  const db = await getDb();
  const all = await db.getAll('favorites');
  return all.map((f: { trackId: string }) => f.trackId);
}

export async function saveRecent(ids: string[]): Promise<void> {
  const db = await getDb();
  const tx = db.transaction('recent', 'readwrite');
  await tx.store.clear();
  for (const id of ids) {
    await tx.store.put({ trackId: id });
  }
  await tx.done;
}

export async function loadRecent(): Promise<string[]> {
  const db = await getDb();
  const all = await db.getAll('recent');
  return all.map((r: { trackId: string }) => r.trackId);
}
