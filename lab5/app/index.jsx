import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import StorageCard from '../components/StorageCard';
import { ChipSelect, confirmAction, PrimaryButton } from '../components/ui';
import { colors, fonts, radius } from '../constants/theme';
import { useExplorer } from '../context/ExplorerContext';
import { deleteEntry, getStorageStats, listDirectory } from '../services/fsService';
import { fileType, formatBytes, formatDate, isTextFile } from '../utils/format';

export default function ExplorerScreen() {
  const router = useRouter();
  const { roots, root, cwd, isRoot, breadcrumbs, version, openRoot, open, up, refresh, paramsFor } = useExplorer();
  const [entries, setEntries] = useState([]);
  const [stats, setStats] = useState({ total: 0, free: 0, used: 0 });
  const [error, setError] = useState(null);

  // Перечитуємо директорію при кожному поверненні на екран і після змін
  useFocusEffect(
    useCallback(() => {
      try {
        setEntries(listDirectory(cwd));
        setStats(getStorageStats());
        setError(null);
      } catch (e) {
        setError(e.message);
        setEntries([]);
      }
      // version не читається всередині, але його зміна (refresh()) має перечитати папку
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [cwd, version])
  );

  const onPress = (item) => {
    if (item.isDirectory) open(item.uri);
    else if (isTextFile(item.name)) router.push({ pathname: '/file', params: paramsFor(item) });
    else showInfo(item);
  };

  const showInfo = (item) => router.push({ pathname: '/info', params: paramsFor(item) });

  const onDelete = (item) =>
    confirmAction(
      item.isDirectory ? 'Видалити папку?' : 'Видалити файл?',
      item.isDirectory
        ? `Папку «${item.name}» буде видалено разом з усім вмістом (${item.itemsCount} ел.).`
        : `Файл «${item.name}» буде видалено без можливості відновлення.`,
      () => {
        deleteEntry(item.uri, item.isDirectory);
        refresh();
      }
    );

  const header = (
    <View style={{ gap: 14, marginBottom: 12 }}>
      <StorageCard stats={stats} />

      <ChipSelect options={roots.map((r) => r.label)} value={root.label} onChange={(label) => openRoot(roots.find((r) => r.label === label).key)} />

      <View style={styles.pathBar}>
        <Pressable
          onPress={up}
          disabled={isRoot}
          accessibilityLabel="Вгору"
          style={({ pressed }) => [styles.upButton, isRoot && { opacity: 0.35 }, pressed && { opacity: 0.6 }]}
        >
          <Ionicons name="arrow-up" size={18} color={colors.blue} />
        </Pressable>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.crumbs}>
          {breadcrumbs.map((c, i) => {
            const last = i === breadcrumbs.length - 1;
            return (
              <View key={c.uri} style={styles.crumbItem}>
                {i > 0 && <Ionicons name="chevron-forward" size={14} color={colors.placeholder} />}
                <Pressable onPress={() => open(c.uri)} disabled={last}>
                  <Text style={[styles.crumb, last && styles.crumbActive]}>{c.name}</Text>
                </Pressable>
              </View>
            );
          })}
        </ScrollView>
      </View>
    </View>
  );

  return (
    <View style={{ flex: 1 }}>
      <FlatList
        data={entries}
        keyExtractor={(item) => item.uri}
        contentContainerStyle={styles.list}
        ListHeaderComponent={header}
        ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name={error ? 'alert-circle-outline' : 'folder-open-outline'} size={44} color={colors.placeholder} />
            <Text style={styles.emptyText}>{error ?? 'Папка порожня'}</Text>
          </View>
        }
        renderItem={({ item }) => <EntryRow item={item} onPress={() => onPress(item)} onInfo={() => showInfo(item)} onDelete={() => onDelete(item)} />}
      />
      <View style={styles.actions}>
        <PrimaryButton title="Нова папка" icon="folder-outline" style={{ flex: 1 }} onPress={() => router.push({ pathname: '/create', params: { type: 'folder' } })} />
        <PrimaryButton title="Новий файл" icon="document-text-outline" style={{ flex: 1, backgroundColor: colors.green }} onPress={() => router.push({ pathname: '/create', params: { type: 'file' } })} />
      </View>
    </View>
  );
}

function EntryRow({ item, onPress, onInfo, onDelete }) {
  const type = item.isDirectory ? null : fileType(item.name);
  return (
    <Pressable onPress={onPress} onLongPress={onInfo} style={({ pressed }) => [styles.row, item.isDirectory && styles.rowDir, pressed && { opacity: 0.85 }]}>
      <View style={[styles.rowIcon, { backgroundColor: item.isDirectory ? '#FDEBDC' : '#E8EEF9' }]}>
        <Ionicons name={item.isDirectory ? 'folder' : type.icon} size={22} color={item.isDirectory ? colors.orange : type.color} />
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={styles.rowName} numberOfLines={1}>
          {item.name}
        </Text>
        <Text style={styles.rowMeta} numberOfLines={1}>
          {item.isDirectory ? `Папка · ${item.itemsCount} ел.` : `${formatBytes(item.size)} · ${formatDate(item.modified)}`}
        </Text>
      </View>
      <Pressable onPress={onInfo} hitSlop={8} accessibilityLabel={`Інформація: ${item.name}`} style={styles.rowAction}>
        <Ionicons name="information-circle-outline" size={22} color={colors.textMuted} />
      </Pressable>
      <Pressable onPress={onDelete} hitSlop={8} accessibilityLabel={`Видалити: ${item.name}`} style={styles.rowAction}>
        <Ionicons name="trash-outline" size={20} color={colors.red} />
      </Pressable>
      {item.isDirectory && <Ionicons name="chevron-forward" size={18} color={colors.placeholder} />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  list: { padding: 16, paddingBottom: 100 },
  pathBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 6,
  },
  upButton: { width: 34, height: 34, borderRadius: 8, backgroundColor: '#E8EEF9', alignItems: 'center', justifyContent: 'center' },
  crumbs: { alignItems: 'center', gap: 4, paddingRight: 8 },
  crumbItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  crumb: { fontFamily: fonts.medium, fontSize: 14, color: colors.blue },
  crumbActive: { fontFamily: fonts.bold, color: colors.text },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  rowDir: { borderLeftWidth: 4, borderLeftColor: colors.orange },
  rowIcon: { width: 40, height: 40, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  rowName: { fontFamily: fonts.semibold, fontSize: 15, color: colors.text },
  rowMeta: { fontFamily: fonts.regular, fontSize: 12, color: colors.textMuted },
  rowAction: { padding: 4 },
  empty: { alignItems: 'center', gap: 8, paddingVertical: 40 },
  emptyText: { fontFamily: fonts.medium, color: colors.textMuted },
  actions: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 16,
    flexDirection: 'row',
    gap: 12,
  },
});
