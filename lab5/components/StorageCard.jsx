import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import { colors, fonts, radius } from '../constants/theme';
import { formatBytes } from '../utils/format';

// Статистика використання пам'яті пристрою
export default function StorageCard({ stats }) {
  const usedPart = stats.total ? stats.used / stats.total : 0;
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Ionicons name="server-outline" size={18} color="#fff" />
        <Text style={styles.title}>Пам’ять пристрою</Text>
        <Text style={styles.percent}>{Math.round(usedPart * 100)}% зайнято</Text>
      </View>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${usedPart * 100}%` }]} />
      </View>
      <View style={styles.row}>
        <Stat label="Загальний обсяг" value={formatBytes(stats.total)} />
        <Stat label="Вільно" value={formatBytes(stats.free)} color="#BFF0B5" />
        <Stat label="Зайнято" value={formatBytes(stats.used)} color="#FFD8B8" />
      </View>
    </View>
  );
}

function Stat({ label, value, color = '#fff' }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.blue, borderRadius: radius.lg, padding: 16, gap: 12 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  title: { flex: 1, fontFamily: fonts.bold, fontSize: 15, color: '#fff' },
  percent: { fontFamily: fonts.semibold, fontSize: 12, color: 'rgba(255,255,255,0.8)' },
  track: { height: 10, borderRadius: 5, backgroundColor: 'rgba(255,255,255,0.25)', overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 5, backgroundColor: colors.orange },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  stat: { gap: 2 },
  statLabel: { fontFamily: fonts.regular, fontSize: 11, color: 'rgba(255,255,255,0.75)' },
  statValue: { fontFamily: fonts.bold, fontSize: 15 },
});
