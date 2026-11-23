// Web-версія сервісу: expo-file-system у браузері не працює, тому для демонстрації
// використовується сховище в пам'яті з тим самим інтерфейсом, що й fsService.js.
import { SAMPLE_TREE } from '../data/sampleFiles';

const GB = 1024 ** 3;
const ROOTS = { document: 'memory://document', cache: 'memory://cache' };
const now = () => Date.now();

// вузол: { name, isDirectory, children?: Map, content?: string, modified, created }
const makeDir = (name) => ({ name, isDirectory: true, children: new Map(), modified: now(), created: now() });
const tree = { document: makeDir('document'), cache: makeDir('cache') };
let seeded = false;

const byteSize = (text) => new TextEncoder().encode(text).length;

function resolve(uri) {
  const rootKey = Object.keys(ROOTS).find((k) => uri === ROOTS[k] || uri.startsWith(ROOTS[k] + '/'));
  if (!rootKey) throw new Error(`Невідомий шлях: ${uri}`);
  const parts = uri.slice(ROOTS[rootKey].length).split('/').filter(Boolean).map(decodeURIComponent);
  let node = tree[rootKey];
  for (const p of parts) {
    node = node.isDirectory ? node.children.get(p) : undefined;
    if (!node) throw new Error(`Не знайдено: ${uri}`);
  }
  return node;
}

const childUri = (parentUri, name) => `${parentUri}/${encodeURIComponent(name)}`;

export function entryUri(rootKey, relPath) {
  return relPath.split('/').filter(Boolean).reduce((acc, name) => childUri(acc, name), ROOTS[rootKey]);
}

export function getRoots() {
  return [
    { key: 'document', label: 'Документи', uri: ROOTS.document },
    { key: 'cache', label: 'Кеш', uri: ROOTS.cache },
  ];
}

export function getStorageStats() {
  const total = 64 * GB;
  const free = 23.6 * GB;
  return { total, free, used: total - free };
}

export function listDirectory(uri) {
  const dir = resolve(uri);
  return [...dir.children.values()]
    .filter((n) => !n.name.startsWith('.'))
    .map((n) => ({
      name: n.name,
      uri: childUri(uri, n.name),
      isDirectory: n.isDirectory,
      size: n.isDirectory ? null : byteSize(n.content),
      modified: n.modified,
      itemsCount: n.isDirectory ? n.children.size : null,
    }))
    .sort((a, b) => (a.isDirectory === b.isDirectory ? a.name.localeCompare(b.name, 'uk') : a.isDirectory ? -1 : 1));
}

export function exists(parentUri, name) {
  return resolve(parentUri).children.has(name);
}

export function createFolder(parentUri, name) {
  const parent = resolve(parentUri);
  if (parent.children.has(name)) throw new Error('Об’єкт із такою назвою вже існує');
  parent.children.set(name, makeDir(name));
  parent.modified = now();
  return childUri(parentUri, name);
}

export function createTextFile(parentUri, name, content = '') {
  const parent = resolve(parentUri);
  if (parent.children.has(name)) throw new Error('Об’єкт із такою назвою вже існує');
  parent.children.set(name, { name, isDirectory: false, content, modified: now(), created: now() });
  parent.modified = now();
  return childUri(parentUri, name);
}

export async function readTextFile(uri) {
  return resolve(uri).content;
}

export function writeTextFile(uri, content) {
  const node = resolve(uri);
  node.content = content;
  node.modified = now();
}

export function deleteEntry(uri) {
  const parent = resolve(parentOf(uri));
  const name = decodeURIComponent(uri.split('/').pop());
  parent.children.delete(name);
  parent.modified = now();
}

const dirSize = (n) => (n.isDirectory ? [...n.children.values()].reduce((s, c) => s + dirSize(c), 0) : byteSize(n.content));

export function getInfo(uri) {
  const n = resolve(uri);
  const ext = n.isDirectory ? '' : (n.name.includes('.') ? n.name.split('.').pop() : '');
  return {
    name: n.name,
    isDirectory: n.isDirectory,
    extension: ext ? `.${ext}` : '',
    size: n.isDirectory ? dirSize(n) : byteSize(n.content),
    modified: n.modified,
    created: n.created,
    itemsCount: n.isDirectory ? n.children.size : null,
    uri,
  };
}

export function parentOf(uri) {
  return uri.replace(/\/[^/]+$/, '');
}

export function ensureSampleData() {
  if (seeded) return;
  seeded = true;
  const minutesAgo = (m) => now() - m * 60 * 1000;
  let age = 600;
  for (const [folder, files] of Object.entries(SAMPLE_TREE.document)) {
    const parentUri = folder === '.' ? ROOTS.document : createFolder(ROOTS.document, folder);
    for (const [name, content] of Object.entries(files)) {
      const uri = createTextFile(parentUri, name, content);
      resolve(uri).modified = minutesAgo((age -= 47));
    }
  }
  createTextFile(ROOTS.cache, 'тимчасовий-журнал.txt', SAMPLE_TREE.cache);
}
