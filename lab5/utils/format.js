// Форматування розмірів, дат і типів файлів
export function formatBytes(bytes) {
  if (bytes == null) return '—';
  const units = ['Б', 'КБ', 'МБ', 'ГБ', 'ТБ'];
  let v = bytes;
  let i = 0;
  while (v >= 1024 && i < units.length - 1) {
    v /= 1024;
    i++;
  }
  return `${i === 0 ? v : v.toFixed(v < 10 ? 2 : 1)} ${units[i]}`.replace('.', ',');
}

export function formatDate(ms) {
  if (!ms) return '—';
  const d = new Date(ms);
  return `${d.toLocaleDateString('uk-UA', { day: '2-digit', month: '2-digit', year: 'numeric' })} ${d.toLocaleTimeString('uk-UA', { hour: '2-digit', minute: '2-digit' })}`;
}

const TYPES = {
  txt: { label: 'Текстовий документ', icon: 'document-text', color: '#224A98' },
  md: { label: 'Документ Markdown', icon: 'document-text', color: '#224A98' },
  json: { label: 'Дані JSON', icon: 'code-slash', color: '#7B4FC8' },
  log: { label: 'Журнал', icon: 'reader', color: '#6B7486' },
  jpg: { label: 'Зображення JPEG', icon: 'image', color: '#4CAD3B' },
  jpeg: { label: 'Зображення JPEG', icon: 'image', color: '#4CAD3B' },
  png: { label: 'Зображення PNG', icon: 'image', color: '#4CAD3B' },
  pdf: { label: 'Документ PDF', icon: 'document', color: '#E53E23' },
  zip: { label: 'Архів ZIP', icon: 'archive', color: '#EE781C' },
};

export function extensionOf(name) {
  const i = name.lastIndexOf('.');
  return i > 0 ? name.slice(i + 1).toLowerCase() : '';
}

// Тип файлу визначається за розширенням
export function fileType(name) {
  const ext = extensionOf(name);
  return TYPES[ext] ?? { label: ext ? `Файл .${ext}` : 'Файл без розширення', icon: 'document-outline', color: '#6B7486' };
}

export const isTextFile = (name) => ['txt', 'md', 'json', 'log'].includes(extensionOf(name));

// Перевірка назви файлу/папки
export function validateName(name) {
  const n = name.trim();
  if (!n) return 'Введіть назву';
  if (/[\\/:*?"<>|]/.test(n)) return 'Назва не може містити символи \\ / : * ? " < > |';
  if (n === '.' || n === '..') return 'Недопустима назва';
  if (n.length > 100) return 'Назва задовга (до 100 символів)';
  return null;
}
