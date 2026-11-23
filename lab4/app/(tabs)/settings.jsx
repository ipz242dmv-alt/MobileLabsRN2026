import { Ionicons } from '@expo/vector-icons';
import { ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { ChipSelect, confirmAction, PrimaryButton } from '../../components/ui';
import { colors, fonts, radius, student } from '../../constants/theme';
import { useGame } from '../../context/GameContext';

const HOLD_OPTIONS = { '0,5 с': 500, '0,8 с': 800, '1,5 с': 1500 };

export default function SettingsScreen() {
  const { stats, settings, setSetting, resetProgress, resetObject } = useGame();
  const holdLabel = Object.keys(HOLD_OPTIONS).find((k) => HOLD_OPTIONS[k] === settings.holdMs);

  const onReset = () =>
    confirmAction('Скинути прогрес?', 'Очки, статистика жестів і стан завдань будуть обнулені.', resetProgress, 'Скинути');

  const rows = [
    ['Очки', stats.score],
    ['Кліки', stats.taps],
    ['Подвійні кліки', stats.doubleTaps],
    ['Утримання', stats.longPresses],
    ['Найдовше утримання', `${(stats.maxHoldMs / 1000).toFixed(1)} с`],
    ['Перетягування', stats.drags],
    ['Свайпи вправо / вліво', `${stats.flingRight} / ${stats.flingLeft}`],
    ['Масштабування', stats.pinches],
    ['Комбо', stats.combos],
  ];

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Section title="Параметри гри">
        <Text style={styles.label}>Тривалість утримання для бонусу</Text>
        <ChipSelect options={Object.keys(HOLD_OPTIONS)} value={holdLabel} onChange={(v) => setSetting('holdMs', HOLD_OPTIONS[v])} />
        <ToggleRow icon="phone-portrait-outline" label="Вібрація при жестах" value={settings.vibration} onChange={(v) => setSetting('vibration', v)} />
        <ToggleRow icon="bulb-outline" label="Підказки на ігровому екрані" value={settings.showHints} onChange={(v) => setSetting('showHints', v)} />
      </Section>

      <Section title="Статистика жестів">
        {rows.map(([k, v]) => (
          <View key={k} style={styles.statRow}>
            <Text style={styles.statKey}>{k}</Text>
            <Text style={styles.statValue}>{v}</Text>
          </View>
        ))}
      </Section>

      <Section title="Про застосунок">
        <Text style={styles.about}>Clicker · версія 1.0.0</Text>
        <Text style={styles.about}>Жести: react-native-gesture-handler (Gesture API)</Text>
        <Text style={styles.about}>
          ЛР №4 · {student.fullName}, {student.group}
        </Text>
      </Section>

      <PrimaryButton title="Повернути об’єкт у центр" icon="locate-outline" variant="outline" onPress={resetObject} />
      <PrimaryButton title="Скинути прогрес" icon="refresh" variant="danger" onPress={onReset} />
    </ScrollView>
  );
}

function Section({ title, children }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title.toUpperCase()}</Text>
      {children}
    </View>
  );
}

function ToggleRow({ icon, label, value, onChange }) {
  return (
    <View style={styles.toggleRow}>
      <Ionicons name={icon} size={20} color={colors.text} />
      <Text style={styles.toggleLabel}>{label}</Text>
      <Switch
        value={value}
        onValueChange={onChange}
        accessibilityLabel={label}
        trackColor={{ false: colors.border, true: '#9DB4E3' }}
        thumbColor={value ? colors.blue : '#f4f3f4'}
        activeThumbColor={colors.blue}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 14 },
  section: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: 16, gap: 12, borderWidth: 1, borderColor: colors.border },
  sectionTitle: { fontFamily: fonts.bold, fontSize: 12, letterSpacing: 1, color: colors.textMuted },
  label: { fontFamily: fonts.semibold, fontSize: 13, color: colors.text },
  toggleRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  toggleLabel: { flex: 1, fontFamily: fonts.medium, fontSize: 14, color: colors.text },
  statRow: { flexDirection: 'row', justifyContent: 'space-between' },
  statKey: { fontFamily: fonts.regular, fontSize: 14, color: colors.textMuted },
  statValue: { fontFamily: fonts.semibold, fontSize: 14, color: colors.text },
  about: { fontFamily: fonts.regular, fontSize: 13, color: colors.text },
});
