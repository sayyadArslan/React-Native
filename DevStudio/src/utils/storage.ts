// All project data lives in the app's private document directory. Nothing leaves the device.
import * as FileSystem from 'expo-file-system/legacy';

export const ROOT = `${FileSystem.documentDirectory}DevStudioProjects/`;

export type Lang = 'html' | 'css' | 'js' | 'json';
export type ProjectFile = { path: string; size: number; modified: number };
export type Project = { name: string; files: number; modified: number };

const SUPPORTED = ['html', 'htm', 'css', 'js', 'mjs', 'json'];

export const extOf = (name: string) => {
  const i = name.lastIndexOf('.');
  return i < 0 ? '' : name.slice(i + 1).toLowerCase();
};
export const isSupported = (name: string) => SUPPORTED.includes(extOf(name));
export const isHtml = (name: string) => ['html', 'htm'].includes(extOf(name));

export function langOf(name: string): Lang {
  const e = extOf(name);
  if (e === 'css') return 'css';
  if (e === 'js' || e === 'mjs') return 'js';
  if (e === 'json') return 'json';
  return 'html';
}

export function mimeOf(name: string) {
  switch (langOf(name)) {
    case 'css': return 'text/css';
    case 'js': return 'text/javascript';
    case 'json': return 'application/json';
    default: return 'text/html';
  }
}

/** Keeps "folder/file.ext" style paths safe: no "..", no illegal characters. */
export function cleanPath(raw: string) {
  return raw
    .trim()
    .replace(/\\/g, '/')
    .split('/')
    .map((p) => p.replace(/[:*?"<>|]/g, '').trim())
    .filter((p) => p && p !== '.' && p !== '..')
    .join('/');
}
export const cleanProjectName = (raw: string) => cleanPath(raw).replace(/\//g, '-');

const projectUri = (name: string) => `${ROOT}${name}/`;
const fileUri = (project: string, path: string) => `${projectUri(project)}${path}`;
const parentOf = (uri: string) => uri.slice(0, uri.lastIndexOf('/') + 1);

async function exists(uri: string) {
  return (await FileSystem.getInfoAsync(uri)).exists;
}

async function ensureDir(uri: string) {
  if (!(await exists(uri))) await FileSystem.makeDirectoryAsync(uri, { intermediates: true });
}

// ---------- Files ----------
async function walk(dir: string, prefix: string, out: ProjectFile[]) {
  const names = await FileSystem.readDirectoryAsync(dir);
  for (const n of names) {
    const info = await FileSystem.getInfoAsync(`${dir}${n}`);
    if (!info.exists) continue;
    if (info.isDirectory) await walk(`${dir}${n}/`, `${prefix}${n}/`, out);
    else out.push({ path: `${prefix}${n}`, size: info.size ?? 0, modified: info.modificationTime ?? 0 });
  }
}

export async function listFiles(project: string): Promise<ProjectFile[]> {
  const out: ProjectFile[] = [];
  await walk(projectUri(project), '', out);
  return out.sort((a, b) => a.path.localeCompare(b.path));
}

export const readFile = (project: string, path: string) =>
  FileSystem.readAsStringAsync(fileUri(project, path));

export async function writeFile(project: string, path: string, content: string) {
  const uri = fileUri(project, path);
  await ensureDir(parentOf(uri));
  await FileSystem.writeAsStringAsync(uri, content);
}

function assertName(path: string) {
  if (!path) throw new Error('Enter a file name.');
  if (!isSupported(path)) throw new Error('Use .html, .css, .js or .json');
}

export async function createFile(project: string, rawPath: string, content = '') {
  const path = cleanPath(rawPath);
  assertName(path);
  if (await exists(fileUri(project, path))) throw new Error('A file with this name already exists.');
  await writeFile(project, path, content);
  return path;
}

export async function renameFile(project: string, from: string, rawTo: string) {
  const to = cleanPath(rawTo);
  assertName(to);
  if (to === from) return to;
  if (await exists(fileUri(project, to))) throw new Error('A file with this name already exists.');
  await ensureDir(parentOf(fileUri(project, to)));
  await FileSystem.moveAsync({ from: fileUri(project, from), to: fileUri(project, to) });
  return to;
}

export const deleteFile = (project: string, path: string) =>
  FileSystem.deleteAsync(fileUri(project, path), { idempotent: true });

export async function importFile(project: string, sourceUri: string, name: string) {
  let path = cleanPath(name);
  assertName(path);
  // never overwrite: file.css -> file-1.css
  const dot = path.lastIndexOf('.');
  const stem = path.slice(0, dot);
  const ext = path.slice(dot);
  let n = 1;
  while (await exists(fileUri(project, path))) path = `${stem}-${n++}${ext}`;
  await ensureDir(parentOf(fileUri(project, path)));
  await FileSystem.copyAsync({ from: sourceUri, to: fileUri(project, path) });
  return path;
}

export const exportUri = fileUri;

// ---------- Projects ----------
export async function listProjects(): Promise<Project[]> {
  await ensureDir(ROOT);
  const names = await FileSystem.readDirectoryAsync(ROOT);
  const out: Project[] = [];
  for (const name of names) {
    const info = await FileSystem.getInfoAsync(`${ROOT}${name}`);
    if (!info.exists || !info.isDirectory) continue;
    const files = await listFiles(name);
    const modified = Math.max(info.modificationTime ?? 0, ...files.map((f) => f.modified));
    out.push({ name, files: files.length, modified });
  }
  return out.sort((a, b) => b.modified - a.modified);
}

export async function createProject(rawName: string, files: Record<string, string>) {
  const name = cleanProjectName(rawName);
  if (!name) throw new Error('Enter a project name.');
  if (await exists(projectUri(name))) throw new Error('A project with this name already exists.');
  await ensureDir(projectUri(name));
  for (const [path, content] of Object.entries(files)) await writeFile(name, path, content);
  return name;
}

export async function renameProject(from: string, rawTo: string) {
  const to = cleanProjectName(rawTo);
  if (!to) throw new Error('Enter a project name.');
  if (to === from) return to;
  if (await exists(projectUri(to))) throw new Error('A project with this name already exists.');
  await FileSystem.moveAsync({ from: `${ROOT}${from}`, to: `${ROOT}${to}` });
  return to;
}

export const deleteProject = (name: string) =>
  FileSystem.deleteAsync(`${ROOT}${name}`, { idempotent: true });

/** Reads every supported text file of a project (used to inline CSS/JS into the preview). */
export async function readAllText(project: string) {
  const files = await listFiles(project);
  const out: Record<string, string> = {};
  for (const f of files) if (isSupported(f.path)) out[f.path] = await readFile(project, f.path);
  return out;
}