const pad = (n) => String(n).padStart(2, '0');

export function formatDateTime(date) {
  if (!date) return '—';
  return `${pad(date.getDate())}.${pad(date.getMonth() + 1)}.${date.getFullYear()} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function formatTime(date) {
  return `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

// «25 років», «21 рік», «23 роки»
export function formatAge(age) {
  if (age == null) return '';
  const n = age % 100;
  const d = age % 10;
  let word = 'років';
  if (n < 11 || n > 14) {
    if (d === 1) word = 'рік';
    else if (d >= 2 && d <= 4) word = 'роки';
  }
  return `${age} ${word}`;
}
