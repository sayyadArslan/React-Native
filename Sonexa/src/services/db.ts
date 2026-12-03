import * as SQLite from 'expo-sqlite';
import { Playlist } from '@/types';

let db: SQLite.SQLiteDatabase | null = null;

export async function getDb() {
  if (db) return db;
  db = await SQLite.openDatabaseAsync('sonexa.db');
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS favorites (
      song_id TEXT PRIMARY KEY,
      added_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS playlists (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      created_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS playlist_songs (
      playlist_id INTEGER NOT NULL,
      song_id TEXT NOT NULL,
      position INTEGER NOT NULL,
      PRIMARY KEY (playlist_id, song_id),
      FOREIGN KEY (playlist_id) REFERENCES playlists(id) ON DELETE CASCADE
    );
    CREATE TABLE IF NOT EXISTS play_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      song_id TEXT NOT NULL,
      played_at INTEGER NOT NULL
    );
  `);
  return db;
}

// ---------- Favorites ----------
export async function getFavoriteIds(): Promise<string[]> {
  const d = await getDb();
  const rows = await d.getAllAsync<{ song_id: string }>(
    'SELECT song_id FROM favorites ORDER BY added_at DESC'
  );
  return rows.map((r) => r.song_id);
}

export async function setFavorite(songId: string, fav: boolean) {
  const d = await getDb();
  if (fav) {
    await d.runAsync('INSERT OR IGNORE INTO favorites (song_id, added_at) VALUES (?, ?)', [songId, Date.now()]);
  } else {
    await d.runAsync('DELETE FROM favorites WHERE song_id = ?', [songId]);
  }
}

// ---------- Playlists ----------
export async function getPlaylists(): Promise<Playlist[]> {
  const d = await getDb();
  return d.getAllAsync<Playlist>(`
    SELECT p.id, p.name, COUNT(ps.song_id) AS count
    FROM playlists p LEFT JOIN playlist_songs ps ON ps.playlist_id = p.id
    GROUP BY p.id ORDER BY p.created_at DESC
  `);
}

export async function createPlaylist(name: string) {
  const d = await getDb();
  await d.runAsync('INSERT INTO playlists (name, created_at) VALUES (?, ?)', [name.trim(), Date.now()]);
}

export async function deletePlaylist(id: number) {
  const d = await getDb();
  await d.runAsync('DELETE FROM playlists WHERE id = ?', [id]);
}

export async function addToPlaylist(playlistId: number, songId: string) {
  const d = await getDb();
  await d.runAsync(
    `INSERT OR IGNORE INTO playlist_songs (playlist_id, song_id, position)
     VALUES (?, ?, (SELECT COALESCE(MAX(position), -1) + 1 FROM playlist_songs WHERE playlist_id = ?))`,
    [playlistId, songId, playlistId]
  );
}

export async function removeFromPlaylist(playlistId: number, songId: string) {
  const d = await getDb();
  await d.runAsync('DELETE FROM playlist_songs WHERE playlist_id = ? AND song_id = ?', [playlistId, songId]);
}

export async function getPlaylistSongIds(playlistId: number): Promise<string[]> {
  const d = await getDb();
  const rows = await d.getAllAsync<{ song_id: string }>(
    'SELECT song_id FROM playlist_songs WHERE playlist_id = ? ORDER BY position',
    [playlistId]
  );
  return rows.map((r) => r.song_id);
}

// ---------- History / Stats ----------
export async function logPlay(songId: string) {
  const d = await getDb();
  await d.runAsync('INSERT INTO play_history (song_id, played_at) VALUES (?, ?)', [songId, Date.now()]);
}

export async function getRecentIds(limit = 15): Promise<string[]> {
  const d = await getDb();
  const rows = await d.getAllAsync<{ song_id: string }>(
    'SELECT song_id FROM play_history GROUP BY song_id ORDER BY MAX(played_at) DESC LIMIT ?',
    [limit]
  );
  return rows.map((r) => r.song_id);
}

export async function getMostPlayedIds(limit = 15): Promise<string[]> {
  const d = await getDb();
  const rows = await d.getAllAsync<{ song_id: string }>(
    'SELECT song_id FROM play_history GROUP BY song_id ORDER BY COUNT(*) DESC LIMIT ?',
    [limit]
  );
  return rows.map((r) => r.song_id);
}