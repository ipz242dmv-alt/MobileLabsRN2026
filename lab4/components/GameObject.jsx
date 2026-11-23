import { Ionicons } from '@expo/vector-icons';
import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Directions, Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { colors, fonts } from '../constants/theme';
import { useGame } from '../context/GameContext';

const SIZE = 150;
const MIN_SCALE = 0.5;
const MAX_SCALE = 2.2;
const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

// Інтерактивний об'єкт: реагує на 6 типів жестів
export default function GameObject() {
  const { settings, resetToken, tap, doubleTap, longPress, holdEnd, drag, fling, pinch } = useGame();
  const [holding, setHolding] = useState(false);
  const [area, setArea] = useState({ width: 0, height: 0 });

  // Позиція та масштаб об'єкта (shared values Reanimated)
  const tx = useSharedValue(0);
  const ty = useSharedValue(0);
  const startX = useSharedValue(0);
  const startY = useSharedValue(0);
  const scale = useSharedValue(1);
  const startScale = useSharedValue(1);

  // Скидання позиції та розміру (з налаштувань або після скидання прогресу)
  useEffect(() => {
    tx.set(withSpring(0));
    ty.set(withSpring(0));
    scale.set(withSpring(1));
  }, [resetToken, tx, ty, scale]);

  const gesture = useMemo(() => {
    // TapGestureHandler — одиночний клік (+1)
    const singleTap = Gesture.Tap()
      .withTestId('tap')
      .runOnJS(true)
      .maxDuration(300)
      .maxDistance(10)
      .onEnd((_e, success) => success && tap());

    // TapGestureHandler (numberOfTaps = 2) — подвійний клік (+2)
    const doubleTapGesture = Gesture.Tap()
      .withTestId('double-tap')
      .runOnJS(true)
      .numberOfTaps(2)
      .maxDelay(300)
      .maxDistance(10)
      .onEnd((_e, success) => success && doubleTap());

    // LongPressGestureHandler — утримання (+5), фіксуємо тривалість для завдання «3 секунди»
    const longPressGesture = Gesture.LongPress()
      .withTestId('long-press')
      .runOnJS(true)
      .minDuration(settings.holdMs)
      .maxDistance(30)
      .onStart(() => {
        setHolding(true);
        longPress();
      })
      .onEnd((e) => holdEnd(e.duration))
      .onFinalize(() => setHolding(false));

    // Межі руху з урахуванням поточного масштабу, щоб об'єкт не виходив за ігрове поле
    const limits = () => {
      const half = (SIZE * scale.get()) / 2;
      return { x: Math.max(0, area.width / 2 - half), y: Math.max(0, area.height / 2 - half) };
    };

    // PanGestureHandler — перетягування об'єкта в межах ігрового поля
    const pan = Gesture.Pan()
      .withTestId('pan')
      .runOnJS(true)
      .minDistance(12)
      .onStart(() => {
        startX.set(tx.get());
        startY.set(ty.get());
      })
      .onUpdate((e) => {
        const { x, y } = limits();
        tx.set(clamp(startX.get() + e.translationX, -x, x));
        ty.set(clamp(startY.get() + e.translationY, -y, y));
      })
      .onEnd((e) => drag(Math.hypot(e.translationX, e.translationY)));

    // FlingGestureHandler — швидкий свайп вправо / вліво (випадкові очки)
    const flingRight = Gesture.Fling()
      .withTestId('fling-right')
      .runOnJS(true)
      .direction(Directions.RIGHT)
      .onEnd((_e, success) => success && fling('right'));
    const flingLeft = Gesture.Fling()
      .withTestId('fling-left')
      .runOnJS(true)
      .direction(Directions.LEFT)
      .onEnd((_e, success) => success && fling('left'));

    // PinchGestureHandler — масштабування двома пальцями (бонус за зміну розміру)
    const pinchGesture = Gesture.Pinch()
      .withTestId('pinch')
      .runOnJS(true)
      .onStart(() => {
        startScale.set(scale.get());
      })
      .onUpdate((e) => {
        scale.set(clamp(startScale.get() * e.scale, MIN_SCALE, MAX_SCALE));
      })
      .onEnd(() => {
        const { x, y } = limits();
        tx.set(withSpring(clamp(tx.get(), -x, x)));
        ty.set(withSpring(clamp(ty.get(), -y, y)));
        const change = Math.abs(scale.get() - startScale.get());
        if (change >= 0.15) pinch(change, scale.get() > startScale.get());
      });

    // Пріоритезація:
    //  - Exclusive: утримання > подвійний клік > одиночний клік
    //    (одиночний клік чекає, доки не «провалиться» подвійний);
    //  - Simultaneous: перетягування, свайпи та масштабування працюють одночасно.
    const taps = Gesture.Exclusive(longPressGesture, doubleTapGesture, singleTap);
    return Gesture.Simultaneous(pan, flingRight, flingLeft, pinchGesture, taps);
  }, [settings.holdMs, area, tap, doubleTap, longPress, holdEnd, drag, fling, pinch, tx, ty, startX, startY, scale, startScale]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: tx.get() }, { translateY: ty.get() }, { scale: scale.get() }],
  }));

  return (
    <View
      style={styles.area}
      onLayout={(e) => setArea({ width: e.nativeEvent.layout.width, height: e.nativeEvent.layout.height })}
    >
      <GestureDetector gesture={gesture}>
        <Animated.View style={[styles.object, holding && styles.objectHolding, animatedStyle]} accessibilityLabel="Ігровий об'єкт" testID="game-object">
          <View style={[styles.ring, { borderColor: colors.orange }]} />
          <View style={[styles.core, holding && { backgroundColor: colors.green }]}>
            <Ionicons name={holding ? 'timer' : 'finger-print'} size={52} color="#fff" />
            <Text style={styles.coreText}>{holding ? 'Тримайте…' : 'Тисни!'}</Text>
          </View>
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  area: { flex: 1, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  object: {
    width: SIZE,
    height: SIZE,
    borderRadius: SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E8EEF9',
    shadowColor: colors.blue,
    shadowOpacity: 0.3,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  objectHolding: { backgroundColor: '#E3F4E0' },
  ring: {
    position: 'absolute',
    width: SIZE - 10,
    height: SIZE - 10,
    borderRadius: (SIZE - 10) / 2,
    borderWidth: 4,
    borderStyle: 'dashed',
  },
  core: {
    width: SIZE - 34,
    height: SIZE - 34,
    borderRadius: (SIZE - 34) / 2,
    backgroundColor: colors.blue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  coreText: { fontFamily: fonts.bold, color: '#fff', fontSize: 13, marginTop: 2 },
});
