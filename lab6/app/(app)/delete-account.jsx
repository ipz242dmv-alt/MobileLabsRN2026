import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Screen from '../../components/Screen';
import { Banner, PrimaryButton, TextField } from '../../components/ui';
import { colors, fonts, radius } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';
import { USERS_COLLECTION } from '../../services/userService';
import { errorMessage } from '../../utils/errors';

// Видалення облікового запису з повторною автентифікацією (введенням пароля)
export default function DeleteAccountScreen() {
  const { user, deleteAccount } = useAuth();
  const [password, setPassword] = useState('');
  const [fieldError, setFieldError] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  async function submit() {
    setError(null);
    if (!password) {
      setFieldError('Введіть поточний пароль');
      return;
    }
    setFieldError(null);
    setLoading(true);
    try {
      // reauthenticateWithCredential → deleteDoc(users/{uid}) → deleteUser
      await deleteAccount(password);
      // user = null → (app)/_layout перенаправить на екран входу
    } catch (err) {
      setError(errorMessage(err));
      setLoading(false);
    }
  }

  return (
    <Screen>
      <View style={styles.warn}>
        <Ionicons name="warning" size={28} color={colors.red} />
        <Text style={styles.title}>Остаточне видалення</Text>
        <Text style={styles.text}>Буде видалено:</Text>
        <Text style={styles.item}>• обліковий запис {user?.email} у Firebase Authentication;</Text>
        <Text style={styles.item}>
          • документ {USERS_COLLECTION}/{user?.uid} з іменем, віком і містом у Cloud Firestore.
        </Text>
        <Text style={styles.text}>Відновити дані після цього неможливо.</Text>
      </View>

      <Banner type="error" text={error} />

      <TextField
        label="Пароль для підтвердження"
        icon="lock-closed-outline"
        value={password}
        onChangeText={setPassword}
        error={fieldError}
        hint="Firebase вимагає повторного входу перед видаленням акаунта"
        placeholder="Поточний пароль"
        secure
        autoCapitalize="none"
        autoComplete="current-password"
        returnKeyType="done"
        onSubmitEditing={submit}
      />

      <PrimaryButton title="Видалити назавжди" variant="danger" icon="trash" onPress={submit} loading={loading} />
      <PrimaryButton title="Скасувати" variant="outline" onPress={() => router.back()} disabled={loading} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  warn: { gap: 6, padding: 18, borderRadius: radius.lg, backgroundColor: '#FDF1EE', borderWidth: 1, borderColor: '#F6C9BF' },
  title: { fontFamily: fonts.bold, fontSize: 18, color: colors.text, marginTop: 4 },
  text: { fontFamily: fonts.medium, fontSize: 14, color: colors.text, lineHeight: 20 },
  item: { fontFamily: fonts.regular, fontSize: 14, color: colors.text, lineHeight: 20, wordBreak: 'break-word' },
});
