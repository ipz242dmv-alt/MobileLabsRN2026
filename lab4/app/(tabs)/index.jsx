import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import GameObject from '../../components/GameObject';
import { colors, fonts, radius } from '../../constants/theme';
import { FLING_RANGE, POINTS, useGame } from '../../context/GameContext';

const HINTS = [
  { icon: 'finger-print', text: `Клік — +${POINTS.tap}` },
  { icon: 'hand-left', text: `Подвійний клік — +${POINTS.doubleTap}` },
  { icon: 'timer', text: `Утримання — +${POINTS.longPress}` },
  { icon: 'move', text: `Перетягування — +${POINTS.drag}` },
  { icon: 'swap-horizontal', text: `Свайп — +${FLING_RANGE[0]}…${FLING_RANGE[1]}` },
  { icon: 'expand', text: 'Pinch — бонус за розмір' },
];

export default function GameScreen() {
  const { stats, settings } = useGame();
  const last = stats.lastAction;

  return (
    <View style={styles.screen}>
      <View style={styles.scoreCard}>
        <Text style={styles.scoreLabel}>ОЧКИ</Text>
        <Text style={styles.score} accessibilityLabel="Лічильник очок">
          {stats.score}
        </Text>
        <View style={styles.lastAction}>
          {last ? (
            <>
              <Text style={styles.lastPoints}>+{last.points}</Text>
              <Text style={styles.lastLabel} numberOfLines={1}>
                {last.label}
              </Text>
            </>
          ) : (
            <Text style={styles.lastLabel}>Зробіть перший жест по об’єкту</Text>
          )}
        </View>
      </View>

      <GameObject />

      {settings.showHints && (
        <View style={styles.hints}>
          {HINTS.map((h) => (
            <View key={h.text} style={styles.hint}>
              <Ionicons name={h.icon} size={14} color={colors.blue} />
              <Text style={styles.hintText}>{h.text}</Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 16, gap: 12 },
  scoreCard: {
    backgroundColor: colors.blue,
    borderRadius: radius.lg,
    paddingVertical: 16,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  scoreLabel: { fontFamily: fonts.semibold, fontSize: 12, letterSpacing: 2, color: 'rgba(255,255,255,0.75)' },
  score: { fontFamily: fonts.bold, fontSize: 56, color: '#fff', lineHeight: 64 },
  lastAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 999,
    maxWidth: '100%',
  },
  lastPoints: { fontFamily: fonts.bold, fontSize: 14, color: '#FFD8B8' },
  lastLabel: { fontFamily: fonts.medium, fontSize: 13, color: '#fff', flexShrink: 1 },
  hints: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' },
  hint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  hintText: { fontFamily: fonts.medium, fontSize: 12, color: colors.text },
});
