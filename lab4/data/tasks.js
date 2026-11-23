// Перелік завдань і обчислення їхнього прогресу зі статистики жестів
export function buildTasks(s) {
  return [
    { id: 'taps', title: 'Зробити 10 кліків', gesture: 'Tap', icon: 'finger-print', current: s.taps, target: 10 },
    { id: 'double', title: 'Зробити подвійний клік 5 разів', gesture: 'Tap ×2', icon: 'hand-left', current: s.doubleTaps, target: 5 },
    {
      id: 'hold',
      title: 'Утримувати об’єкт 3 секунди',
      gesture: 'LongPress',
      icon: 'timer',
      current: Math.min(s.maxHoldMs, 3000) / 1000,
      target: 3,
      unit: 'с',
    },
    { id: 'drag', title: 'Перетягнути об’єкт', gesture: 'Pan', icon: 'move', current: s.drags, target: 1 },
    {
      id: 'fling',
      title: 'Зробити свайп вправо та свайп вліво',
      gesture: 'Fling',
      icon: 'swap-horizontal',
      current: (s.flingRight > 0 ? 1 : 0) + (s.flingLeft > 0 ? 1 : 0),
      target: 2,
      note: `вправо: ${s.flingRight}, вліво: ${s.flingLeft}`,
    },
    { id: 'pinch', title: 'Змінити розмір об’єкта', gesture: 'Pinch', icon: 'expand', current: s.pinches, target: 1 },
    { id: 'score', title: 'Отримати 100 очок', gesture: 'Усі жести', icon: 'trophy', current: s.score, target: 100 },
    {
      id: 'combo',
      title: 'Комбо-майстер: 3 рази зробити свайп і протягом 2 с — подвійний клік',
      gesture: 'Fling → Tap ×2',
      icon: 'flash',
      current: s.combos,
      target: 3,
      custom: true,
    },
  ].map((t) => ({ ...t, done: t.current >= t.target, progress: Math.min(1, t.current / t.target) }));
}
