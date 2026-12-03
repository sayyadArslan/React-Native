import { create } from 'zustand';
import { Playlist, Song } from '@/types';
import { requestAudioPermission, scanLibrary } from '@/services/library';
import * as db from '@/services/db';

type L = {
  songs: Song[];
  favorites: string[];
  recent: string[];
  mostPlayed: string[];
  playlists: Playlist[];
  loading: boolean;
  permission: boolean | null;
  load: () => Promise<void>;
  refreshStats: () => Promise<void>;
  refreshPlaylists: () => Promise<void>;
  toggleFavorite: (id: string) => Promise<void>;
};

export const useLibrary = create<L>((set, get) => ({
  songs: [],
  favorites: [],
  recent: [],
  mostPlayed: [],
  playlists: [],
  loading: false,
  permission: null,

  load: async () => {
    set({ loading: true });
    const ok = await requestAudioPermission();
    if (!ok) return set({ permission: false, loading: false });
    const songs = await scanLibrary();
    const [favorites, playlists] = await Promise.all([db.getFavoriteIds(), db.getPlaylists()]);
    set({ songs, favorites, playlists, permission: true, loading: false });
    get().refreshStats();
  },

  refreshStats: async () => {
    const [recent, mostPlayed] = await Promise.all([db.getRecentIds(), db.getMostPlayedIds()]);
    set({ recent, mostPlayed });
  },

  refreshPlaylists: async () => set({ playlists: await db.getPlaylists() }),

  toggleFavorite: async (id) => {
    const isFav = get().favorites.includes(id);
    await db.setFavorite(id, !isFav);
    set({ favorites: isFav ? get().favorites.filter((x) => x !== id) : [id, ...get().favorites] });
  },
}));

export const byIds = (songs: Song[], ids: string[]) => {
  const map = new Map(songs.map((s) => [s.id, s]));
  return ids.map((i) => map.get(i)).filter(Boolean) as Song[];
};