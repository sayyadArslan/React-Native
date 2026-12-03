import * as MediaLibrary from 'expo-media-library/legacy';
import { Song } from '@/types';

export async function requestAudioPermission() {
  const res = await MediaLibrary.requestPermissionsAsync(false, ['audio']);
  return res.granted;
}

function parse(a: MediaLibrary.Asset): Song {
  const base = a.filename.replace(/\.[^.]+$/, '').replace(/_/g, ' ').trim();
  const [first, ...rest] = base.split(' - ');
  const hasArtist = rest.length > 0;
  const parts = a.uri.split('/');
  const folder = parts[parts.length - 2] || 'Unknown';
  return {
    id: a.id,
    uri: a.uri,
    title: hasArtist ? rest.join(' - ').trim() : base,
    artist: hasArtist ? first.trim() : 'Unknown Artist',
    album: folder,
    duration: a.duration,
    addedAt: a.creationTime,
  };
}

export async function scanLibrary(minDuration = 20): Promise<Song[]> {
  const out: Song[] = [];
  let after: string | undefined;
  let hasNext = true;
  while (hasNext) {
    const page = await MediaLibrary.getAssetsAsync({
      first: 500,
      after,
      mediaType: MediaLibrary.MediaType.audio,
    });
    for (const a of page.assets) {
      if (a.duration >= minDuration) out.push(parse(a));
    }
    after = page.endCursor;
    hasNext = page.hasNextPage;
  }
  return out.sort((a, b) => b.addedAt - a.addedAt);
}