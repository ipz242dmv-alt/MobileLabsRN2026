import { createContext, useCallback, useContext, useMemo, useReducer, useRef } from 'react';
import { Vibration } from 'react-native';

// Очки за жести
export const POINTS = {
  tap: 1,
  doubleTap: 2,
  longPress: 5,
  drag: 1,
  combo: 5,
};
export const FLING_RANGE = [1, 10]; // випадкова кількість очок за свайп
export const COMBO_WINDOW_MS = 2000; // свайп → подвійний клік протягом 2 с

const initialStats = {
  score: 0,
  taps: 0,
  doubleTaps: 0,
  longPresses: 0,
  maxHoldMs: 0,
  drags: 0,
  flingRight: 0,
  flingLeft: 0,
  pinches: 0,
  combos: 0,
  lastFlingAt: 0,
  lastAction: null, // { id, label, points }
};

const initialSettings = {
  holdMs: 800, // мінімальна тривалість утримання для бонусу
  vibration: true,
  showHints: true,
};

let actionId = 0;
const action = (label, points) => ({ id: ++actionId, label, points });

function reducer(state, a) {
  const s = state.stats;
  switch (a.type) {
    case 'TAP':
      return { ...state, stats: { ...s, taps: s.taps + 1, score: s.score + POINTS.tap, lastAction: action('Клік', POINTS.tap) } };
    case 'DOUBLE_TAP': {
      // Власне завдання: свайп, а потім протягом 2 с — подвійний клік
      const isCombo = s.lastFlingAt > 0 && a.at - s.lastFlingAt <= COMBO_WINDOW_MS;
      const points = POINTS.doubleTap + (isCombo ? POINTS.combo : 0);
      return {
        ...state,
        stats: {
          ...s,
          doubleTaps: s.doubleTaps + 1,
          combos: s.combos + (isCombo ? 1 : 0),
          lastFlingAt: isCombo ? 0 : s.lastFlingAt,
          score: s.score + points,
          lastAction: action(isCombo ? 'Комбо: свайп + подвійний клік' : 'Подвійний клік', points),
        },
      };
    }
    case 'LONG_PRESS':
      return {
        ...state,
        stats: { ...s, longPresses: s.longPresses + 1, score: s.score + POINTS.longPress, lastAction: action('Утримання', POINTS.longPress) },
      };
    case 'HOLD_END':
      return { ...state, stats: { ...s, maxHoldMs: Math.max(s.maxHoldMs, Math.round(a.durationMs)) } };
    case 'DRAG':
      return { ...state, stats: { ...s, drags: s.drags + 1, score: s.score + POINTS.drag, lastAction: action('Перетягування', POINTS.drag) } };
    case 'FLING': {
      const right = a.direction === 'right';
      return {
        ...state,
        stats: {
          ...s,
          flingRight: s.flingRight + (right ? 1 : 0),
          flingLeft: s.flingLeft + (right ? 0 : 1),
          lastFlingAt: a.at,
          score: s.score + a.points,
          lastAction: action(right ? 'Свайп вправо' : 'Свайп вліво', a.points),
        },
      };
    }
    case 'PINCH':
      return { ...state, stats: { ...s, pinches: s.pinches + 1, score: s.score + a.points, lastAction: action(a.label, a.points) } };
    case 'SET_SETTING':
      return { ...state, settings: { ...state.settings, [a.key]: a.value } };
    case 'RESET_PROGRESS':
      return { ...state, stats: initialStats, resetToken: state.resetToken + 1 };
    case 'RESET_OBJECT':
      return { ...state, resetToken: state.resetToken + 1 };
    default:
      return state;
  }
}

const GameContext = createContext(null);

export function GameProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, { stats: initialStats, settings: initialSettings, resetToken: 0 });
  const { vibration } = state.settings;
  const lastFlingRef = useRef(0); // рух, що завершився свайпом, не рахуємо як перетягування

  const buzz = useCallback((ms = 15) => {
    if (vibration) Vibration.vibrate(ms);
  }, [vibration]);

  const api = useMemo(
    () => ({
      tap: () => { buzz(); dispatch({ type: 'TAP' }); },
      doubleTap: () => { buzz(25); dispatch({ type: 'DOUBLE_TAP', at: Date.now() }); },
      longPress: () => { buzz(60); dispatch({ type: 'LONG_PRESS' }); },
      holdEnd: (durationMs) => dispatch({ type: 'HOLD_END', durationMs }),
      drag: (distance) => {
        const justFlung = Date.now() - lastFlingRef.current < 400;
        if (!justFlung && distance > 30) dispatch({ type: 'DRAG' });
      },
      fling: (direction) => {
        lastFlingRef.current = Date.now();
        buzz(30);
        const [min, max] = FLING_RANGE;
        const points = min + Math.floor(Math.random() * (max - min + 1));
        dispatch({ type: 'FLING', direction, points, at: Date.now() });
      },
      pinch: (scaleChange, grew) => {
        buzz(30);
        const points = Math.max(1, Math.round(scaleChange * 10));
        dispatch({ type: 'PINCH', points, label: grew ? 'Збільшення (pinch)' : 'Зменшення (pinch)' });
      },
      setSetting: (key, value) => dispatch({ type: 'SET_SETTING', key, value }),
      resetProgress: () => dispatch({ type: 'RESET_PROGRESS' }),
      resetObject: () => dispatch({ type: 'RESET_OBJECT' }),
    }),
    [buzz]
  );

  const value = useMemo(() => ({ ...state, ...api }), [state, api]);
  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export function useGame() {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame() має викликатися всередині <GameProvider>');
  return ctx;
}
