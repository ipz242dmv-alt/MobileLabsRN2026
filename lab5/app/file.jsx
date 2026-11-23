import { Ionicons } from '@expo/vector-icons';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PrimaryButton } from '../components/ui';
import { colors, fonts, radius } from '../constants/theme';
import { useExplorer } from '../context/ExplorerContext';
import { entryUri, readTextFile, writeTextFile } from '../services/fsService';

// Перегляд і редагування текстового файлу
export default function FileScreen() {
  const { root: rootKey, path, name } = useLocalSearchParams();
  const uri = entryUri(rootKey, path, false);
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { refresh } = useExplorer();
  const [text, setText] = useState(null);
  const [draft, setDraft] = useState('');
  const [editing, setEditing] = useState(false);
  const [savedAt, setSavedAt] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    readTextFile(uri)
      .then((t) => setText(t))
      .catch((e) => setError(e.message));
  }, [uri]);

  const dirty = editing && draft !== text;

  const startEdit = () => {
    setDraft(text);
    setEditing(true);
  };

  const save = () => {
    try {
      writeTextFile(uri, draft);
      setText(draft);
      setEditing(false);
      setSavedAt(new Date());
      refresh();
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Stack.Screen
        options={{
          title: name,
          headerRight: () => (
            <Pressable
              onPress={() => router.push({ pathname: '/info', params: { root: rootKey, path, dir: '0', name } })}
              hitSlop={10}
              accessibilityLabel="Інформація про файл"
            >
              <Ionicons name="information-circle-outline" size={24} color={colors.blue} />
            </Pressable>
          ),
        }}
      />
      {text === null && !error ? (
        <ActivityIndicator style={{ marginTop: 40 }} color={colors.blue} />
      ) : (
        <ScrollView contentContainerStyle={[styles.container, { paddingBottom: insets.bottom + 24 }]} keyboardShouldPersistTaps="handled">
          <View style={styles.statusRow}>
            <View style={[styles.badge, { backgroundColor: editing ? '#FDEBDC' : '#E8EEF9' }]}>
              <Ionicons name={editing ? 'create-outline' : 'eye-outline'} size={14} color={editing ? '#B5550C' : colors.blue} />
              <Text style={[styles.badgeText, { color: editing ? '#B5550C' : colors.blue }]}>
                {editing ? (dirty ? 'Редагування · є незбережені зміни' : 'Редагування') : 'Перегляд'}
              </Text>
            </View>
            {savedAt && !editing && <Text style={styles.saved}>Збережено о {savedAt.toLocaleTimeString('uk-UA')}</Text>}
          </View>

          {editing ? (
            <TextInput value={draft} onChangeText={setDraft} multiline textAlignVertical="top" autoFocus style={[styles.page, styles.editor]} accessibilityLabel="Вміст файлу" />
          ) : (
            <View style={styles.page}>
              <Text style={styles.content} selectable>
                {text || 'Файл порожній'}
              </Text>
            </View>
          )}

          {error ? <Text style={styles.error}>{error}</Text> : null}

          <View style={styles.buttons}>
            {editing ? (
              <>
                <PrimaryButton title="Скасувати" variant="outline" style={{ flex: 1 }} onPress={() => setEditing(false)} />
                <PrimaryButton title="Зберегти" icon="save-outline" style={{ flex: 1 }} onPress={save} />
              </>
            ) : (
              <PrimaryButton title="Редагувати" icon="create-outline" style={{ flex: 1 }} onPress={startEdit} />
            )}
          </View>
        </ScrollView>
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 12 },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: 10, flexWrap: 'wrap' },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999 },
  badgeText: { fontFamily: fonts.semibold, fontSize: 12 },
  saved: { fontFamily: fonts.regular, fontSize: 12, color: colors.green },
  page: {
    minHeight: 280,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
  },
  editor: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 22, color: colors.text, borderColor: colors.blue },
  content: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 22, color: colors.text },
  error: { fontFamily: fonts.medium, fontSize: 13, color: colors.red },
  buttons: { flexDirection: 'row', gap: 12 },
});
