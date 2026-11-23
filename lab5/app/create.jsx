import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PrimaryButton } from '../components/ui';
import { colors, fonts, radius } from '../constants/theme';
import { useExplorer } from '../context/ExplorerContext';
import { createFolder, createTextFile, exists } from '../services/fsService';
import { validateName } from '../utils/format';

// Модальне вікно створення папки або текстового файлу
export default function CreateModal() {
  const { type } = useLocalSearchParams();
  const isFile = type === 'file';
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { cwd, breadcrumbs, refresh } = useExplorer();
  const [name, setName] = useState('');
  const [content, setContent] = useState('');
  const [error, setError] = useState(null);

  const save = () => {
    const problem = validateName(name);
    if (problem) return setError(problem);
    let finalName = name.trim();
    if (isFile && !/\.txt$/i.test(finalName)) finalName += '.txt';
    if (exists(cwd, finalName)) return setError(`«${finalName}» вже існує в цій папці`);
    try {
      if (isFile) createTextFile(cwd, finalName, content);
      else createFolder(cwd, finalName);
      refresh();
      router.back();
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Stack.Screen options={{ title: isFile ? 'Новий файл' : 'Нова папка' }} />
      <ScrollView contentContainerStyle={[styles.form, { paddingBottom: insets.bottom + 24 }]} keyboardShouldPersistTaps="handled">
        <Text style={styles.where}>Розташування: {breadcrumbs.map((b) => b.name).join(' / ')}</Text>

        <Text style={styles.label}>{isFile ? 'Назва файлу' : 'Назва папки'}</Text>
        <TextInput
          value={name}
          onChangeText={(v) => {
            setName(v);
            setError(null);
          }}
          placeholder={isFile ? 'Наприклад: нотатка' : 'Наприклад: Документи'}
          placeholderTextColor={colors.placeholder}
          autoFocus
          style={styles.input}
        />
        {isFile && <Text style={styles.hint}>Розширення .txt буде додано автоматично</Text>}

        {isFile && (
          <>
            <Text style={styles.label}>Початковий вміст</Text>
            <TextInput
              value={content}
              onChangeText={setContent}
              placeholder="Текст файлу…"
              placeholderTextColor={colors.placeholder}
              multiline
              textAlignVertical="top"
              style={[styles.input, styles.textarea]}
            />
          </>
        )}

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <View style={styles.buttons}>
          <PrimaryButton title="Скасувати" variant="outline" style={{ flex: 1 }} onPress={() => router.back()} />
          <PrimaryButton title="Створити" icon="checkmark" style={{ flex: 1 }} onPress={save} />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  form: { padding: 16, gap: 10 },
  where: { fontFamily: fonts.medium, fontSize: 13, color: colors.textMuted, marginBottom: 6 },
  label: { fontFamily: fonts.semibold, fontSize: 13, color: colors.text, marginTop: 6 },
  input: {
    fontFamily: fonts.regular,
    fontSize: 15,
    color: colors.text,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    paddingHorizontal: 12,
    paddingVertical: 11,
  },
  textarea: { minHeight: 160 },
  hint: { fontFamily: fonts.regular, fontSize: 12, color: colors.textMuted },
  error: { fontFamily: fonts.medium, fontSize: 13, color: colors.red },
  buttons: { flexDirection: 'row', gap: 12, marginTop: 12 },
});
