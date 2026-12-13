import type { OrderStatus } from './types';

// 12499 → «12 499 ₴»
export function formatPrice(value: number | string): string {
  const n = Math.round(Number(value) * 100) / 100;
  const [int, frac] = n.toFixed(2).split('.');
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return `${grouped}${frac === '00' ? '' : `,${frac}`} ₴`;
}

const pad = (n: number) => String(n).padStart(2, '0');

export function formatDateTime(iso: string): string {
  const d = new Date(iso);
  return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export const STATUS: Record<OrderStatus, { label: string; color: string; bg: string }> = {
  new: { label: 'Нове', color: '#224A98', bg: '#E8EEF9' },
  confirmed: { label: 'Підтверджене', color: '#7A4BC2', bg: '#F0E9FA' },
  shipped: { label: 'Відправлене', color: '#B5550C', bg: '#FDEBDC' },
  done: { label: 'Виконане', color: '#2F7D22', bg: '#E3F4E0' },
  cancelled: { label: 'Скасоване', color: '#B42A13', bg: '#FCE3DE' },
};

// «1 товар», «3 товари», «7 товарів»
export function pluralItems(n: number): string {
  const d = n % 10;
  const t = n % 100;
  if (d === 1 && t !== 11) return `${n} товар`;
  if (d >= 2 && d <= 4 && (t < 12 || t > 14)) return `${n} товари`;
  return `${n} товарів`;
}
