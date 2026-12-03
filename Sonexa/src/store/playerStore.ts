import { create } from 'zustand';
import { Platform } from 'react-native';
import { createAudioPlayer, setAudioModeAsync } from 'expo-audio';
import { RepeatMode, Song } from '@/types';
import { logPlay } from '@/services/db';

// Server / web build par "Audio is not defined" se bachne ke liye
const isServer = typeof window === 'undefined' || Platform.OS === 'web';

const player: ReturnType<typeof createAudioPlayer> = isServer
  ? (new Proxy({}, { get: () => () => {} }) as any)
  : createAudioPlayer(null, { updateInterval: 500 });

let lastFinish = 0;
let sleepTimeout: ReturnType<typeof setTimeout> | null = null;

export async function initAudio() {
  if (isServer) return;
  await setAudioModeAsync({
    playsInSilentMode: true,
    shouldPlayInBackground: true,
    interruptionMode: 'doNotMix',
  });
}

type P = {
  queue: Song[];
  index: number;
  current: Song | null;
  isPlaying: boolean;
  position: number;
  duration: number;
  shuffle: boolean;
  repeat: RepeatMode;
  speed: number;
  sleepEndsAt: number | null;
  playQueue: (songs: Song[], startIndex: number) => void;
  playAt: (i: number) => void;
  toggle: () => void;
  next: () => void;
  prev: () => void;
  seek: (sec: number) => void;
  stop: () => void;
  toggleShuffle: () => void;
  cycleRepeat: () => void;
  addToQueue: (song: Song) => void;
  playNext: (song: Song) => void;
  removeFromQueue: (i: number) => void;
  moveInQueue: (from: number, to: number) => void;
  setSpeed: (rate: number) => void;
  setSleep: (minutes: number | null) => void;
};

export const usePlayer = create<P>((set, get) => ({
  queue: [],
  index: -1,
  current: null,
  isPlaying: false,
  position: 0,
  duration: 0,
  shuffle: false,
  repeat: 'off',
  speed: 1,
  sleepEndsAt: null,

  playQueue: (songs, startIndex) => {
    set({ queue: songs });
    get().playAt(startIndex);
  },

  playAt: (i) => {
    const song = get().queue[i];
    if (!song) return;
    set({ index: i, current: song, position: 0, duration: song.duration });
    player.replace({ uri: song.uri });
    if (get().speed !== 1) player.setPlaybackRate(get().speed);
    player.play();
    player.setActiveForLockScreen(true, {
      title: song.title,
      artist: song.artist,
      albumTitle: song.album,
    });
    logPlay(song.id);
  },

  toggle: () => {
    if (!get().current) return;
    player.playing ? player.pause() : player.play();
  },

  next: () => {
    const { queue, index, shuffle, repeat } = get();
    if (!queue.length) return;
    if (shuffle && queue.length > 1) {
      let r = index;
      while (r === index) r = Math.floor(Math.random() * queue.length);
      return get().playAt(r);
    }
    if (index + 1 < queue.length) return get().playAt(index + 1);
    if (repeat === 'all') return get().playAt(0);
    player.pause();
    player.seekTo(0);
  },

  prev: () => {
    const { index, position } = get();
    if (position > 3 || index <= 0) return player.seekTo(0);
    get().playAt(index - 1);
  },

  seek: (sec) => player.seekTo(sec),

  // Song band + notification hatao + queue clear
  stop: () => {
    player.pause();
    try {
      player.clearLockScreenControls();
    } catch {}
    if (sleepTimeout) {
      clearTimeout(sleepTimeout);
      sleepTimeout = null;
    }
    set({
      queue: [],
      index: -1,
      current: null,
      isPlaying: false,
      position: 0,
      duration: 0,
      sleepEndsAt: null,
    });
  },

  toggleShuffle: () => set({ shuffle: !get().shuffle }),
  cycleRepeat: () => {
    const order: RepeatMode[] = ['off', 'all', 'one'];
    set({ repeat: order[(order.indexOf(get().repeat) + 1) % 3] });
  },

  // ---------- Queue ----------
  addToQueue: (song) => {
    if (!get().queue.length) return get().playQueue([song], 0);
    set({ queue: [...get().queue, song] });
  },

  playNext: (song) => {
    const { queue, index } = get();
    if (!queue.length) return get().playQueue([song], 0);
    const q = [...queue];
    q.splice(index + 1, 0, song);
    set({ queue: q });
  },

  removeFromQueue: (i) => {
    const { queue, index } = get();
    if (i < 0 || i >= queue.length) return;
    const q = queue.filter((_, k) => k !== i);
    if (i === index) {
      if (!q.length) {
        get().stop();
        return;
      }
      set({ queue: q });
      get().playAt(Math.min(i, q.length - 1));
      return;
    }
    set({ queue: q, index: i < index ? index - 1 : index });
  },

  moveInQueue: (from, to) => {
    const { queue, index } = get();
    if (to < 0 || to >= queue.length || from === to) return;
    const q = [...queue];
    const [m] = q.splice(from, 1);
    q.splice(to, 0, m);
    let idx = index;
    if (from === index) idx = to;
    else if (from < index && to >= index) idx = index - 1;
    else if (from > index && to <= index) idx = index + 1;
    set({ queue: q, index: idx });
  },

  // ---------- Speed & Sleep ----------
  setSpeed: (rate) => {
    player.setPlaybackRate(rate);
    set({ speed: rate });
  },

  setSleep: (minutes) => {
    if (sleepTimeout) clearTimeout(sleepTimeout);
    sleepTimeout = null;
    if (!minutes) return set({ sleepEndsAt: null });
    const ms = minutes * 60000;
    sleepTimeout = setTimeout(() => {
      player.pause();
      sleepTimeout = null;
      set({ sleepEndsAt: null });
    }, ms);
    set({ sleepEndsAt: Date.now() + ms });
  },
}));

if (!isServer) {
  player.addListener('playbackStatusUpdate', (s) => {
    usePlayer.setState({
      isPlaying: s.playing,
      position: s.currentTime,
      duration: s.duration > 0 ? s.duration : usePlayer.getState().duration,
    });

    const { sleepEndsAt, setSleep } = usePlayer.getState();
    if (sleepEndsAt && Date.now() >= sleepEndsAt) {
      player.pause();
      setSleep(null);
    }

    if (s.didJustFinish && Date.now() - lastFinish > 1500) {
      lastFinish = Date.now();
      const { repeat, index, playAt, next } = usePlayer.getState();
      repeat === 'one' ? playAt(index) : next();
    }
  });
}