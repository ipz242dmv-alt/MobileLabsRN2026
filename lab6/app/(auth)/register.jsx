import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import AuthHeader from '../../components/AuthHeader';
import Screen from '../../components/Screen';
import { Banner, LinkButton, PrimaryButton, TextField } from '../../components/ui';
import { colors, fonts } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';
import { errorMessage } from '../../utils/errors';
import { PASSWORD_MIN, validateRegistration } from '../../utils/validation';

export default function RegisterScreen() {
  const { register } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState({});
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  async function submit() {
    const next = validateRegistration({ email, password, confirm });
    setErrors(next);
    setError(null);
    if (Object.keys(next).length) return;

    setLoading(true);
    try {
      await register(email, password);
      // createUserWithEmailAndPassword одразу виконує вхід → перехід до профілю
    } catch (err) {
      setError(errorMessage(err));
      setLoading(false);
    }
  }

  return (
    <Screen>
      <AuthHeader title="Створення акаунта" subtitle="Після реєстрації ви зможете заповнити профіль: ім'я, вік і місто" />

      <Banner type="error" text={error} />

      <View style={styles.card}>
        <TextField
          label="Email"
          icon="mail-outline"
          value={email}
          onChangeText={setEmail}
          error={errors.email}
          placeholder="name@example.com"
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          textContentType="emailAddress"
        />
        <TextField
          label="Пароль"
          icon="lock-closed-outline"
          value={password}
          onChangeText={setPassword}
          error={errors.password}
          hint={`Щонайменше ${PASSWORD_MIN} символів`}
          placeholder="Придумайте пароль"
          secure
          autoCapitalize="none"
          autoComplete="new-password"
          textContentType="newPassword"
        />
        <TextField
          label="Повторіть пароль"
          icon="lock-closed-outline"
          value={confirm}
          onChangeText={setConfirm}
          error={errors.confirm}
          placeholder="Ще раз пароль"
          secure
          autoCapitalize="none"
          autoComplete="new-password"
          textContentType="newPassword"
          returnKeyType="go"
          onSubmitEditing={submit}
        />
        <PrimaryButton title="Зареєструватися" icon="person-add-outline" onPress={submit} loading={loading} />
      </View>

      <View style={styles.footer}>
        <Text style={styles.muted}>Уже маєте акаунт?</Text>
        <LinkButton title="Увійти" onPress={() => router.back()} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { gap: 14, padding: 18, borderRadius: 16, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  footer: { alignItems: 'center', gap: 6 },
  muted: { fontFamily: fonts.regular, fontSize: 14, color: colors.textMuted },
});
