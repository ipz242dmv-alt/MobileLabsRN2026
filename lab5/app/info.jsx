import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { confirmAction, PrimaryButton } from '../components/ui';
import { colors, fonts, radius } from '../constants/theme';
import { useExplorer } from '../context/ExplorerContext';
import { deleteEntry, entryUri, getInfo } from '../services/fsService';
import { fileType, formatBytes, formatDate } from '../utils/format';

// Детальна інформація про файл або папку (presentation: 'formSheet')
export default function InfoSheet() {
  const { root: rootKey, path, dir } = useLocalSearchParams();
  const isDirectory = dir === '1';
  const uri = entryUri(rootKey, path, isDirectory);
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { roots, refresh } = useExplorer();
  const root = roots.find((r) => r.key === rootKey);

  const info = useMemo(() => {
    try {
      return getInfo(uri, isDirectory);
    } catch {
      return null;
    }
  }, [uri, isDirectory]);

  if (!info) {
    return (
      <View style={styles.missing}>
        <Text style={styles.value}>Об’єкт не знайдено</Text>
      </View>
    );
  }

  const type = isDirectory ? { label: 'Папка', icon: 'folder', color: colors.orange } : fileType(info.name);
  // Шлях до батьківської папки відносно кореня: «Документи / Нотатки»
  const folders = path.split('/').filter(Boolean).slice(0, -1);

  const rows = [
    ['Назва', info.name],
    ['Тип', type.label],
    ...(isDirectory ? [['Елементів', String(info.itemsCount)]] : [['Розширення', info.extension || '—']]),
    ['Розмір', isDirectory && info.size == null ? '—' : `${formatBytes(info.size)} (${info.size ?? 0} Б)`],
    ['Змінено', formatDate(info.modified)],
    ['Створено', formatDate(info.created)],
    ['Розташування', [root.label, ...folders].join(' / ')],
  ];

  const onDelete = () =>
    confirmAction(isDirectory ? 'Видалити папку?' : 'Видалити файл?', `«${info.name}» буде видалено без можливості відновлення.`, () => {
      deleteEntry(uri, isDirectory);
      refresh();
      router.dismissAll();
    });

  return (
    <ScrollView contentContainerStyle={[styles.container, { paddingBottom: insets.bottom + 20 }]}>
      <View style={styles.head}>
        <View style={[styles.icon, { backgroundColor: isDirectory ? '#FDEBDC' : '#E8EEF9' }]}>
          <Ionicons name={type.icon} size={28} color={type.color} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.title} numberOfLines={2}>
            {info.name}
          </Text>
          <Text style={styles.subtitle}>{type.label}</Text>
        </View>
      </View>

      <View style={styles.table}>
        {rows.map(([k, v], i) => (
          <View key={k} style={[styles.row, i > 0 && styles.rowBorder]}>
            <Text style={styles.key}>{k}</Text>
            <Text style={styles.value} selectable>
              {v}
            </Text>
          </View>
        ))}
      </View>

      <View style={styles.buttons}>
        <PrimaryButton title="Закрити" variant="outline" style={{ flex: 1 }} onPress={() => router.back()} />
        <PrimaryButton title="Видалити" icon="trash-outline" variant="danger" style={{ flex: 1 }} onPress={onDelete} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, paddingTop: 24, gap: 16 },
  missing: { padding: 24 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  icon: { width: 52, height: 52, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  title: { fontFamily: fonts.bold, fontSize: 18, color: colors.text },
  subtitle: { fontFamily: fonts.regular, fontSize: 13, color: colors.textMuted },
  table: { borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, overflow: 'hidden' },
  row: { flexDirection: 'row', gap: 12, paddingHorizontal: 14, paddingVertical: 11 },
  rowBorder: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
  key: { width: 110, fontFamily: fonts.medium, fontSize: 13, color: colors.textMuted },
  value: { flex: 1, fontFamily: fonts.semibold, fontSize: 13, color: colors.text },
  buttons: { flexDirection: 'row', gap: 12 },
});
