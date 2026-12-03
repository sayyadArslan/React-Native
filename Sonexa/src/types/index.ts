export type Song = {
  id: string;
  uri: string;
  title: string;
  artist: string;
  album: string;
  duration: number; // seconds
  addedAt: number;
};

export type Playlist = { id: number; name: string; count: number };
export type RepeatMode = 'off' | 'all' | 'one';