import { create } from 'zustand';
import { Song } from '@/types';

export const useSheet = create<{ song: Song | null; open: (s: Song) => void; close: () => void }>((set) => ({
  song: null,
  open: (song) => set({ song }),
  close: () => set({ song: null }),
}));