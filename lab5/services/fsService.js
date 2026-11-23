// Робота з файловою системою пристрою через expo-file-system (новий API: File, Directory, Paths).
// Для web Metro автоматично підставляє fsService.web.js (демо-сховище в пам'яті),
// оскільки expo-file-system у браузері не підтримується.
import { Directory, File, Paths } from 'expo-file-system';
import { SAMPLE_TREE } from '../data/sampleFiles';

const stripSlash = (uri) => uri.replace(/\/+$/, '');

const rootDir = (rootKey) => (rootKey === 'cache' ? Paths.cache : Paths.document);

// URI об'єкта за коренем і відносним шляхом («Нотатки/Список справ.txt»).
// Через параметри маршруту передається саме шлях: Expo Router декодує параметри,
// тому URI з закодованими (кириличними) назвами в них не зберігся б точно.
export function entryUri(rootKey, relPath, isDirectory) {
  const segments = relPath.split('/').filter(Boolean);
  if (segments.length === 0) return stripSlash(rootDir(rootKey).uri);
  const Ctor = isDirectory ? Directory : File;
  return stripSlash(new Ctor(rootDir(rootKey), ...segments).uri);
}

// Кореневі директорії, доступні застосунку
export function getRoots() {
  return [
    { key: 'document', label: 'Документи', uri: stripSlash(Paths.document.uri) },
    { key: 'cache', label: 'Кеш', uri: stripSlash(Paths.cache.uri) },
  ];
}

// Загальний, вільний та зайнятий обсяг пам'яті пристрою (у байтах)
export function getStorageStats() {
  const total = Paths.totalDiskSpace;
  const free = Paths.availableDiskSpace;
  return { total, free, used: Math.max(0, total - free) };
}

// Вміст директорії: спочатку папки, потім файли, за алфавітом
export function listDirectory(uri) {
  const dir = new Directory(uri);
  return dir
    .list()
    .filter((entry) => !entry.name.startsWith('.')) // службові файли приховуємо
    .map((entry) => {
      const isDirectory = entry instanceof Directory;
      return {
        name: entry.name,
        uri: stripSlash(entry.uri),
        isDirectory,
        size: isDirectory ? null : entry.size,
        modified: isDirectory ? entry.info().modificationTime ?? null : entry.lastModified,
        itemsCount: isDirectory ? entry.list().length : null,
      };
    })
    .sort((a, b) => (a.isDirectory === b.isDirectory ? a.name.localeCompare(b.name, 'uk') : a.isDirectory ? -1 : 1));
}

export function exists(parentUri, name) {
  return new Directory(parentUri, name).exists || new File(parentUri, name).exists;
}

export function createFolder(parentUri, name) {
  const dir = new Directory(parentUri, name);
  dir.create();
  return stripSlash(dir.uri);
}

export function createTextFile(parentUri, name, content = '') {
  const file = new File(parentUri, name);
  file.create();
  file.write(content);
  return stripSlash(file.uri);
}

export async function readTextFile(uri) {
  return new File(uri).text();
}

export function writeTextFile(uri, content) {
  new File(uri).write(content);
}

export function deleteEntry(uri, isDirectory) {
  // Directory.delete() видаляє папку разом із вмістом
  (isDirectory ? new Directory(uri) : new File(uri)).delete();
}

// Детальна інформація про файл або папку
export function getInfo(uri, isDirectory) {
  if (isDirectory) {
    const dir = new Directory(uri);
    const info = dir.info();
    return {
      name: dir.name,
      isDirectory: true,
      size: info.size ?? null,
      modified: info.modificationTime ?? null,
      created: info.creationTime ?? null,
      itemsCount: dir.list().length,
      uri: stripSlash(dir.uri),
    };
  }
  const file = new File(uri);
  const info = file.info();
  return {
    name: file.name,
    isDirectory: false,
    extension: file.extension,
    size: info.size ?? file.size,
    modified: info.modificationTime ?? file.lastModified,
    created: info.creationTime ?? null,
    uri: stripSlash(file.uri),
  };
}

export function parentOf(uri) {
  return stripSlash(new Directory(uri).parentDirectory.uri);
}

// Початкові демонстраційні файли (створюються один раз)
export function ensureSampleData() {
  const docs = new Directory(Paths.document);
  const marker = new File(docs, '.seeded');
  if (marker.exists) return;
  const seed = SAMPLE_TREE;
  for (const [folder, files] of Object.entries(seed.document)) {
    const target = folder === '.' ? docs : new Directory(docs, folder);
    if (!target.exists) target.create({ intermediates: true });
    for (const [name, content] of Object.entries(files)) {
      const f = new File(target, name);
      if (!f.exists) {
        f.create();
        f.write(content);
      }
    }
  }
  const cacheFile = new File(Paths.cache, 'тимчасовий-журнал.txt');
  if (!cacheFile.exists) {
    cacheFile.create();
    cacheFile.write(seed.cache);
  }
  marker.create();
}
