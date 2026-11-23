import { Ionicons } from '@expo/vector-icons';
import { useMemo } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { colors, fonts, radius } from '../../constants/theme';
import { useGame } from '../../context/GameContext';
import { buildTasks } from '../../data/tasks';

function TaskCard({ task }) {
  const value = task.unit ? `${task.current.toFixed(1)} / ${task.target} ${task.unit}` : `${Math.min(task.current, task.target)} / ${task.target}`;
  return (
    <View style={[styles.card, task.done && styles.cardDone]}>
      <View style={[styles.icon, { backgroundColor: task.done ? colors.green : '#E8EEF9' }]}>
        <Ionicons name={task.done ? 'checkmark' : task.icon} size={20} color={task.done ? '#fff' : colors.blue} />
      </View>
      <View style={{ flex: 1, gap: 6 }}>
        <View style={styles.titleRow}>
          <Text style={styles.title}>{task.title}</Text>
        </View>
        <View style={styles.meta}>
          <Text style={styles.gesture}>{task.gesture}</Text>
          {task.custom && <Text style={styles.custom}>власне завдання</Text>}
          <Text style={[styles.status, task.done ? styles.statusDone : styles.statusProgress]}>
            {task.done ? 'Виконано' : 'В процесі'}
          </Text>
        </View>
        <View style={styles.track}>
          <View style={[styles.fill, { width: `${task.progress * 100}%`, backgroundColor: task.done ? colors.green : colors.blue }]} />
        </View>
        <Text style={styles.value}>
          {value}
          {task.note ? ` · ${task.note}` : ''}
        </Text>
      </View>
    </View>
  );
}

export default function TasksScreen() {
  const { stats } = useGame();
  const tasks = useMemo(() => buildTasks(stats), [stats]);
  const done = tasks.filter((t) => t.done).length;

  return (
    <FlatList
      data={tasks}
      keyExtractor={(t) => t.id}
      contentContainerStyle={styles.list}
      ListHeaderComponent={
        <View style={styles.summary}>
          <Text style={styles.summaryTitle}>{`Виконано ${done} з ${tasks.length}`}</Text>
          <View style={styles.summaryTrack}>
            <View style={[styles.summaryFill, { width: `${(done / tasks.length) * 100}%` }]} />
          </View>
        </View>
      }
      renderItem={({ item }) => <TaskCard task={item} />}
      ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
    />
  );
}

const styles = StyleSheet.create({
  list: { padding: 16 },
  summary: { marginBottom: 14, gap: 8 },
  summaryTitle: { fontFamily: fonts.bold, fontSize: 16, color: colors.text },
  summaryTrack: { height: 10, borderRadius: 5, backgroundColor: colors.border, overflow: 'hidden' },
  summaryFill: { height: '100%', backgroundColor: colors.green, borderRadius: 5 },
  card: {
    flexDirection: 'row',
    gap: 12,
    padding: 14,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardDone: { borderColor: '#BFE3B8', backgroundColor: '#F7FCF6' },
  icon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  titleRow: { flexDirection: 'row' },
  title: { flex: 1, fontFamily: fonts.semibold, fontSize: 14, lineHeight: 19, color: colors.text },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  gesture: { fontFamily: fonts.bold, fontSize: 11, color: colors.blue },
  custom: { fontFamily: fonts.medium, fontSize: 11, color: colors.orange },
  status: { marginLeft: 'auto', fontFamily: fonts.semibold, fontSize: 11, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 999, overflow: 'hidden' },
  statusDone: { backgroundColor: '#E3F4E0', color: '#2F7D22' },
  statusProgress: { backgroundColor: '#FDEBDC', color: '#B5550C' },
  track: { height: 6, borderRadius: 3, backgroundColor: colors.background, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 3 },
  value: { fontFamily: fonts.regular, fontSize: 12, color: colors.textMuted },
});
