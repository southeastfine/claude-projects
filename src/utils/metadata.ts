import type { Track } from '../types';
import { generateId, getFileExtension } from './format';

const SUPPORTED_FORMATS = ['mp3', 'flac', 'wav', 'aac', 'ogg', 'm4a', 'wma', 'opus'];

export function isAudioFile(filename: string): boolean {
  return SUPPORTED_FORMATS.includes(getFileExtension(filename));
}

export async function extractMetadata(
  file: File,
  fileHandle?: FileSystemFileHandle,
): Promise<Track | null> {
  try {
    const { parseBuffer } = await import('music-metadata');
    const arrayBuffer = await file.arrayBuffer();
    const uint8 = new Uint8Array(arrayBuffer);
    const metadata = await parseBuffer(uint8, {
      mimeType: file.type || undefined,
    });

    const common = metadata.common;

    let coverUrl: string | undefined;
    if (common.picture && common.picture.length > 0) {
      const pic = common.picture[0];
      const blob = new Blob([new Uint8Array(pic.data)], { type: pic.format });
      coverUrl = URL.createObjectURL(blob);
    }

    return {
      id: generateId(),
      title: common.title || file.name.replace(/\.[^.]+$/, ''),
      artist: common.artist || 'Unknown Artist',
      album: common.album || 'Unknown Album',
      duration: metadata.format.duration || 0,
      filePath: file.name,
      fileHandle,
      coverUrl,
      format: getFileExtension(file.name).toUpperCase(),
      size: file.size,
      addedAt: Date.now(),
    };
  } catch {
    return {
      id: generateId(),
      title: file.name.replace(/\.[^.]+$/, ''),
      artist: 'Unknown Artist',
      album: 'Unknown Album',
      duration: 0,
      filePath: file.name,
      fileHandle,
      format: getFileExtension(file.name).toUpperCase(),
      size: file.size,
      addedAt: Date.now(),
    };
  }
}

export async function scanFiles(
  files: FileList | File[],
  fileHandles?: FileSystemFileHandle[],
): Promise<Track[]> {
  const fileArray = Array.from(files);
  const tasks = fileArray.map((file, i) => {
    if (!isAudioFile(file.name)) return null;
    return extractMetadata(file, fileHandles?.[i]);
  });

  const results = await Promise.all(tasks.filter(Boolean));
  return results.filter((r): r is Track => r !== null);
}

export async function scanDirectory(
  dirHandle: FileSystemDirectoryHandle,
): Promise<{ tracks: Track[]; total: number }> {
  const tracks: Track[] = [];
  let total = 0;

  async function walk(handle: FileSystemDirectoryHandle) {
    for await (const entry of handle.values()) {
      if (entry.kind === 'file' && isAudioFile(entry.name)) {
        total++;
        const fileHandle = entry as FileSystemFileHandle;
        const file = await fileHandle.getFile();
        const track = await extractMetadata(file, fileHandle);
        if (track) tracks.push(track);
      } else if (entry.kind === 'directory') {
        await walk(entry as FileSystemDirectoryHandle);
      }
    }
  }

  await walk(dirHandle);
  return { tracks, total };
}
